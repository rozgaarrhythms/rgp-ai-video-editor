// cutout.swift: lift the subject out of a still (any subject: person, car, hand, logo)
// with Apple Vision's foreground instance mask, and save it as a trimmed RGBA PNG.
//
//   swift tools/cutout/cutout.swift <in.jpg|png> <out.png> [--instance N|all] [--pad 8]
//
// --instance all (default) keeps every lifted subject; N keeps only instance N (1-based,
// largest first), for photos with two people where you want one. Prints the instance
// count and the trimmed size, so a bad lift (0 instances) is caught by the caller.

import AppKit
import CoreImage
import Foundation
import Vision

let a = CommandLine.arguments
guard a.count >= 3 else {
    FileHandle.standardError.write("usage: cutout <in> <out.png> [--instance N|all] [--pad 8]\n".data(using: .utf8)!)
    exit(2)
}
var pick = "all"; var pad = 8
var i = 3
while i < a.count {
    if a[i] == "--instance", i + 1 < a.count { pick = a[i + 1]; i += 2 }
    else if a[i] == "--pad", i + 1 < a.count { pad = Int(a[i + 1]) ?? 8; i += 2 }
    else { i += 1 }
}

guard let src = CIImage(contentsOf: URL(fileURLWithPath: a[1])) else {
    print("ERROR cannot read \(a[1])"); exit(1)
}
let oriented = src.oriented(forExifOrientation: Int32(src.properties[kCGImagePropertyOrientation as String] as? Int ?? 1))
let ctx = CIContext()
guard let cg = ctx.createCGImage(oriented, from: oriented.extent) else { print("ERROR decode"); exit(1) }

let handler = VNImageRequestHandler(cgImage: cg, options: [:])

// --person: separate individual people (crowds, group photos) and keep the one under the
// centre of the image. The default foreground lift fuses touching people into one subject.
if a.contains("--person") {
    let preq = VNGeneratePersonInstanceMaskRequest()
    do { try handler.perform([preq]) } catch { print("ERROR vision \(error)"); exit(1) }
    guard let pobs = preq.results?.first, !pobs.allInstances.isEmpty else { print("instances=0"); exit(3) }
    var chosen: Int? = nil
    for inst in pobs.allInstances {
        guard let m = try? pobs.generateScaledMaskForImage(forInstances: [inst], from: handler) else { continue }
        CVPixelBufferLockBaseAddress(m, .readOnly)
        let w = CVPixelBufferGetWidth(m), h = CVPixelBufferGetHeight(m), rb = CVPixelBufferGetBytesPerRow(m)
        let p = CVPixelBufferGetBaseAddress(m)!.assumingMemoryBound(to: Float32.self)
        let v = p[(h / 2) * rb / 4 + w / 2]
        CVPixelBufferUnlockBaseAddress(m, .readOnly)
        if v > 0.5 { chosen = inst; break }
    }
    guard let keep = chosen,
          let m = try? pobs.generateScaledMaskForImage(forInstances: [keep], from: handler) else {
        print("instances=\(pobs.allInstances.count) none under centre"); exit(3)
    }
    let maskImg = CIImage(cvPixelBuffer: m)
    let clear = CIImage(color: .clear).cropped(to: oriented.extent)
    let blended = oriented.applyingFilter("CIBlendWithMask", parameters: [kCIInputBackgroundImageKey: clear, kCIInputMaskImageKey: maskImg])
    let rep = NSBitmapImageRep(cgImage: ctx.createCGImage(blended, from: oriented.extent, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB))!)
    try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[2]))
    print("person instances=\(pobs.allInstances.count) kept=1 -> \(a[2]) (untrimmed)")
    exit(0)
}

let req = VNGenerateForegroundInstanceMaskRequest()
do { try handler.perform([req]) } catch { print("ERROR vision \(error)"); exit(1) }
guard let obs = req.results?.first, !obs.allInstances.isEmpty else {
    print("instances=0"); exit(3)
}

var set = obs.allInstances
if pick != "all", let n = Int(pick) {
    // rank instances by area, largest first
    let ranked = obs.allInstances.sorted { x, y in
        let mx = try? obs.generateScaledMaskForImage(forInstances: [x], from: handler)
        let my = try? obs.generateScaledMaskForImage(forInstances: [y], from: handler)
        func area(_ b: CVPixelBuffer?) -> Int {
            guard let b = b else { return 0 }
            CVPixelBufferLockBaseAddress(b, .readOnly); defer { CVPixelBufferUnlockBaseAddress(b, .readOnly) }
            let w = CVPixelBufferGetWidth(b), h = CVPixelBufferGetHeight(b), rb = CVPixelBufferGetBytesPerRow(b)
            let p = CVPixelBufferGetBaseAddress(b)!.assumingMemoryBound(to: Float32.self)
            var c = 0
            for yy in stride(from: 0, to: h, by: 4) { for xx in stride(from: 0, to: w, by: 4) {
                if p[yy * rb / 4 + xx] > 0.5 { c += 1 } } }
            return c
        }
        return area(mx) > area(my)
    }
    guard n >= 1, n <= ranked.count else { print("ERROR instance \(n) of \(ranked.count)"); exit(1) }
    set = IndexSet(integer: ranked[n - 1])
}

let masked: CVPixelBuffer
do { masked = try obs.generateMaskedImage(ofInstances: set, from: handler, croppedToInstancesExtent: false) }
catch { print("ERROR mask \(error)"); exit(1) }

var out = CIImage(cvPixelBuffer: masked)
// trim to the alpha bounding box plus padding
let full = ctx.createCGImage(out, from: out.extent)!
let w = full.width, h = full.height
let data = ctx.createCGImage(out, from: out.extent).flatMap { $0.dataProvider?.data } as Data?
var minX = w, minY = h, maxX = -1, maxY = -1
if let d = data {
    let bpr = full.bytesPerRow, bpp = full.bitsPerPixel / 8
    d.withUnsafeBytes { (p: UnsafeRawBufferPointer) in
        for y in 0..<h { for x in 0..<w {
            let alpha = p[y * bpr + x * bpp + 3]
            if alpha > 8 { if x < minX { minX = x }; if x > maxX { maxX = x }; if y < minY { minY = y }; if y > maxY { maxY = y } }
        } }
    }
}
if maxX < 0 { print("instances=\(set.count) EMPTY"); exit(3) }
minX = max(0, minX - pad); minY = max(0, minY - pad); maxX = min(w - 1, maxX + pad); maxY = min(h - 1, maxY + pad)
// CGImage rows run top-down; CIImage y runs bottom-up
let crop = CGRect(x: minX, y: h - 1 - maxY, width: maxX - minX + 1, height: maxY - minY + 1)
out = out.cropped(to: crop)

let rep = NSBitmapImageRep(cgImage: ctx.createCGImage(out, from: crop, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB))!)
guard let png = rep.representation(using: .png, properties: [:]) else { print("ERROR encode"); exit(1) }
try png.write(to: URL(fileURLWithPath: a[2]))
print("instances=\(obs.allInstances.count) kept=\(set.count) size=\(Int(crop.width))x\(Int(crop.height)) -> \(a[2])")
