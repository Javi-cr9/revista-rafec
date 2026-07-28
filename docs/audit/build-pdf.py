#!/usr/bin/env python3
"""Genera el PDF d'auditoria des del contingut estructurat (ReportLab)."""
from __future__ import annotations

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    Image,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).parent
SHOTS = ROOT / "screenshots"
OUT = ROOT / "informe-auditoria-revistarafec.pdf"

ACCENT = colors.HexColor("#8B2635")
INK = colors.HexColor("#14100D")
MUTED = colors.HexColor("#6B5D52")

ISSUES = [
    ("AUD-001", "CRÍTICA", "Seguretat", "HTTP sense redirecció HTTPS",
     "http://revistarafec.com/ respon 200 OK sense redirecció a HTTPS. El navegador mostra «No és segur». Evidència: captura 02-home-http-browser-bar.png. Recomanació: redirecció 301 + HSTS."),
    ("AUD-002", "CRÍTICA", "Seguretat", "Contingut mixt HTTP/HTTPS",
     "Mínim 8 recursos HTTP dins HTTPS: fonts Cardo/Roboto, wordmark PNG, enllaços /category/ al menú. Degrada seguretat i tipografia."),
    ("AUD-003", "ALTA", "Seguretat", "Absència de HSTS",
     "Capçalera Strict-Transport-Security no present a la portada HTTPS."),
    ("AUD-004", "ALTA", "Seguretat", "PHP 7.4.33 EOL exposat",
     "X-Powered-By revela PHP 7.4 (EOL 2022). Risc de vulnerabilitats sense pegats."),
    ("AUD-005", "ALTA", "Seguretat", "Fingerprinting CMS",
     "Meta generator: WordPress 7.0.2 (versió anòmala) i Elementor 3.34.2."),
    ("AUD-006", "MITJANA", "Seguretat", "wp-login.php públic",
     "Pantalla d'accés WordPress accessible. Vector brute force. Captura 05-wp-login.png."),
    ("AUD-007", "MITJANA", "Seguretat", "xmlrpc.php actiu",
     "Endpoint XML-RPC respon Allow: POST. Risc DDoS/brute force."),
    ("AUD-008", "MITJANA", "Seguretat", "REST API pública",
     "/wp-json/ accessible sense restricció per a metadades del lloc."),
    ("AUD-009", "MITJANA", "Seguretat", "Capçaleres inconsistents",
     "X-Frame-Options/CSP només a wp-login, no a pàgines públiques."),
    ("AUD-010", "CRÍTICA", "Fiabilitat", "wp-sitemap.xml error 500",
     "Mapa del lloc no disponible. Timeout/error servidor. Captura 06-sitemap-error.png."),
    ("AUD-011", "ALTA", "Fiabilitat", "sitemap.xml error 500",
     "Sitemap alternatiu també falla."),
    ("AUD-012", "ALTA", "Fiabilitat", "robots.txt inconsistent",
     "Apunta a wp-sitemap.xml que retorna 500."),
    ("AUD-013", "ALTA", "Legal", "Avís legal / privacitat 404",
     "/avis-legal/ i /privacitat/ no existeixen. Captura 04-avis-legal-404.png."),
    ("AUD-014", "MITJANA", "Legal", "Galetes / consentiment",
     "No s'ha detectat /galetes/ ni banner de cookies."),
    ("AUD-015", "CRÍTICA", "Estructura", "URLs article/autor",
     "Patró /slug-autor/nom-autor/ inadequat per revista. Captura 03-articulo-url-estructura.png."),
    ("AUD-016", "ALTA", "Estructura", "Categories HTTP",
     "Seccions com /category/... en HTTP al menú."),
    ("AUD-017", "MITJANA", "Estructura", "Slugs inconsistents",
     "/contacte-amb-nosaltres/ vs convencions curtes."),
    ("AUD-018", "MITJANA", "Contingut", "Articles ocults",
     "Portada mostra 4 articles; el número 1 en té 9."),
    ("AUD-019", "MITJANA", "Estructura", "Índex d'autors feble",
     "Arquitectura d'autor no optimitzada per SEO acadèmic."),
    ("AUD-020", "BAIXA", "Estructura", "Shortlinks duplicats",
     "Link headers amb ?p=ID dupliquen URLs canòniques."),
    ("AUD-021", "ALTA", "Estètica", "Logo WhatsApp",
     "Foto WhatsApp com a logo i favicon (2048px JPEG)."),
    ("AUD-022", "ALTA", "Estètica", "Wordmark genèric HTTP",
     "Diseno-sin-titulo-2 servit per HTTP; marca inconsistent."),
    ("AUD-023", "MITJANA", "Estètica", "Portades WhatsApp",
     "Imatges de portada sense tractament editorial uniforme."),
    ("AUD-024", "MITJANA", "UX", "Tema genèric",
     "Twenty Twenty-Five + Elementor sense design system."),
    ("AUD-025", "MITJANA", "UX", "Sense hero editorial",
     "Portada és un llistat de posts sense missatge institucional."),
    ("AUD-026", "BAIXA", "Estètica", "Copyright 2025",
     "Peu desactualitzat (contingut 2026)."),
    ("AUD-027", "BAIXA", "Accessibilitat", "Alt en majúscules",
     "Atribut alt repeteix títols en majúscules."),
    ("AUD-028", "ALTA", "Rendiment", "Imatges sense optimitzar",
     "JPEGs massius; impacte LCP i dades mòbils."),
    ("AUD-029", "MITJANA", "SEO", "HTML invàlid",
     "fetchpriority duplicat a imatges."),
    ("AUD-030", "MITJANA", "Rendiment", "CSS inline excessiu",
     "wp-block-library injecta CSS voluminós."),
    ("AUD-031", "BAIXA", "SEO", "Schema.org incomplet",
     "Falta JSON-LD ScholarlyArticle/Periodical robust."),
    ("AUD-032", "BAIXA", "Manteniment", "Cache inconsistent",
     "Cache headers no optimitzats per visitants anònims."),
]

