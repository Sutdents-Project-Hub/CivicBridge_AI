// Crops member photos to one 4:5 frame with the eyes and chin at the same height, tints the white studio
// background to the deck grey, and drops all metadata.
//   swift design/waicy-deck/portraits.swift <input> <output.jpg> [<input> <output.jpg> ...]
// Inputs and outputs belong in design/waicy-deck/private/, which Git ignores.
import AppKit
import ImageIO
import UniformTypeIdentifiers
import Vision

let arguments = Array(CommandLine.arguments.dropFirst())
guard !arguments.isEmpty, arguments.count % 2 == 0 else {
    fputs("Usage: portraits.swift <input> <output.jpg> ...\n", stderr)
    exit(1)
}

let output = CGSize(width: 720, height: 900)
let eyeLine: CGFloat = 0.40  // eyes, as a share of the frame height from the top
let eyeToChin: CGFloat = 0.235  // distance between eyes and chin, as a share of the frame height

for index in stride(from: 0, to: arguments.count, by: 2) {
    let input = URL(fileURLWithPath: arguments[index])
    guard let source = CGImageSourceCreateWithURL(input as CFURL, nil),
        let image = CGImageSourceCreateImageAtIndex(source, 0, nil)
    else { fatalError("cannot read \(input.path)") }

    let request = VNDetectFaceLandmarksRequest()
    try VNImageRequestHandler(cgImage: image, options: [:]).perform([request])
    guard let faces = request.results, faces.count == 1, let marks = faces[0].landmarks,
        let left = marks.leftEye, let right = marks.rightEye, let contour = marks.faceContour
    else { fatalError("expected exactly one face in \(input.path)") }

    // Vision uses a bottom-left origin; convert to top-left pixels.
    let size = CGSize(width: image.width, height: image.height)
    func points(_ region: VNFaceLandmarkRegion2D) -> [CGPoint] {
        region.pointsInImage(imageSize: size).map { CGPoint(x: $0.x, y: size.height - $0.y) }
    }
    let eyes = points(left) + points(right)
    let eyeX = eyes.map(\.x).reduce(0, +) / CGFloat(eyes.count)
    let eyeY = eyes.map(\.y).reduce(0, +) / CGFloat(eyes.count)
    let chinY = points(contour).map(\.y).max()!

    var height = (chinY - eyeY) / eyeToChin
    height = min(height, size.height, size.width * output.height / output.width)
    let width = height * output.width / output.height
    let x = min(max(0, eyeX - width / 2), size.width - width)
    let y = min(max(0, eyeY - height * eyeLine), size.height - height)
    let frame = CGRect(x: x, y: y, width: width, height: height).integral

    guard let cropped = image.cropping(to: frame),
        let context = CGContext(
            data: nil, width: Int(output.width), height: Int(output.height), bitsPerComponent: 8, bytesPerRow: 0,
            space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)
    else { fatalError("cannot crop \(input.path)") }
    context.interpolationQuality = .high
    // #efeff1 multiplied under the photo gives both pictures the same soft background.
    context.setFillColor(CGColor(srgbRed: 239 / 255, green: 239 / 255, blue: 241 / 255, alpha: 1))
    context.fill(CGRect(origin: .zero, size: output))
    context.setBlendMode(.multiply)
    context.draw(cropped, in: CGRect(origin: .zero, size: output))

    let target = URL(fileURLWithPath: arguments[index + 1])
    guard let result = context.makeImage(),
        let destination = CGImageDestinationCreateWithURL(target as CFURL, UTType.jpeg.identifier as CFString, 1, nil)
    else { fatalError("cannot write \(target.path)") }
    CGImageDestinationAddImage(destination, result, [kCGImageDestinationLossyCompressionQuality: 0.88] as CFDictionary)
    guard CGImageDestinationFinalize(destination) else { fatalError("cannot save \(target.path)") }
    print("\(target.lastPathComponent): eyes \(Int(eyeX)),\(Int(eyeY)) chin \(Int(chinY)) frame \(frame)")
}
