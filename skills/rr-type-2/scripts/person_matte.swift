// person_matte.swift, extract a person alpha matte from a video using Apple Vision.
// Usage: swift person_matte.swift <input.mp4> <output_matte.mov> [startSec] [durSec]
// Writes a grayscale H.264 matte at source resolution and fps. Combine with:
//   ffmpeg -i src.mp4 -i matte.mov -filter_complex "[1:v]format=gray[a];[0:v][a]alphamerge" \
//          -c:v prores_ks -profile:v 4444 out.mov

import AVFoundation
import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count >= 3 else {
    FileHandle.standardError.write("usage: person_matte <in.mp4> <out.mov> [startSec] [durSec]\n".data(using: .utf8)!)
    exit(2)
}
let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let startSec = args.count > 3 ? Double(args[3]) ?? 0 : 0
let durSec = args.count > 4 ? Double(args[4]) ?? 0 : 0

try? FileManager.default.removeItem(at: outURL)

let asset = AVURLAsset(url: inURL)
let sem = DispatchSemaphore(value: 0)
var track: AVAssetTrack!
var size = CGSize.zero
var fps: Float = 30
var duration = CMTime.zero

Task {
    let tracks = try await asset.loadTracks(withMediaType: .video)
    track = tracks[0]
    size = try await track.load(.naturalSize)
    fps = try await track.load(.nominalFrameRate)
    duration = try await asset.load(.duration)
    sem.signal()
}
sem.wait()

let W = Int(size.width), H = Int(size.height)
FileHandle.standardError.write("source \(W)x\(H) @ \(fps)fps dur \(CMTimeGetSeconds(duration))s\n".data(using: .utf8)!)

let reader = try AVAssetReader(asset: asset)
if startSec > 0 || durSec > 0 {
    let s = CMTime(seconds: startSec, preferredTimescale: 600)
    let d = durSec > 0 ? CMTime(seconds: durSec, preferredTimescale: 600) : CMTimeSubtract(duration, s)
    reader.timeRange = CMTimeRange(start: s, duration: d)
}
let output = AVAssetReaderTrackOutput(
    track: track,
    outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA]
)
output.alwaysCopiesSampleData = false
reader.add(output)

let writer = try AVAssetWriter(outputURL: outURL, fileType: .mov)
let vInput = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: W,
    AVVideoHeightKey: H,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 12_000_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    ],
])
vInput.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(
    assetWriterInput: vInput,
    sourcePixelBufferAttributes: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
        kCVPixelBufferWidthKey as String: W,
        kCVPixelBufferHeightKey as String: H,
    ]
)
writer.add(vInput)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

let ciContext = CIContext(options: [.useSoftwareRenderer: false])
let request = VNGeneratePersonSegmentationRequest()
request.qualityLevel = .accurate
request.outputPixelFormat = kCVPixelFormatType_OneComponent8

reader.startReading()

var frameIndex = 0
var firstPTS: CMTime? = nil
let queue = DispatchQueue(label: "matte")
let done = DispatchSemaphore(value: 0)

vInput.requestMediaDataWhenReady(on: queue) {
    while vInput.isReadyForMoreMediaData {
        guard let sample = output.copyNextSampleBuffer(),
              let pixelBuffer = CMSampleBufferGetImageBuffer(sample) else {
            vInput.markAsFinished()
            done.signal()
            return
        }
        let pts = CMSampleBufferGetPresentationTimeStamp(sample)
        if firstPTS == nil { firstPTS = pts }
        let outPTS = CMTimeSubtract(pts, firstPTS!)

        let handler = VNImageRequestHandler(cvPixelBuffer: pixelBuffer, options: [:])
        var matteImage: CIImage
        do {
            try handler.perform([request])
            if let result = request.results?.first,
               let mask = result.pixelBuffer as CVPixelBuffer? {
                let m = CIImage(cvPixelBuffer: mask)
                let sx = size.width / m.extent.width
                let sy = size.height / m.extent.height
                matteImage = m.transformed(by: CGAffineTransform(scaleX: sx, y: sy))
                // Feather the edge slightly so the composite does not look cut with scissors.
                matteImage = matteImage
                    .applyingGaussianBlur(sigma: 2.0)
                    .cropped(to: CGRect(x: 0, y: 0, width: size.width, height: size.height))
                // Push the matte toward pure black / white so the blur only softens the boundary.
                matteImage = matteImage.applyingFilter("CIColorControls", parameters: [
                    kCIInputContrastKey: 1.6, kCIInputBrightnessKey: -0.05,
                ])
            } else {
                matteImage = CIImage(color: .black).cropped(to: CGRect(x: 0, y: 0, width: size.width, height: size.height))
            }
        } catch {
            matteImage = CIImage(color: .black).cropped(to: CGRect(x: 0, y: 0, width: size.width, height: size.height))
        }

        var outBuf: CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &outBuf)
        guard let ob = outBuf else { continue }
        ciContext.render(matteImage, to: ob)
        adaptor.append(ob, withPresentationTime: outPTS)

        frameIndex += 1
        if frameIndex % 100 == 0 {
            FileHandle.standardError.write("  \(frameIndex) frames\n".data(using: .utf8)!)
        }
    }
}

done.wait()
let finish = DispatchSemaphore(value: 0)
writer.finishWriting { finish.signal() }
finish.wait()
FileHandle.standardError.write("wrote \(frameIndex) matte frames -> \(outURL.path)\n".data(using: .utf8)!)
