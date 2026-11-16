import Foundation
import UIKit
import WebKit

/// Plays the game's sounds and music natively. A WKWebView can decode an MP3,
/// report `play()` as successful and still make no sound, so the page sends what
/// it wants played and the app plays it with AVAudioPlayer instead.
enum AudioBridge {
    static let messageName = "dreamLifeAudio"

    static func handle(_ body: Any, webView: WKWebView?) {
        guard let payload = body as? [String: Any],
              let kind = payload["kind"] as? String
        else { return }
        switch kind {
        case "effect":
            guard let path = payload["path"] as? String else { return }
            let volume = (payload["volume"] as? NSNumber)?.doubleValue ?? 0.7
            let rate = (payload["rate"] as? NSNumber)?.doubleValue ?? 1
            NativeAudio.shared.playEffect(path: path, volume: volume, rate: rate)
        case "music":
            guard let path = payload["path"] as? String else { return }
            let volume = (payload["volume"] as? NSNumber)?.doubleValue ?? 0.3
            NativeAudio.shared.playMusic(path: path, volume: volume)
        case "stopMusic":
            NativeAudio.shared.stopMusic()
        case "musicVolume":
            let volume = (payload["volume"] as? NSNumber)?.doubleValue ?? 0.3
            NativeAudio.shared.setMusicVolume(volume)
        case "test":
            // The Settings screen's sound test asks the app itself to play, so a
            // failure is reported by the player rather than guessed at by WebKit.
            guard let path = payload["path"] as? String else { return }
            let volume = (payload["volume"] as? NSNumber)?.doubleValue ?? 1
            NativeAudio.shared.testPlay(path: path, volume: volume) { message in
                reply(message, to: webView)
            }
        default:
            break
        }
    }

    /// Answers the page's sound test with the sentence the app's player produced.
    private static func reply(_ message: String, to webView: WKWebView?) {
        guard let webView else { return }
        let json = (try? JSONSerialization.data(withJSONObject: ["message": message]))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "{\"message\":\"\"}"
        webView.evaluateJavaScript("window.__dreamLifeAudioReport && window.__dreamLifeAudioReport(\(json));")
    }
}

/// The game saves its accounts with localStorage. A file URL origin normally has
/// Web Storage, but if it is refused the page falls back to this bridge, which
/// keeps the same data in UserDefaults so saves still survive a relaunch.
enum StorageBridge {
    static let messageName = "dreamLifeStorage"
    private static let defaultsKey = "dreamLifeFallbackStorage"

    static func save(_ json: String) {
        UserDefaults.standard.set(json, forKey: defaultsKey)
    }

    static var seedScript: WKUserScript {
        WKUserScript(
            source: "window.__dreamLifeFallbackStorage = \(storedJSON());",
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        )
    }

    static var shimScript: WKUserScript {
        WKUserScript(source: shimSource, injectionTime: .atDocumentStart, forMainFrameOnly: true)
    }

    private static func storedJSON() -> String {
        guard let stored = UserDefaults.standard.string(forKey: defaultsKey),
              let data = stored.data(using: .utf8),
              (try? JSONSerialization.jsonObject(with: data)) != nil
        else { return "{}" }
        return stored
    }

    private static let shimSource = """
    (function () {
      var probe = '__dreamlife_storage_probe__';
      try {
        window.localStorage.setItem(probe, '1');
        window.localStorage.removeItem(probe);
        return;
      } catch (error) {}
      var data = window.__dreamLifeFallbackStorage || {};
      function persist() {
        try {
          window.webkit.messageHandlers.dreamLifeStorage.postMessage(JSON.stringify(data));
        } catch (error) {}
      }
      var shim = {
        getItem: function (key) {
          key = String(key);
          return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
        },
        setItem: function (key, value) {
          data[String(key)] = String(value);
          persist();
        },
        removeItem: function (key) {
          delete data[String(key)];
          persist();
        },
        clear: function () {
          data = {};
          persist();
        },
        key: function (index) {
          var keys = Object.keys(data);
          index = Number(index) || 0;
          return index >= 0 && index < keys.length ? keys[index] : null;
        }
      };
      Object.defineProperty(shim, 'length', {
        get: function () { return Object.keys(data).length; }
      });
      try {
        Object.defineProperty(window, 'localStorage', {
          configurable: true,
          get: function () { return shim; }
        });
      } catch (error) {
        try { window.localStorage = shim; } catch (ignored) {}
      }
    })();
    """
}

