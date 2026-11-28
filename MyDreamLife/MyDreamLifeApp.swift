import SwiftUI

@main
struct MyDreamLifeApp: App {
    init() {
        // The game's music and effects need the playback audio category, or the
        // ring/silent switch mutes them.
        GameAudioSession.activate()
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}

struct ContentView: View {
    var body: some View {
        ZStack {
            GameBackground()
            GameWebView()
        }
        // The shell is drawn as a phone in its own right, island and home bar
        // included, and the page lays itself out for the whole screen. Held inside
        // the safe area it lost the top and bottom strips to the backdrop, so the
        // game fills the screen and both strips are gone.
        .ignoresSafeArea()
    }
}
