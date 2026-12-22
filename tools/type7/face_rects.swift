// Prints the largest face rect (master px, top-left origin) for each image
// argument. Apple Vision, so it holds up on a busy street where colour keying
// cannot. Usage: swift face_rects.swift frame1.png frame2.png ...
import Foundation
import Vision
import AppKit

for path in CommandLine.arguments.dropFirst() {
    guard let img = NSImage(contentsOfFile: path),
          let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
    let W = Double(cg.width), H = Double(cg.height)
    let req = VNDetectFaceLandmarksRequest()
    try? VNImageRequestHandler(cgImage: cg).perform([req])
    guard let f = (req.results ?? []).max(by: { $0.boundingBox.width < $1.boundingBox.width }) else {
        print("\(path) none"); continue
    }
    let b = f.boundingBox
    var eyeY = (1 - b.midY) * H
    if let le = f.landmarks?.leftEye, let re = f.landmarks?.rightEye {
        let pts = le.normalizedPoints + re.normalizedPoints
        let my = pts.map { Double($0.y) }.reduce(0, +) / Double(pts.count)
        eyeY = (1 - (Double(b.minY) + my * Double(b.height))) * H
    }
    print(String(format: "%@ %.0f %.0f %.0f %.0f %.0f", path,
                 b.midX * W, (1 - b.maxY) * H, (1 - b.minY) * H, b.width * W, eyeY))
}
