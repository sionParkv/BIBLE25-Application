import Foundation
import AppTrackingTransparency
import AdSupport
@objc(IDFAModule)
class IDFAModule: NSObject {
  
  @objc
  func getIDFA(_ resolve: @escaping RCTPromiseResolveBlock, reject: @escaping RCTPromiseRejectBlock) {
    requestIDFAPermission { idfa in
      if let idfa = idfa {
        resolve(idfa)
      } else {
        let error = NSError(domain: "", code: 200, userInfo: nil)
        reject("no_idfa", "IDFA not available", error)
      }
    }
  }
  
  private func requestIDFAPermission(completion: @escaping (String?) -> Void) {
    if #available(iOS 14, *) {
      ATTrackingManager.requestTrackingAuthorization { status in
        switch status {
          case .authorized:
            let idfa = ASIdentifierManager.shared().advertisingIdentifier.uuidString
            completion(idfa)
          case .denied, .restricted, .notDetermined:
            completion(nil)
          @unknown default:
            completion(nil)
        }
      }
    } else {
      if ASIdentifierManager.shared().isAdvertisingTrackingEnabled {
        let idfa = ASIdentifierManager.shared().advertisingIdentifier.uuidString
        completion(idfa)
      } else {
        completion(nil)
      }
    }
  }
}