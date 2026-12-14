"""Build an offline lesson from a problem-specific JavaScript model."""
import argparse
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("model", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
template = Path(__file__).resolve().parents[1] / "assets" / "template.html"
page = template.read_text(encoding="utf-8-sig")
model = args.model.read_text(encoding="utf-8-sig").rstrip()
if "</script" in model.lower() or page.count("// MODEL") != 1:
    parser.error("Invalid model or template delimiter")
if args.output.suffix.lower() != ".html" or args.output.resolve() == template:
    parser.error("Choose a separate .html output file")
args.output.write_text(page.replace("// MODEL", model), encoding="utf-8")
