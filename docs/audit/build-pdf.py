#!/usr/bin/env python3
"""Genera el PDF d'auditoria i el fragment LaTeX del catàleg des de issues_catalog."""
from __future__ import annotations

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from issues_catalog import ISSUES, TOP3_CRITICAL, TOTAL_ACTIONS

ROOT = Path(__file__).parent
SHOTS = ROOT / "screenshots"
OUT = ROOT / "informe-auditoria-revistarafec.pdf"
TEX_ISSUES = ROOT / "issues-body.tex"

ACCENT = colors.HexColor("#8B2635")
INK = colors.HexColor("#14100D")
MUTED = colors.HexColor("#6B5D52")

SEV_COLOR = {
    "CRÍTICA": colors.HexColor("#B00020"),
    "ALTA": colors.HexColor("#C45A00"),
    "MITJANA": colors.HexColor("#B8860B"),
    "BAIXA": colors.HexColor("#566573"),
}

SEV_TEX = {
    "CRÍTICA": "SevCrit",
    "ALTA": "SevHigh",
    "MITJANA": "SevMed",
    "BAIXA": "SevLow",
}


def _escape_tex(text: str) -> str:
    import re

    def url_sub(m: re.Match[str]) -> str:
        return f"\\url{{{m.group(0)}}}"

    text = re.sub(r"https?://[^\s,)]+", url_sub, text)
    for a, b in [
        ("\\", "\\textbackslash{}"),
        ("&", "\\&"),
        ("%", "\\%"),
        ("#", "\\#"),
        ("_", "\\_"),
    ]:
        # skip already processed \url{...}
        parts = text.split("\\url{")
        for i in range(len(parts)):
            if i == 0:
                parts[i] = parts[i].replace(a, b)
            else:
                close = parts[i].find("}")
                if close != -1:
                    parts[i] = parts[i][: close + 1] + parts[i][close + 1 :].replace(a, b)
        text = "\\url{".join(parts)
    return text


def _chapter_for_code(code: str) -> str | None:
    n = int(code.split("-")[1])
    if n <= 9:
        return "\\chapter{Seguretat i confiança (HTTPS / SSL)}"
    if n <= 14:
        return "\\chapter{Fiabilitat, disponibilitat i errors}"
    if n <= 20:
        return "\\chapter{Arquitectura d'informació i estructura de URLs}"
    if n <= 27:
        return "\\chapter{Estètica, identitat de marca i experiència d'usuari}"
    if n <= 32:
        return "\\chapter{Rendiment, SEO tècnic i qualitat de codi}"
    return None


def generate_issues_tex() -> None:
    """Genera issues-body.tex per \\input al document principal."""
    lines: list[str] = [
        "% Generat automàticament per build-pdf.py — no editar a mà",
        f"% Total accions correctores documentades: {TOTAL_ACTIONS}",
        "",
    ]
    last_chapter: str | None = None

    for code, sev, area, title, desc, actions in ISSUES:
        chapter = _chapter_for_code(code)
        if chapter and chapter != last_chapter:
            lines.append(chapter)
            if code == "AUD-021":
                lines.append(
                    "\\screenshot{screenshots/01-home-https.png}"
                    "{Portada actual: llistat de posts WordPress sense hero editorial ni jerarquia visual clara.}"
                )
            last_chapter = chapter

        sev_tex = SEV_TEX[sev]
        body_parts = [
            f"\\textbf{{Descripció detallada.}} {_escape_tex(desc.strip())}",
            "",
            f"\\textbf{{Impacte.}} Aquesta incidència contribueix al degradament global del lloc en l'àmbit \\textit{{{area.lower()}}}. "
            f"Requereix intervenció explícita del equip tècnic o del proveïdor d'allotjament.",
            "",
            f"\\textbf{{Accions correctores necessàries}} ({len(actions)} tasques):",
            "\\begin{enumerate}[leftmargin=*, nosep]",
        ]
        for act in actions:
            body_parts.append(f"  \\item {_escape_tex(act)}")
        body_parts.append("\\end{enumerate}")

        body = "\n".join(body_parts)
        lines.append(f"\\issue{{{code}}}{{{sev_tex}}}{{{sev}}}{{{area}}}{{")
        lines.append(body)
        lines.append("}")
        lines.append("")

    TEX_ISSUES.write_text("\n".join(lines), encoding="utf-8")
    print(f"LaTeX incidències: {TEX_ISSUES} ({TOTAL_ACTIONS} accions)")


