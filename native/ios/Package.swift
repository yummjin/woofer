// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "Woofer",
    platforms: [
        .iOS(.v15),
    ],
    products: [
        .library(
            name: "Woofer",
            targets: ["Woofer"]
        ),
    ],
    targets: [
        .target(
            name: "Woofer",
            path: "Sources/Woofer"
        ),
        .testTarget(
            name: "WooferTests",
            dependencies: ["Woofer"],
            path: "Tests/WooferTests"
        ),
    ]
)
