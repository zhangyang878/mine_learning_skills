"""Build an offline lesson from a problem-specific JavaScript model."""
import argparse
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("model", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--cad", action="store_true")
args = parser.parse_args()
template = Path(__file__).resolve().parents[1] / "assets" / "template.html"
if args.cad: template = template.parents[1] / "templates" / "autocad-tutor.html"
page = template.read_text(encoding="utf-8-sig")
if not args.cad:
    page = page.replace("// GEOMETRY", (template.parent / "geometry.js").read_text(encoding="utf8"))
model = args.model.read_text(encoding="utf-8-sig").rstrip()
if "</script" in model.lower() or page.count("// MODEL") != 1:
    parser.error("Invalid model or template delimiter")
if args.output.suffix.lower() != ".html" or args.output.resolve() in (template, args.model.resolve()):
    parser.error("Choose a separate .html output file")
args.output.write_text(page.replace("// MODEL", model), encoding="utf-8")

