"""Build the Mission X project status PDF from its Markdown source."""

from pathlib import Path
import re

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    PageTemplate,
    PageBreak,
    Paragraph,
    Preformatted,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "mission-x-project-documentation.md"
OUTPUT = ROOT / "Mission-X-Project-Documentation.pdf"
GREEN = colors.HexColor("#173b32")
LIME = colors.HexColor("#82a94d")
PALE = colors.HexColor("#edf2e7")
MUTED = colors.HexColor("#64746c")


def inline_markup(text: str) -> str:
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    text = re.sub(r"`([^`]+)`", r'<font name="Courier">\1</font>', text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<i>\1</i>", text)
    return text


def page_chrome(canvas, doc):
    canvas.saveState()
    width, height = A4
    if doc.page == 1:
        canvas.setFillColor(GREEN)
        canvas.rect(0, height - 14 * mm, width, 14 * mm, fill=1, stroke=0)
        canvas.setFillColor(LIME)
        canvas.rect(0, 0, 8 * mm, height, fill=1, stroke=0)
    else:
        canvas.setStrokeColor(colors.HexColor("#dfe7dc"))
        canvas.line(22 * mm, height - 17 * mm, width - 18 * mm, height - 17 * mm)
        canvas.setFont("Helvetica-Bold", 8)
        canvas.setFillColor(GREEN)
        canvas.drawString(22 * mm, height - 13 * mm, "MISSION X  /  PROJECT DOCUMENTATION")
        canvas.setFont("Helvetica", 8)
        canvas.setFillColor(MUTED)
        canvas.drawRightString(width - 18 * mm, 12 * mm, f"19 December 2026  |  {doc.page}")
    canvas.restoreState()


def build():
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="CoverTitle", parent=styles["Title"], fontName="Helvetica-Bold",
        fontSize=31, leading=37, textColor=GREEN, alignment=TA_LEFT, spaceAfter=8 * mm,
    ))
    styles.add(ParagraphStyle(
        name="CoverSub", parent=styles["Normal"], fontName="Helvetica",
        fontSize=16, leading=23, textColor=MUTED, spaceAfter=8 * mm,
    ))
    styles.add(ParagraphStyle(
        name="H1x", parent=styles["Heading1"], fontName="Helvetica-Bold",
        fontSize=18, leading=22, textColor=GREEN, spaceBefore=11, spaceAfter=7,
        keepWithNext=True,
    ))
    styles.add(ParagraphStyle(
        name="H2x", parent=styles["Heading2"], fontName="Helvetica-Bold",
        fontSize=12.5, leading=16, textColor=LIME, spaceBefore=8, spaceAfter=5,
        keepWithNext=True,
    ))
    styles.add(ParagraphStyle(
        name="Bodyx", parent=styles["BodyText"], fontName="Helvetica",
        fontSize=9, leading=13.5, textColor=colors.HexColor("#253830"), spaceAfter=6,
    ))
    styles.add(ParagraphStyle(
        name="Bulletx", parent=styles["Bodyx"], leftIndent=13, firstLineIndent=-8,
        bulletIndent=0, spaceAfter=3,
    ))
    styles.add(ParagraphStyle(
        name="Tablex", parent=styles["Bodyx"], fontSize=7.5, leading=10,
        spaceAfter=0, wordWrap="CJK",
    ))
    styles.add(ParagraphStyle(
        name="TableHeadx", parent=styles["Tablex"], fontName="Helvetica-Bold",
        textColor=colors.white,
    ))
    styles.add(ParagraphStyle(
        name="CodeBlockx", parent=styles["Code"], fontName="Courier",
        fontSize=7.5, leading=10, backColor=PALE, borderPadding=7,
        leftIndent=7, rightIndent=7, spaceBefore=3, spaceAfter=8,
    ))
    styles.add(ParagraphStyle(
        name="Meta", parent=styles["Normal"], fontName="Helvetica",
        fontSize=10, leading=16, textColor=MUTED,
    ))

    doc = BaseDocTemplate(
        str(OUTPUT), pagesize=A4, rightMargin=18 * mm, leftMargin=22 * mm,
        topMargin=24 * mm, bottomMargin=20 * mm,
        title="Mission X - Project Documentation and Implementation Status",
        author="Mission X Project Documentation",
    )
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="main")
    doc.addPageTemplates(PageTemplate(id="pages", frames=frame, onPage=page_chrome))

    lines = SOURCE.read_text(encoding="utf-8").splitlines()
    story = []
    cover_done = False
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if not line or line == "---":
            i += 1
            continue
        if line.startswith("# ") and not cover_done:
            story.append(Spacer(1, 42 * mm))
            story.append(Paragraph(inline_markup(line[2:]), styles["CoverTitle"]))
            story.append(Paragraph("Project documentation and<br/>implementation status", styles["CoverSub"]))
            story.append(Table([
                ["PRODUCT", "TECHNOLOGY", "STATUS"],
                ["Student accommodation", "Next.js + Supabase", "Active development"],
            ], colWidths=[doc.width / 3] * 3,
                style=TableStyle([
                    ("BACKGROUND", (0, 0), (-1, 0), GREEN),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("BACKGROUND", (0, 1), (-1, 1), PALE),
                    ("TEXTCOLOR", (0, 1), (-1, 1), GREEN),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTNAME", (0, 1), (-1, 1), "Helvetica"),
                    ("FONTSIZE", (0, 0), (-1, -1), 8),
                    ("TOPPADDING", (0, 0), (-1, -1), 9),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
                    ("GRID", (0, 0), (-1, -1), .4, colors.white),
                ])))
            story.append(Spacer(1, 9 * mm))
            cover_done = True
            i += 1
            continue
        if line.startswith("## ") and not cover_done:
            i += 1
            continue
        if line.startswith("**Prepared:**"):
            story.append(Paragraph(inline_markup(line.replace("  ", "<br/>")), styles["Meta"]))
            i += 1
            while i < len(lines) and lines[i].strip().startswith("**"):
                story.append(Paragraph(inline_markup(lines[i].strip().replace("  ", "<br/>")), styles["Meta"]))
                i += 1
            story.append(Spacer(1, 10 * mm))
            story.append(Paragraph("A record of product scope, delivered work, architecture, security design, and remaining milestones.", styles["Bodyx"]))
            story.append(PageBreak())
            continue
        if line.startswith("## "):
            story.append(Paragraph(inline_markup(line[3:]), styles["H1x"]))
            i += 1
            continue
        if line.startswith("### "):
            story.append(Paragraph(inline_markup(line[4:]), styles["H2x"]))
            i += 1
            continue
        if line.startswith("```"):
            i += 1
            block = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                block.append(lines[i])
                i += 1
            story.append(Preformatted("\n".join(block), styles["CodeBlockx"]))
            i += 1
            continue
        if line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                raw = [cell.strip() for cell in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r"[:\- ]+", cell or " ") for cell in raw):
                    rows.append(raw)
                i += 1
            if rows:
                count = len(rows[0])
                widths = [doc.width / count] * count
                if count == 2:
                    widths = [doc.width * .31, doc.width * .69]
                elif count == 3:
                    widths = [doc.width * .25, doc.width * .25, doc.width * .50]
                data = []
                for row_index, row in enumerate(rows):
                    row += [""] * (count - len(row))
                    style = styles["TableHeadx"] if row_index == 0 else styles["Tablex"]
                    data.append([Paragraph(inline_markup(cell), style) for cell in row[:count]])
                table = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
                table.setStyle(TableStyle([
                    ("BACKGROUND", (0, 0), (-1, 0), GREEN),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, PALE]),
                    ("GRID", (0, 0), (-1, -1), .35, colors.HexColor("#d6e0d3")),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("LEFTPADDING", (0, 0), (-1, -1), 6),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                    ("TOPPADDING", (0, 0), (-1, -1), 5),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ]))
                story.extend([Spacer(1, 3), table, Spacer(1, 7)])
            continue
        if line.startswith("- "):
            story.append(Paragraph("&#8226;&nbsp; " + inline_markup(line[2:]), styles["Bulletx"]))
            i += 1
            continue
        if re.match(r"^\d+\. ", line):
            number, content = line.split(". ", 1)
            story.append(Paragraph(f"<b>{number}.</b>&nbsp; " + inline_markup(content), styles["Bulletx"]))
            i += 1
            continue
        if line.startswith("*") and line.endswith("*"):
            story.append(Paragraph(inline_markup(line), styles["Meta"]))
            i += 1
            continue
        story.append(Paragraph(inline_markup(line), styles["Bodyx"]))
        i += 1

    doc.build(story)
    print(f"Created {OUTPUT}")


if __name__ == "__main__":
    build()
