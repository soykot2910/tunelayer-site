// Runs the app's own separation service on the demo's clips. Called by tools/run.sh.
//   clean <work folder> <clip>=<clean|split> ...
import AVFoundation
@testable import TuneLayer

let folder = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let service = VoiceIsolationSeparationService(analyzer: WaveformAnalyzer())
guard service.isAvailable else {
    print("✘ Voice isolation isn't visible here. Run this from Terminal, not from a sandbox.")
    exit(1)
}
for argument in CommandLine.arguments.dropFirst(2) {
    let parts = argument.split(separator: "=").map(String.init)
    let output = folder.appendingPathComponent(parts[0], isDirectory: true)
    let request = SeparationRequest(
        projectID: UUID(), sourceURL: folder.appendingPathComponent("\(parts[0])-before.wav"), outputFolder: output,
        stems: service.producedStems, purpose: parts[1] == "clean" ? .cleanVoice : nil
    )
    do {
        for try await event in service.separate(request) {
            if case .completed = event { print("✔ \(parts[0])") }
        }
    } catch {
        print("✘ \(parts[0]): \(error)")
        exit(1)
    }
}
