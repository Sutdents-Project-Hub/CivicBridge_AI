// Writes a QR code as a crisp SVG and reads it back to confirm the text.
//   swift design/waicy-deck/qr.swift <text> <output.svg>
import CoreImage
import Foundation

let arguments = Array(CommandLine.arguments.dropFirst())
guard arguments.count == 2 else {
    fputs("Usage: qr.swift <text> <output.svg>\n", stderr)
    exit(1)
}
let filter = CIFilter(name: "CIQRCodeGenerator")!
filter.setValue(arguments[0].data(using: .utf8)!, forKey: "inputMessage")
filter.setValue("M", forKey: "inputCorrectionLevel")
let image = filter.outputImage!
let side = Int(image.extent.width)
var pixels = [UInt8](repeating: 255, count: side * side * 4)
let context = CIContext()
context.render(
    image, toBitmap: &pixels, rowBytes: side * 4, bounds: image.extent, format: .RGBA8,
    colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)

// One path segment per dark module, with a two-module quiet zone.
let quiet = 2
var path = ""
for y in 0..<side {
    for x in 0..<side where pixels[(y * side + x) * 4] < 128 {
        path += "M\(x + quiet) \(y + quiet)h1v1h-1z"
    }
}
let box = side + quiet * 2
let svg = """
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \(box) \(box)" shape-rendering="crispEdges"><rect width="\(box)" height="\(box)" fill="#ffffff"/><path d="\(path)" fill="#1c1c1e"/></svg>

    """
try svg.write(toFile: arguments[1], atomically: true, encoding: .utf8)

let scaled = image.transformed(by: CGAffineTransform(scaleX: 8, y: 8))
let padded = scaled.composited(over: CIImage(color: .white).cropped(to: scaled.extent.insetBy(dx: -32, dy: -32)))
let detector = CIDetector(ofType: CIDetectorTypeQRCode, context: context, options: nil)!
let decoded = (detector.features(in: padded).first as? CIQRCodeFeature)?.messageString
guard decoded == arguments[0] else { fatalError("QR read back \(decoded ?? "nothing")") }
print("\(side) modules, decodes to \(decoded!)")
