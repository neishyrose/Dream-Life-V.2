import Foundation
import Network

/// The game cuts its artwork out of sprite sheets with getImageData, and WebKit
/// taints a canvas as soon as the page is opened straight off the file system,
/// so every sprite comes out blank. Serving the bundled files from a loopback
/// HTTP server gives the page a real origin: canvases stay readable, video
/// streams with range requests, and localStorage persists between launches.
final class LocalGameServer {
    static let shared = LocalGameServer(rootDirectory: Bundle.main.bundleURL)

    private let queue = DispatchQueue(label: "com.freemilk.dreamlife.local-server")
    private let rootDirectory: URL
    private var listener: NWListener?
    private var pending: [(URL?) -> Void] = []
    private var pageURL: URL?

    init(rootDirectory: URL) {
        self.rootDirectory = rootDirectory
    }

    /// Calls back on the main queue with the page's URL, or nil when the server
    /// could not be started.
    func start(completion: @escaping (URL?) -> Void) {
        queue.async {
            if let pageURL = self.pageURL {
                DispatchQueue.main.async { completion(pageURL) }
                return
            }
            self.pending.append(completion)
            guard self.listener == nil else { return }
            self.startListener()
        }
    }

    private func startListener() {
        // A fixed port matters: Web Storage is per origin, and a port that changed
        // every launch would give the game a brand new origin each time, wiping
        // the player's save and their sound settings. If the port is taken, fall
        // back to any free one.
        listen(on: LocalGameServer.preferredPort, fallbackToAnyPort: true)
    }

    private func listen(on port: NWEndpoint.Port, fallbackToAnyPort: Bool) {
        do {
            let parameters = NWParameters.tcp
            parameters.allowLocalEndpointReuse = true
            parameters.requiredLocalEndpoint = .hostPort(host: NWEndpoint.Host("127.0.0.1"), port: port)
            let listener = try NWListener(using: parameters)
            self.listener = listener
            listener.stateUpdateHandler = { [weak self, weak listener] state in
                guard let self, let listener else { return }
                switch state {
                case .ready:
                    guard let boundPort = listener.port,
                          let url = URL(string: "http://127.0.0.1:\(boundPort.rawValue)/index.html")
                    else {
                        self.finish(nil)
                        return
                    }
                    self.pageURL = url
                    self.finish(url)
                case .failed where fallbackToAnyPort:
                    self.listener = nil
                    self.listen(on: .any, fallbackToAnyPort: false)
                case .failed, .cancelled:
                    self.finish(nil)
                default:
                    break
                }
            }
            listener.newConnectionHandler = { [weak self] connection in
                self?.accept(connection)
            }
            listener.start(queue: queue)
        } catch {
            if fallbackToAnyPort {
                listen(on: .any, fallbackToAnyPort: false)
            } else {
                finish(nil)
            }
        }
    }

    /// The port the game is always served on, so its saved data keeps its origin.
    static let preferredPort = NWEndpoint.Port(rawValue: 41723) ?? .any

    private func finish(_ url: URL?) {
        let completions = pending
        pending.removeAll()
        if url == nil {
            listener?.cancel()
            listener = nil
        }
        DispatchQueue.main.async {
            completions.forEach { $0(url) }
        }
    }
}

// MARK: - Requests

private extension LocalGameServer {
    func accept(_ connection: NWConnection) {
        connection.start(queue: queue)
        readRequest(on: connection, buffer: Data())
    }

