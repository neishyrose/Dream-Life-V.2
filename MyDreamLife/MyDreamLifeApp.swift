import SwiftUI

@main
struct MyDreamLifeApp: App {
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
