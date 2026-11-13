import SwiftUI
import UIKit
import WebKit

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
        let controller = WKUserContentController()
        controller.addUserScript(StorageBridge.seedScript)
        controller.addUserScript(StorageBridge.shimScript)
        controller.addUserScript(HapticsBridge.script)
        controller.addUserScript(ShareBridge.script)
        controller.add(context.coordinator, name: StorageBridge.messageName)
        controller.add(context.coordinator, name: HapticsBridge.messageName)
        controller.add(context.coordinator, name: ShareBridge.messageName)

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
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            switch message.name {
            case StorageBridge.messageName:
                if let json = message.body as? String { StorageBridge.save(json) }
            case HapticsBridge.messageName:
                UIImpactFeedbackGenerator(style: .light).impactOccurred()
            case ShareBridge.messageName:
                if let json = message.body as? String { ShareBridge.present(json) }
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
