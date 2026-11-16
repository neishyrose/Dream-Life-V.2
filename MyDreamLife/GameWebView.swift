import SwiftUI
import UIKit
import WebKit
import AVFoundation

/// A web view inherits the app's audio session, and the ambient category is muted
/// by the ring/silent switch. `.playback` on its own makes the app the primary
/// audio client, which is what a game wants — adding `.mixWithOthers` marks it as
/// secondary audio, and secondary audio is still silenced by the ring switch.
enum GameAudioSession {
    static func activate() {
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.playback, mode: .default)
            try session.setActive(true, options: [])
        } catch {
            // Nothing to do: the game simply stays quiet.
        }
    }

    /// WebKit can take the session back for itself, or deactivate it, at any
    /// point, so it is set again before each sound rather than trusted from
    /// launch time. Setting it twice is harmless.
    static func ensure() {
        activate()
    }

    static func observe() {
        let centre = NotificationCenter.default
        centre.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { _ in
            activate()
        }
        // A phone call or another app can take the session away; take it back
        // once the interruption ends, or the game would stay silent afterwards.
        centre.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { note in
            guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                  let type = AVAudioSession.InterruptionType(rawValue: raw) else { return }
            if type == .ended { activate() }
        }
    }
}

/// The pastel background from style.css, drawn behind the page so the safe areas
/// above and below it blend into the game instead of flashing white.
struct GameBackground: View {
    var body: some View {
        LinearGradient(
            stops: [
                .init(color: Color(red: 1.00, green: 0.93, blue: 0.96), location: 0.00),
                .init(color: Color(red: 0.95, green: 0.93, blue: 0.98), location: 0.55),
                .init(color: Color(red: 0.91, green: 0.97, blue: 0.94), location: 1.00)
            ],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
        .ignoresSafeArea()
    }
}

/// Hosts the bundled game (index.html, its scripts and the assets folder) in a WKWebView.
struct GameWebView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        // Set the audio session up before the page can ask for sound, so the
        // first tap that unlocks audio already has somewhere to play.
        GameAudioSession.activate()
        GameAudioSession.observe()

        let controller = WKUserContentController()
        controller.addUserScript(StorageBridge.seedScript)
        controller.addUserScript(StorageBridge.shimScript)
        controller.addUserScript(HapticsBridge.script)
        controller.addUserScript(ShareBridge.script)
        controller.add(context.coordinator, name: StorageBridge.messageName)
        controller.add(context.coordinator, name: HapticsBridge.messageName)
        controller.add(context.coordinator, name: ShareBridge.messageName)
        controller.add(context.coordinator, name: AudioBridge.messageName)

        let configuration = WKWebViewConfiguration()
        configuration.userContentController = controller
        configuration.websiteDataStore = .default()
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = context.coordinator
        webView.uiDelegate = context.coordinator
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.scrollView.backgroundColor = .clear
        webView.scrollView.bounces = false
        webView.scrollView.showsVerticalScrollIndicator = false
        webView.scrollView.showsHorizontalScrollIndicator = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsBackForwardNavigationGestures = false
        webView.allowsLinkPreview = false

        // Served over loopback so the page has a real origin; a file:// page
        // cannot read its own artwork back out of a canvas.
        LocalGameServer.shared.start { pageURL in
            if let pageURL {
                webView.load(URLRequest(url: pageURL))
            } else if let fallback = Bundle.main.url(forResource: "index", withExtension: "html") {
                webView.loadFileURL(fallback, allowingReadAccessTo: Bundle.main.bundleURL)
            }
        }
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
        // WebKit can claim the audio session while the page loads, so it is set
        // again once the page is in and the first sound is about to be asked for.
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            GameAudioSession.activate()
        }

        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            switch message.name {
            case StorageBridge.messageName:
                if let json = message.body as? String { StorageBridge.save(json) }
            case HapticsBridge.messageName:
                UIImpactFeedbackGenerator(style: .light).impactOccurred()
            case ShareBridge.messageName:
                if let json = message.body as? String { ShareBridge.present(json) }
            case AudioBridge.messageName:
                AudioBridge.handle(message.body, webView: message.webView)
            default:
                break
            }
        }

        // Anything that leaves the game opens in the system browser, so the player
        // never ends up staring at a web page with no way back.
        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.allow)
                return
            }
            let scheme = url.scheme?.lowercased() ?? ""
            let opensOutside = scheme == "http" || scheme == "https" || scheme == "mailto"
            if opensOutside, navigationAction.targetFrame == nil || navigationAction.navigationType == .linkActivated {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }

        func webView(
            _ webView: WKWebView,
            createWebViewWith configuration: WKWebViewConfiguration,
            for navigationAction: WKNavigationAction,
            windowFeatures: WKWindowFeatures
        ) -> WKWebView? {
            if let url = navigationAction.request.url { UIApplication.shared.open(url) }
            return nil
        }
    }
}
