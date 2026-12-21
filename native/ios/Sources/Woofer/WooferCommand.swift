import Foundation

/// 웹에서 호출 가능한 네이티브 명령 프로토콜.
///
/// `execute`를 구현하고 처리 완료 후 `callback`을 호출해 웹에 결과를 돌려줍니다.
///
/// ```swift
/// class HapticCommand: WooferCommand {
///     func execute(payload: [String: Any]?, callback: @escaping WooferCallback) {
///         let style = payload?["style"] as? String ?? "light"
///         performHaptic(style)
///         callback(.success(nil))
///     }
/// }
/// ```
public protocol WooferCommand: AnyObject {
    /// 명령을 실행합니다.
    /// - Parameters:
    ///   - payload: 웹에서 전달한 데이터
    ///   - callback: 실행 결과를 웹으로 돌려주는 클로저
    func execute(payload: [String: Any]?, callback: @escaping WooferCallback)
}

/// 명령 실행 결과를 웹에 전달하는 콜백 타입
public typealias WooferCallback = (Result<Any?, Error>) -> Void

/// WooferCommand 실행 중 발생한 에러
public struct WooferCommandError: Error {
    public let message: String

    public init(_ message: String) {
        self.message = message
    }
}
