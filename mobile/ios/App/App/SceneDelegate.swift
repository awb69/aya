import UIKit
import Capacitor

// Le geste du bord gauche revient à la page précédente
class AyaViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        webView?.allowsBackForwardNavigationGestures = true
        #if DEBUG
        // Essais automatiques : ouvre directement une page (voir mobile/essais/ios.sh)
        if let page = ProcessInfo.processInfo.environment["AYA_PAGE"], page != "accueil" {
            DispatchQueue.main.asyncAfter(deadline: .now() + 5) { [weak self] in
                self?.webView?.evaluateJavaScript("location.hash = '#\(page)'")
            }
        }
        #endif
    }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = AyaViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
