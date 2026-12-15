# /// script
# requires-python = ">=3.11"
# dependencies = ["reportlab>=4.4", "fonttools[woff]>=4.56", "pillow>=11"]
# ///
"""Run with uv run tools/resume.py. Uses the same fonts and flower as the site."""
from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as PDFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
OUTPUT = ROOT / "output/pdf/Helena-Berens-Resume.pdf"
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

for name, family, weight in [
    ("Body", "dm-sans", 400),
    ("Bold", "dm-sans", 650),
    ("Display", "nunito", 650),
]:
    font = TTFont(ASSETS / f"fonts/{family}-latin-wght-normal.woff2")
    font = instantiateVariableFont(font, {"wght": weight})
    font.flavor = None
    font["name"].setName("Resume-" + name, 6, 3, 1, 1033)
    buf = BytesIO()
    font.save(buf)
    buf.seek(0)
    pdfmetrics.registerFont(PDFont(name, buf))

page = Canvas(str(OUTPUT), pagesize=(612, 792), invariant=True)
page.setTitle("Helena M. Berens | Résumé")
page.setAuthor("Helena M. Berens")
ink, violet, gray = "#2D2440", "#654397", "#4B475E"
left, right = 43, 569
y = 733


def text(x, value, face="Body", size=10.5, color=gray, url=None):
    page.setFont(face, size)
    page.setFillColor(HexColor(color))
    page.drawString(x, y, value)
    end = x + pdfmetrics.stringWidth(value, face, size)
    assert end <= right + 1, value
    if url:
        page.linkURL(url, (x, y - 3, end, y + size), relative=0)
    return end


def section(name):
    global y
    y -= 12
    end = text(left, name.upper(), "Bold", 10, violet)
    page.setStrokeColor(HexColor("#DAD3E5"))
    page.setLineWidth(0.65)
    page.line(end + 12, y + 3, right, y + 3)
    y -= 21


def item(name, period, body="", url=None):
    global y
    end = text(left, name, "Bold", 11.1, ink, url)
    x = right - pdfmetrics.stringWidth(period, "Bold", 9.4)
    assert x > end + 8
    text(x, period, "Bold", 9.4, violet)
    y -= 16
    for line in simpleSplit(body, "Body", 10.5, right - left):
        text(left, line)
        y -= 15.1
    y -= 6


text(left, "Helena M. Berens", "Display", 29, ink)
page.drawImage(ImageReader(Image.open(ASSETS / "img/forget-me-not.webp")), 528, 711, 41, 40, mask="auto")
y -= 21
x = text(left, "Charlotte, NC")
x = text(x + 18, "linkedin.com/in/helena-berens-7b4050259", "Bold", 10, violet,
         "https://www.linkedin.com/in/helena-berens-7b4050259/")
text(x + 18, "github.com/hberens", "Bold", 10, violet, "https://github.com/hberens")
y -= 13
section("Experience")
item("Quantitative Data Analyst  /  Bank of America", "2026 - Present",
     "Built a tracker that attributes changes in projected revenue, balance sheet items and net interest income (NII) to macroeconomic variables under baseline and stress scenarios. Develop R applications for stress testing and analyze equity swap model outputs to assess risk and support model validation.")
item("Quantitative Analyst Intern  /  Bank of America", "Summer 2025",
     "Built a forecasting model in R to project commercial real estate loan growth and portfolio balances for the team validating balance sheet models.")
item("Undergraduate Research Assistant  /  Data Security and Privacy Lab", "2024 - 2026",
     "Studied lattice-based cryptography with Dr. Taeho Jung at Notre Dame. Coauthored two papers on analyzing encrypted data, including a method for matching faces without disclosing biometric data.")
item("Teaching Assistant and ACES Tutor  /  University of Notre Dame", "2024 - 2026",
     "Held office hours and graded proofs, exams and assignments for four computing courses. Tutored students across all six sophomore computer science courses.")
section("Selected publications")
item("Select-Then-Compute", "NDSS 2026",
     "Encrypted Label Selection and Analytics over Distributed Datasets using FHE. Our team received the Best Poster Presentation Award at NDSS 2026.",
     "https://eprint.iacr.org/2025/2023")
item("HyDia", "PoPETs 2025",
     "FHE-based Facial Matching with Hybrid Approximations and Diagonalization.",
     "https://petsymposium.org/popets/2025/popets-2025-0146.pdf")
section("Education and leadership")
item("Georgia Tech  /  Online Master of Science in Analytics (OMSA)", "In progress")
item("University of Notre Dame  /  B.S. in Computer Science", "May 2026",
     "Magna cum laude, minor in Ancient Greek. Inducted into Tau Beta Pi and selected for the Transformational Leaders Program.")
item("Women in Computer Science and Pasquerilla East Hall", "2025 - 2026",
     "Organized peer mentoring and professional development as a Women in Computer Science board member. Served as a resident assistant in Pasquerilla East Hall.")
section("Projects and skills")
item("Cryptography visualizer", "Python, Flask",
     "Built a web app that illustrates how AES, 3DES, RSA and Vigenère work as users encrypt and decrypt text and files.", "https://github.com/hberens/encryption_algorithms")
item("Additional tools and languages", " ",
     "C, C++, R, OpenFHE, Kubernetes, Linux, JavaScript, React, Java and MATLAB. Conversational Spanish and written Ancient Greek.")
assert y >= 12, y
page.save()
print(f"Final baseline at {y + 19:.0f} pt")