    func readRequest(on connection: NWConnection, buffer: Data) {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 32 * 1024) { [weak self] data, _, isComplete, error in
            guard let self else {
                connection.cancel()
                return
            }
            var accumulated = buffer
            if let data, !data.isEmpty { accumulated.append(data) }
            if let headerEnd = accumulated.range(of: Data("\r\n\r\n".utf8)) {
                let head = accumulated.subdata(in: accumulated.startIndex..<headerEnd.lowerBound)
                self.respond(on: connection, head: head)
                return
            }
            if error != nil || isComplete || accumulated.count > 65_536 {
                connection.cancel()
                return
            }
            self.readRequest(on: connection, buffer: accumulated)
        }
    }

    func respond(on connection: NWConnection, head: Data) {
        guard let text = String(data: head, encoding: .utf8) else {
            send(on: connection, status: "400 Bad Request", headers: [:], body: Data())
            return
        }
        let lines = text.components(separatedBy: "\r\n")
        let request = (lines.first ?? "").split(separator: " ")
        guard request.count >= 2 else {
            send(on: connection, status: "400 Bad Request", headers: [:], body: Data())
            return
        }
        let method = request[0].uppercased()
        guard method == "GET" || method == "HEAD" else {
            send(on: connection, status: "405 Method Not Allowed", headers: [:], body: Data(), method: method)
            return
        }

        var path = String(request[1])
        if let queryStart = path.firstIndex(of: "?") { path = String(path[..<queryStart]) }
        if let fragmentStart = path.firstIndex(of: "#") { path = String(path[..<fragmentStart]) }
        if let decoded = path.removingPercentEncoding { path = decoded }

        var rangeValue: String?
        for line in lines.dropFirst() {
            let parts = line.split(separator: ":", maxSplits: 1, omittingEmptySubsequences: false)
            if parts.count == 2, parts[0].trimmingCharacters(in: .whitespaces).lowercased() == "range" {
                rangeValue = parts[1].trimmingCharacters(in: .whitespaces)
            }
        }

        guard let fileURL = fileURL(for: path),
              let fileData = try? Data(contentsOf: fileURL, options: .mappedIfSafe) else {
            let body = Data("Not found".utf8)
            send(on: connection, status: "404 Not Found",
                 headers: ["Content-Type": "text/plain; charset=utf-8"], body: body, method: method)
            return
        }

        var headers = ["Content-Type": contentType(for: fileURL.pathExtension)]
        if let rangeValue, let range = byteRange(from: rangeValue, size: fileData.count) {
            headers["Content-Range"] = "bytes \(range.lowerBound)-\(range.upperBound - 1)/\(fileData.count)"
            send(on: connection, status: "206 Partial Content",
                 headers: headers, body: fileData.subdata(in: range), method: method)
            return
        }
        send(on: connection, status: "200 OK", headers: headers, body: fileData, method: method)
    }

    func send(on connection: NWConnection, status: String, headers: [String: String], body: Data, method: String = "GET") {
        var all = headers
        all["Content-Length"] = String(body.count)
        all["Connection"] = "close"
        all["Accept-Ranges"] = "bytes"
        // The files come from inside the app, so they are already local: caching
        // them only risks WebKit running yesterday's script after an update.
        all["Cache-Control"] = "no-store, no-cache, must-revalidate"
        all["Pragma"] = "no-cache"
        all["Expires"] = "0"
        var head = "HTTP/1.1 \(status)\r\n"
        for (key, value) in all { head += "\(key): \(value)\r\n" }
        head += "\r\n"

        var payload = Data(head.utf8)
        if method != "HEAD" { payload.append(body) }
        connection.send(
            content: payload,
            contentContext: .defaultMessage,
            isComplete: true,
            completion: .contentProcessed { _ in connection.cancel() }
        )
    }

    func fileURL(for path: String) -> URL? {
        var relative = path
        while relative.hasPrefix("/") { relative.removeFirst() }
        if relative.isEmpty { relative = "index.html" }
        guard !relative.split(separator: "/").contains("..") else { return nil }
        let url = rootDirectory.appendingPathComponent(relative)
        // Only the game's own web files are served; nothing else in the bundle.
        guard Self.servableExtensions.contains(url.pathExtension.lowercased()) else { return nil }
        var isDirectory: ObjCBool = false
        guard FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory),
              !isDirectory.boolValue else { return nil }
        return url
    }

    private static let servableExtensions: Set<String> = [
        "html", "htm", "css", "js", "mjs", "json", "webmanifest", "svg",
        "png", "jpg", "jpeg", "gif", "webp", "heic",
        "mp4", "m4v", "mov", "mp3", "m4a", "aac", "wav", "ogg", "caf",
        "ttf", "otf", "woff", "woff2", "txt", "md"
    ]

    /// The byte range a Range header asks for, clamped to the file's size.
    func byteRange(from value: String, size: Int) -> Range<Int>? {
        guard size > 0, value.lowercased().hasPrefix("bytes=") else { return nil }
        let spec = String(value.dropFirst("bytes=".count))
        let bounds = spec.split(separator: "-", maxSplits: 1, omittingEmptySubsequences: false)
        guard bounds.count == 2 else { return nil }
        let startText = bounds[0].trimmingCharacters(in: .whitespaces)
        let endText = bounds[1].trimmingCharacters(in: .whitespaces)

        if startText.isEmpty {
            guard let suffix = Int(endText), suffix > 0 else { return nil }
            return max(0, size - suffix)..<size
        }
        guard let start = Int(startText), start < size else { return nil }
        let end = endText.isEmpty ? size : min((Int(endText) ?? size - 1) + 1, size)
        guard end > start else { return nil }
        return start..<end
    }

    func contentType(for pathExtension: String) -> String {
        switch pathExtension.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "webmanifest": return "application/manifest+json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "gif": return "image/gif"
        case "webp": return "image/webp"
        case "heic": return "image/heic"
        case "mp4", "m4v": return "video/mp4"
        case "mov": return "video/quicktime"
        case "mp3": return "audio/mpeg"
        case "m4a": return "audio/mp4"
        case "aac": return "audio/aac"
        case "wav": return "audio/wav"
        case "ogg": return "audio/ogg"
        case "caf": return "audio/x-caf"
        case "ttf": return "font/ttf"
        case "otf": return "font/otf"
        case "woff": return "font/woff"
        case "woff2": return "font/woff2"
        case "txt", "md": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }
}