def _format_issue_body(desc: str, actions: list[str], area: str) -> str:
    parts = [desc.strip(), "", f"<b>Impacte:</b> Incidència en l'àmbit <i>{area}</i> que requereix intervenció tècnica.", ""]
    parts.append(f"<b>Accions correctores necessàries ({len(actions)}):</b>")
    parts.append("<br/>".join(f"• {a}" for a in actions))
    return "<br/>".join(parts)


def build_pdf() -> None:
    doc = SimpleDocTemplate(
        str(OUT),
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
        title="Auditoria revistarafec.com",
        author="FlakData",
    )
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name="TitleMain", parent=styles["Title"], fontSize=22, textColor=INK, spaceAfter=12))
    styles.add(ParagraphStyle(name="Subtitle", parent=styles["Normal"], fontSize=12, textColor=MUTED, alignment=TA_CENTER))
    styles.add(ParagraphStyle(name="Body", parent=styles["Normal"], fontSize=9.5, leading=13, alignment=TA_JUSTIFY, textColor=INK))
    styles.add(ParagraphStyle(name="IssueTitle", parent=styles["Heading2"], fontSize=10.5, textColor=ACCENT, spaceBefore=12, spaceAfter=4))
    styles.add(ParagraphStyle(name="H1", parent=styles["Heading1"], fontSize=16, textColor=INK, spaceBefore=16, spaceAfter=8))
    styles.add(ParagraphStyle(name="Meta", parent=styles["Normal"], fontSize=9, textColor=MUTED))
    styles.add(ParagraphStyle(name="AlertHead", parent=styles["Normal"], fontSize=10, leading=13, textColor=colors.HexColor("#B00020"), spaceAfter=2))
    styles.add(ParagraphStyle(name="AlertBody", parent=styles["Normal"], fontSize=8.5, leading=12, textColor=INK, spaceAfter=8))

    story: list = []

    story.append(Spacer(1, 1.2 * cm))
    story.append(Paragraph("INFORME CONFIDENCIAL DE AUDITORIA", ParagraphStyle(name="c", alignment=TA_CENTER, fontSize=11, textColor=ACCENT)))
    story.append(Spacer(1, 0.3 * cm))
    story.append(Paragraph("Revista Ràfec", styles["TitleMain"]))
    story.append(Paragraph("Anàlisi tècnica integral del lloc en producció", styles["Subtitle"]))
    story.append(Spacer(1, 0.25 * cm))
    story.append(Paragraph('<link href="https://revistarafec.com/">https://revistarafec.com/</link>', ParagraphStyle(name="u", alignment=TA_CENTER, fontSize=11, textColor=ACCENT)))
    story.append(Spacer(1, 0.55 * cm))

    alert_rows: list = [
        [Paragraph("<b>Tres incidències crítiques detectades</b>", ParagraphStyle(name="ah", fontSize=10, textColor=ACCENT))],
    ]
    for code, headline, reality in TOP3_CRITICAL:
        alert_rows.append([
            Paragraph(
                f'<b><font color="#B00020">{code}</font></b> — {headline}<br/>{reality}',
                styles["AlertBody"],
            )
        ])
    alert_box = Table(alert_rows, colWidths=[15 * cm])
    alert_box.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#FDF5F5")),
        ("BOX", (0, 0), (-1, -1), 1.2, colors.HexColor("#B00020")),
        ("LINEBEFORE", (0, 1), (0, -1), 3, colors.HexColor("#B00020")),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(alert_box)
    story.append(Spacer(1, 0.45 * cm))

    meta = Table([
        ["Data", "28 de juliol de 2026"],
        ["Incidències", f"32 (AUD-001 — AUD-032)"],
        ["Accions correctores", f"{TOTAL_ACTIONS} tasques documentades"],
        ["Crítiques", "4"],
        ["Elaborat per", "FlakData"],
    ], colWidths=[4 * cm, 11 * cm])
    meta.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TEXTCOLOR", (0, 0), (0, -1), MUTED),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(meta)
    story.append(PageBreak())

    story.append(Paragraph("1. Resum executiu", styles["H1"]))
    story.append(Paragraph(
        f"El lloc <b>revistarafec.com</b> (WordPress + Elementor) presenta deficiències crítiques de seguretat "
        f"(HTTP sense forçar HTTPS, contingut mixt), fiabilitat (sitemaps amb error 500), estructura editorial "
        f"(URLs article/autor), compliment legal (pàgines 404) i estètica (actius WhatsApp com a marca). "
        f"Aquest informe documenta <b>32 incidències</b> amb descripció detallada i <b>{TOTAL_ACTIONS} accions correctores</b> "
        f"concretes que cal executar per posar el lloc en condicions mínimes acceptables.",
        styles["Body"],
    ))
    story.append(Spacer(1, 0.3 * cm))
    summary = Table([
        ["Gravetat", "Quantitat"],
        ["Crítica", "4"],
        ["Alta", "9"],
        ["Mitjana", "12"],
        ["Baixa", "7"],
        ["Accions correctores totals", str(TOTAL_ACTIONS)],
    ], colWidths=[6 * cm, 3 * cm])
    summary.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.grey),
        ("ALIGN", (1, 1), (1, -1), "CENTER"),
        ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#F5F0EB")),
    ]))
    story.append(summary)
    story.append(PageBreak())

    story.append(Paragraph("2. Evidències gràfiques", styles["H1"]))
    for shot, caption in [
        ("01-home-https.png", "Fig. 1 — Portada HTTPS"),
        ("02-home-http-browser-bar.png", "Fig. 2 — Accés HTTP (avís «No és segur»)"),
        ("03-articulo-url-estructura.png", "Fig. 3 — URL article/autor"),
        ("04-avis-legal-404.png", "Fig. 4 — Avís legal inexistent (404)"),
        ("05-wp-login.png", "Fig. 5 — Accés wp-login.php"),
        ("06-sitemap-error.png", "Fig. 6 — Error mapa del lloc"),
        ("07-movil-home.png", "Fig. 7 — Vista mòbil"),
    ]:
        p = SHOTS / shot
        if p.exists():
            story.append(Paragraph(caption, styles["Body"]))
            story.append(Image(str(p), width=16 * cm, height=9 * cm))
            story.append(Spacer(1, 0.4 * cm))
    story.append(PageBreak())

    story.append(Paragraph("3. Catàleg d'incidències (descripció i accions correctores)", styles["H1"]))
    story.append(Paragraph(
        f"Cada incidència inclou descripció detallada, impacte i llista numerada d'accions a executar. "
        f"Total: <b>{TOTAL_ACTIONS} tasques correctores</b> repartides en 32 punts d'auditoria.",
        styles["Meta"],
    ))
    story.append(Spacer(1, 0.2 * cm))

    for code, sev, area, title, desc, actions in ISSUES:
        sev_c = SEV_COLOR.get(sev, INK)
        story.append(Paragraph(
            f'<b>{code}</b> — {title} <font color="{sev_c.hexval()}">[{sev}]</font> <i>({area})</i>',
            styles["IssueTitle"],
        ))
        story.append(Paragraph(_format_issue_body(desc, actions, area), styles["Body"]))

    story.append(PageBreak())
    story.append(Paragraph("4. Conclusió", styles["H1"]))
    story.append(Paragraph(
        f"L'estat actual del web exigeix com a mínim <b>{TOTAL_ACTIONS} intervencions tècniques, legals i editorials</b> "
        f"abans de considerar-lo apte per a una revista acadèmica. Es recomana migrar a la nova web estàtica React/Vite "
        f"del repositori <b>github.com/Javi-cr9/revista-rafec</b>, que resol HTTPS, SEO, legal, imatges optimitzades, "
        f"URLs semàntiques i identitat editorial premium de forma integrada.",
        styles["Body"],
    ))

    doc.build(story)
    print(f"PDF generat: {OUT}")


if __name__ == "__main__":
    generate_issues_tex()
    build_pdf()
