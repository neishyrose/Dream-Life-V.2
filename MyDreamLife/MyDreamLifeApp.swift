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
    }
}
