// ocr.swift: Apple Vision text recognition on an image, printed as JSON lines [x, y, w, h, "text"] in image pixels
// (top-left origin). Used by proof_scan.py to measure where a quote sits on a captured page from the PIXELS, for
// sites where DOM measurement lies (runway.com keeps hidden duplicate copies of its paragraphs).
//
//   swiftc -O tools/walk/ocr.swift -o tools/walk/ocr && tools/walk/ocr page.png
import AppKit
import Foundation
import Vision

guard CommandLine.arguments.count >= 2, let img = NSImage(contentsOfFile: CommandLine.arguments[1]),
      let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    FileHandle.standardError.write("usage: ocr <image>\n".data(using: .utf8)!); exit(2)
}
let W = Double(cg.width), H = Double(cg.height)
let req = VNRecognizeTextRequest()
req.recognitionLevel = .accurate
req.usesLanguageCorrection = false
try VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
var out: [[Any]] = []
for o in req.results ?? [] {
    guard let c = o.topCandidates(1).first else { continue }
    let b = o.boundingBox  // normalised, bottom-left origin
    out.append([Int(b.minX * W), Int((1 - b.maxY) * H), Int(b.width * W), Int(b.height * H), c.string])
}
let data = try JSONSerialization.data(withJSONObject: out)
print(String(data: data, encoding: .utf8)!)