/// The game taps navigator.vibrate for its button feedback; WKWebView has no
/// vibration, so the taps drive a light haptic instead.
enum HapticsBridge {
    static let messageName = "dreamLifeHaptics"

    static var script: WKUserScript {
        WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true)
    }

    private static let source = """
    (function () {
      if (typeof navigator.vibrate === 'function') return;
      try {
        Object.defineProperty(navigator, 'vibrate', {
          configurable: true,
          writable: true,
          value: function () {
            try {
              window.webkit.messageHandlers.dreamLifeHaptics.postMessage(1);
            } catch (error) {}
            return true;
          }
        });
      } catch (error) {}
    })();
    """
}

/// The game shares finished avatars and messages with navigator.share, which
/// WKWebView does not provide, so the calls become a native share sheet.
enum ShareBridge {
    static let messageName = "dreamLifeShare"

    static var script: WKUserScript {
        WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true)
    }

    static func present(_ json: String) {
        guard let data = json.data(using: .utf8),
              let payload = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
        else { return }

        var items: [Any] = []
        if let title = payload["title"] as? String, !title.isEmpty { items.append(title) }
        if let text = payload["text"] as? String, !text.isEmpty { items.append(text) }
        if let files = payload["files"] as? [[String: Any]] {
            for file in files {
                if let url = writeTemporaryFile(file) { items.append(url) }
            }
        }
        guard !items.isEmpty else { return }
        show(items)
    }

    private static func writeTemporaryFile(_ file: [String: Any]) -> URL? {
        guard let encoded = file["data"] as? String,
              let contents = Data(base64Encoded: encoded)
        else { return nil }
        let name = (file["name"] as? String).flatMap { $0.isEmpty ? nil : $0 } ?? "my-dream-life.png"
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        try? FileManager.default.removeItem(at: url)
        do {
            try contents.write(to: url, options: .atomic)
        } catch {
            return nil
        }
        return url
    }

    private static func show(_ items: [Any]) {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        guard let scene = scenes.first(where: { $0.activationState == .foregroundActive }) ?? scenes.first,
              var top = scene.windows.first(where: { $0.isKeyWindow })?.rootViewController
                        ?? scene.windows.first?.rootViewController
        else { return }
        while let presented = top.presentedViewController { top = presented }

        let controller = UIActivityViewController(activityItems: items, applicationActivities: nil)
        if let popover = controller.popoverPresentationController {
            popover.sourceView = top.view
            popover.sourceRect = CGRect(x: top.view.bounds.midX, y: top.view.bounds.maxY, width: 1, height: 1)
            popover.permittedArrowDirections = []
        }
        top.present(controller, animated: true)
    }

    private static let source = """
    (function () {
      if (typeof window.navigator.share === 'function') return;
      function readFile(file) {
        return new Promise(function (resolve) {
          try {
            var reader = new FileReader();
            reader.onload = function () {
              var result = String(reader.result || '');
              var comma = result.indexOf(',');
              resolve({
                name: file.name || 'my-dream-life.png',
                type: file.type || 'application/octet-stream',
                data: comma >= 0 ? result.slice(comma + 1) : ''
              });
            };
            reader.onerror = function () { resolve(null); };
            reader.readAsDataURL(file);
          } catch (error) {
            resolve(null);
          }
        });
      }
      try {
        Object.defineProperty(navigator, 'share', {
          configurable: true,
          writable: true,
          value: function (data) {
            data = data || {};
            var files = Array.prototype.slice.call(data.files || []);
            return Promise.all(files.map(readFile)).then(function (encoded) {
              var payload = {
                title: data.title || '',
                text: data.text || '',
                files: encoded.filter(function (file) { return !!file; })
              };
              try {
                window.webkit.messageHandlers.dreamLifeShare.postMessage(JSON.stringify(payload));
              } catch (error) {}
            });
          }
        });
      } catch (error) {}
    })();
    """
}
