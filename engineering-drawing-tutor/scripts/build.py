"""Build an offline lesson from a problem-specific JavaScript model."""
import argparse
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("model", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--cad", action="store_true")
parser.add_argument('--force', action='store_true', help='Replace a previously generated HTML lesson')
args = parser.parse_args()
template = Path(__file__).resolve().parents[1] / "assets" / "template.html"
if args.cad: template = template.parents[1] / "templates" / "autocad-tutor.html"
page = template.read_text(encoding="utf-8-sig")
if not args.cad and page.count("// GEOMETRY") != 1:
    parser.error("Geometry marker missing or repeated")
if not args.cad:
    page = page.replace("// GEOMETRY", (template.parent / "geometry.js").read_text(encoding="utf8"))
model = args.model.read_text(encoding="utf-8-sig").rstrip()
if "</script" in model.lower() or page.count("// MODEL") != 1 or (not args.cad and "// GEOMETRY" in page):
    parser.error("Invalid model or template delimiter")
if args.output.suffix.lower() != ".html" or args.output.resolve() in (
        template.parents[1]/'assets'/'template.html',template.parents[1]/'templates'/'autocad-tutor.html',args.model.resolve()):
    parser.error("Choose a separate .html output file")
if args.output.exists() and not args.force:
    parser.error("Output already exists. Choose another file or use --force")
if args.output.is_symlink() or (args.output.exists() and args.output.stat().st_nlink>1):
    parser.error("Output must be an independent file")
args.output.write_text(page.replace("// MODEL", model), encoding="utf-8")

