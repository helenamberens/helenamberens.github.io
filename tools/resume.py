# /// script
# requires-python = ">=3.11"
# dependencies = ["pypdf>=5"]
# ///
"""Build the one-page public résumé with uv run tools/resume.py."""
from pathlib import Path
from shutil import copyfile, which
from subprocess import run
from tempfile import TemporaryDirectory

from pypdf import PdfReader

SOURCE = Path(__file__).resolve().with_suffix(".tex")
OUTPUT = SOURCE.parents[1] / "output/pdf/Helena-Berens-Resume.pdf"

if not which("tectonic"):
    raise SystemExit("Install Tectonic to build the résumé (on macOS: brew install tectonic).")

with TemporaryDirectory() as build:
    run(["tectonic", "-Z", "deterministic-mode", "--outdir", build, SOURCE], check=True)
    pdf = Path(build) / SOURCE.with_suffix(".pdf").name
    if len(PdfReader(pdf).pages) != 1:
        raise SystemExit("Résumé exceeds one page. The existing PDF is unchanged.")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    copyfile(pdf, OUTPUT)
    print(f"Wrote {OUTPUT}")
