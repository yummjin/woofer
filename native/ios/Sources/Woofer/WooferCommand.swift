import Foundation

public protocol WooferCommand: AnyObject {
    func execute(payload: [String: Any]?, callback: @escaping WooferCallback)
}

public typealias WooferCallback = (Result<Any?, Error>) -> Void

public struct WooferCommandError: Error {
    public let message: String
    public init(_ message: String) { self.message = message }
}
