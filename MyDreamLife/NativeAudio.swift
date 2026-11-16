import Foundation
import AVFoundation

/// Plays the game's sounds and music from the app itself.
///
/// A WKWebView can decode an MP3, report `play()` as successful and still produce
/// no sound — the audio session it inherits is not always the one the app asked
/// for. Playing the same files with AVAudioPlayer takes WebKit out of the path
/// completely, so the game's audio does not depend on the web view at all.
final class NativeAudio {
    static let shared = NativeAudio()

    private let effectVolumeDefault: Float = 0.7
    private var effectPlayers: [String: [AVAudioPlayer]] = [:]
    private var musicPlayer: AVAudioPlayer?
    private var musicPath = ""
    private var musicVolume: Float = 0.3
    private let queue = DispatchQueue(label: "com.freemilk.dreamlife.audio")

    private init() {}

    // MARK: - Effects

    /// Plays a short sound once. `path` is relative to the app bundle, such as
    /// `assets/audio/sfx/coins.mp3`. Several players are kept per file so quick
    /// repeats overlap instead of cutting each other off. `rate` carries the
    /// game's small pitch spread, which keeps repeated footsteps from sounding
    /// like the same click over and over.
    func playEffect(path: String, volume: Double, rate: Double = 1) {
        let level = Float(max(0, min(1, volume)))
        guard level > 0 else { return }
        let speed = Float(max(0.5, min(2, rate)))
        queue.async { [weak self] in
            guard let self else { return }
            GameAudioSession.ensure()
            guard let player = self.effectPlayer(for: path) else { return }
            player.volume = level
            if speed != 1 {
                player.enableRate = true
                player.rate = speed
            } else {
                player.rate = 1
            }
            player.currentTime = 0
            player.play()
        }
    }

    private func effectPlayer(for path: String) -> AVAudioPlayer? {
        var pool = effectPlayers[path] ?? []
        if let free = pool.first(where: { !$0.isPlaying }) {
            return free
        }
        if pool.count >= 4 {
            // Reuse the oldest rather than growing without limit.
            return pool.first
        }
        guard let url = bundleURL(for: path),
              let player = try? AVAudioPlayer(contentsOf: url) else { return pool.first }
        player.prepareToPlay()
        pool.append(player)
        effectPlayers[path] = pool
        return player
    }

    // MARK: - Music

    /// Starts (or keeps) a looping track. The same path twice is a no-op, so a
    /// scene change that lands on the current track does not restart it.
    func playMusic(path: String, volume: Double) {
        musicVolume = Float(max(0, min(1, volume)))
        queue.async { [weak self] in
            guard let self else { return }
            if self.musicPath == path, let existing = self.musicPlayer {
                existing.volume = self.musicVolume
                if !existing.isPlaying { existing.play() }
                return
            }
            guard let url = self.bundleURL(for: path),
                  let player = try? AVAudioPlayer(contentsOf: url) else { return }
            GameAudioSession.ensure()
            player.numberOfLoops = -1
            player.volume = self.musicVolume
            player.prepareToPlay()
            player.play()
            self.musicPlayer?.stop()
            self.musicPlayer = player
            self.musicPath = path
        }
    }

    func stopMusic() {
        queue.async { [weak self] in
            guard let self else { return }
            self.musicPlayer?.stop()
            self.musicPlayer = nil
            self.musicPath = ""
        }
    }

    func setMusicVolume(_ volume: Double) {
        musicVolume = Float(max(0, min(1, volume)))
        queue.async { [weak self] in
            self?.musicPlayer?.volume = self?.musicVolume ?? 0
        }
    }

    // MARK: - Diagnosis

    /// Plays a file once and says in words what happened, so the game's Settings
    /// screen can tell a silent game apart from a silent device: whether the file
    /// is in the app at all, whether iOS would open it, whether playback started,
    /// and what the audio session and output volume were at the time.
    func testPlay(path: String, volume: Double, completion: @escaping (String) -> Void) {
        queue.async { [weak self] in
            guard let self else { return }
            GameAudioSession.ensure()
            guard let url = self.bundleURL(for: path) else {
                self.report("The app bundle has no \(path).", completion)
                return
            }
            guard let player = try? AVAudioPlayer(contentsOf: url) else {
                self.report("iOS found \(path) but could not open it as audio.", completion)
                return
            }
            let level = Float(max(0, min(1, volume)))
            player.volume = level
            player.prepareToPlay()
            guard player.play() else {
                self.report("iOS opened \(path) but refused to start it.", completion)
                return
            }
            let session = AVAudioSession.sharedInstance()
            let seconds = String(format: "%.1f", player.duration)
            let rate = String(format: "%.0f", player.format.sampleRate)
            let message = "Playing \(path) natively: \(seconds)s, \(rate) Hz, volume \(level), "
                + "session \(session.category.rawValue) at output volume \(session.outputVolume). "
                + "If you hear nothing, the device or simulator itself is muted."
            self.report(message, completion)
        }
    }

    private func report(_ message: String, _ completion: @escaping (String) -> Void) {
        DispatchQueue.main.async { completion(message) }
    }

    // MARK: - Files

    /// The app bundle's copy of a path the game names, so the same strings the
    /// web build uses work here unchanged.
    private func bundleURL(for path: String) -> URL? {
        var relative = path
        while relative.hasPrefix("./") { relative.removeFirst(2) }
        while relative.hasPrefix("/") { relative.removeFirst() }
        let url = Bundle.main.bundleURL.appendingPathComponent(relative)
        return FileManager.default.fileExists(atPath: url.path) ? url : nil
    }
}