SEV_COLOR = {
    "CRÍTICA": colors.HexColor("#B00020"),
    "ALTA": colors.HexColor("#C45A00"),
    "MITJANA": colors.HexColor("#B8860B"),
    "BAIXA": colors.HexColor("#566573"),
}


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
    styles.add(ParagraphStyle(name="Body", parent=styles["Normal"], fontSize=10, leading=14, alignment=TA_JUSTIFY, textColor=INK))
    styles.add(ParagraphStyle(name="IssueTitle", parent=styles["Heading2"], fontSize=11, textColor=ACCENT, spaceBefore=10, spaceAfter=4))
    styles.add(ParagraphStyle(name="H1", parent=styles["Heading1"], fontSize=16, textColor=INK, spaceBefore=16, spaceAfter=8))

    story: list = []

    # Portada
    story.append(Spacer(1, 2 * cm))
    story.append(Paragraph("INFORME CONFIDENCIAL DE AUDITORIA", ParagraphStyle(name="c", alignment=TA_CENTER, fontSize=11, textColor=ACCENT)))
    story.append(Spacer(1, 0.4 * cm))
    story.append(Paragraph("Revista Ràfec", styles["TitleMain"]))
    story.append(Paragraph("Anàlisi tècnica integral del lloc en producció", styles["Subtitle"]))
    story.append(Spacer(1, 0.3 * cm))
    story.append(Paragraph('<link href="https://revistarafec.com/">https://revistarafec.com/</link>', ParagraphStyle(name="u", alignment=TA_CENTER, fontSize=11, textColor=ACCENT)))
    story.append(Spacer(1, 1 * cm))
    meta = Table([
        ["Data", "28 de juliol de 2026"],
        ["Incidències", "32 (AUD-001 — AUD-032)"],
        ["Crítiques", "4"],
        ["Elaborat per", "FlakData"],
        ["Font LaTeX", "informe-auditoria-revistarafec.tex"],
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

    # Resum
    story.append(Paragraph("1. Resum executiu", styles["H1"]))
    story.append(Paragraph(
        "El lloc <b>revistarafec.com</b> (WordPress + Elementor) presenta deficiències crítiques de seguretat "
        "(HTTP sense forçar HTTPS, contingut mixt), fiabilitat (sitemaps amb error 500), estructura editorial "
        "(URLs article/autor), compliment legal (pàgines 404) i estètica (actius WhatsApp com a marca). "
        "Aquest informe documenta <b>32 incidències</b> amb evidències i captures.",
        styles["Body"],
    ))
    story.append(Spacer(1, 0.3 * cm))
    summary = Table([
        ["Gravetat", "Quantitat"],
        ["Crítica", "4"],
        ["Alta", "9"],
        ["Mitjana", "12"],
        ["Baixa", "7"],
    ], colWidths=[6 * cm, 3 * cm])
    summary.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.grey),
        ("ALIGN", (1, 1), (1, -1), "CENTER"),
    ]))
    story.append(summary)
    story.append(PageBreak())

    # Captures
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

    # Incidències
    story.append(Paragraph("3. Catàleg d'incidències", styles["H1"]))
    for code, sev, area, title, body in ISSUES:
        sev_c = SEV_COLOR.get(sev, INK)
        story.append(Paragraph(
            f'<b>{code}</b> — {title} <font color="{sev_c.hexval()}">[{sev}]</font> <i>({area})</i>',
            styles["IssueTitle"],
        ))
        story.append(Paragraph(body, styles["Body"]))

    story.append(PageBreak())
    story.append(Paragraph("4. Conclusió", styles["H1"]))
    story.append(Paragraph(
        "Es recomana migrar a la nova web estàtica React/Vite del repositori "
        "<b>github.com/Javi-cr9/revista-rafec</b>, que resol HTTPS, SEO, legal, imatges optimitzades, "
        "URLs semàntiques i identitat editorial premium.",
        styles["Body"],
    ))

    doc.build(story)
    print(f"PDF generat: {OUT}")


if __name__ == "__main__":
    build_pdf()
