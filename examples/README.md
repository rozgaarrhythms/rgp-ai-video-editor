# Examples

Run from the repo root with the venv on.

```bash
# Motion Builder: a short film from one JSON. --placeholder reads the script with the macOS voice.
# On Linux or Windows, record it yourself and pass --vo my-voice.wav instead.
python3 tools/motion_builder/build.py "examples/motion-builder-demo" --placeholder

# Faceless Reel: needs ./setup.sh --voice
mkdir -p "Main Files- RR/901-faceless-demo" && cp tools/faceless/reel.example.json "Main Files- RR/901-faceless-demo/reel.json"
mkdir -p "Main Files- RR/901-faceless-demo/assets"      # the example shows one clip: use yours, or this test card
ffmpeg -y -f lavfi -i testsrc2=s=1280x720:r=30:d=8 "Main Files- RR/901-faceless-demo/assets/demo.mp4"
python3 tools/faceless/build.py "Main Files- RR/901-faceless-demo"
```
