"""Where setup.sh --voice puts the Kokoro model files."""
from pathlib import Path

KOKORO_DIR = Path(__file__).resolve().parents[1] / "models"
