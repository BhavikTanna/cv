# Generates public/bhavik-tanna-cv.pdf. Requires: pip install reportlab
#
# The content here is a hand-kept copy of src/data/cv.ts: update both when the
# CV changes. The PDF is deliberately shorter than the site (bullets tightened,
# pre-2019 roles condensed to a line, mirroring their collapsed state online).
#
# The design follows the site: drafting-paper palette with hi-vis yellow as the
# single accent, Archivo for headings and Source Serif for reading text, and a
# small to-scale career bar. Static font files and their licences are in
# scripts/fonts/ (SIL Open Font License, which permits embedding).
import os
from datetime import date

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as canvas_mod
from reportlab.platypus import Flowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
FONT_DIR = os.path.join(SCRIPT_DIR, "fonts")
OUT_PATH = os.path.join(SCRIPT_DIR, "..", "public", "bhavik-tanna-cv.pdf")

# --- Design tokens, matching src/index.css -----------------------------------

INK = HexColor("#1e2422")
GRAPHITE = HexColor("#59615d")
RULE = HexColor("#d3d8d0")
HIVIS = HexColor("#f5c400")

FONTS = {
    "Name": "ArchivoExtraCondensed-ExtraBold.ttf",
    "Heading": "ArchivoSemiCondensed-SemiBold.ttf",
    "Sans": "Archivo-Regular.ttf",
    "SansMedium": "Archivo-Medium.ttf",
    "SansSemiBold": "Archivo-SemiBold.ttf",
    "Serif": "SourceSerif4SmText-Regular.ttf",
}
for font_name, file_name in FONTS.items():
    pdfmetrics.registerFont(TTFont(font_name, os.path.join(FONT_DIR, file_name)))

MARGIN = 17 * mm
FRAME_PADDING = 6  # reportlab's default Frame padding, in pt
PAGE_W, PAGE_H = A4
CONTENT_W = PAGE_W - 2 * MARGIN
# Section titles sit in a left column, as on the site at desktop width.
LABEL_W = 30 * mm
BODY_W = CONTENT_W - LABEL_W


def style(name, **kw):
    base = dict(fontName="Sans", fontSize=9, leading=12.5, textColor=INK)
    base.update(kw)
    return ParagraphStyle(name, **base)


S = {
    "name": style("name", fontName="Name", fontSize=36, leading=34, spaceAfter=4),
    "title": style("title", fontName="Heading", fontSize=14, leading=17),
    "meta": style("meta", textColor=GRAPHITE),
    "contact": style("contact", alignment=2, leading=13),
    "summary": style("summary", fontName="Serif", fontSize=10, leading=14),
    "section": style("section", fontName="Heading", fontSize=12.5, leading=15),
    "role": style("role", fontName="Heading", fontSize=11, leading=13.5),
    "dates": style("dates", fontSize=8.5, leading=11, textColor=GRAPHITE, alignment=2),
    "company": style("company", fontName="SansMedium", fontSize=9, leading=12, spaceAfter=3),
    "body": style("body", fontName="Serif", fontSize=9, leading=11.8),
    "bullet": style("bullet", fontName="Serif", fontSize=9, leading=11.8, leftIndent=10, bulletIndent=1, bulletFontName="Sans", bulletColor=GRAPHITE),
    "tech": style("tech", fontSize=8.5, leading=11.5, textColor=GRAPHITE, spaceBefore=3),
    "skillLabel": style("skillLabel", fontName="SansSemiBold", fontSize=8.8, leading=11.8),
}

# --- Content: a hand-kept copy of src/data/cv.ts ------------------------------

SITE_URL = "https://bhaviktanna.dev"

profile = {
    "name": "Bhavik Tanna",
    "title": "Principal Engineer",
    "location": "Hinckley, England, United Kingdom",
    "email": "tanna_bhavik@hotmail.co.uk",
    "linkedin_url": "https://www.linkedin.com/in/bhavik-tanna-81a07b151",
    "github_url": "https://github.com/BhavikTanna",
    "summary": (
        "I'm a Principal Engineer with 19+ years building and leading software, from secure defence systems to "
        "high-scale, AWS-native retail platforms. Today I lead technical strategy and architecture for Dunelm's "
        "Supply Chain engineering group, running three teams and driving initiatives across carrier management, "
        "fulfilment, and AI-assisted engineering. I stay hands-on, and I care as much about growing the engineers "
        "around me as I do about the systems we ship."
    ),
}

top_skills = ["Technical Strategy", "Full Stack Developer", "Technology Leader"]

skill_groups = [
    ("Leadership & Architecture", "Enterprise Architecture, Technical Strategy, Team & Line Management, Mentoring, Carrier Management"),
    ("Cloud & Infrastructure", "AWS Lambda, AWS Step Functions, DynamoDB, PostgreSQL, MongoDB, Docker, Elasticsearch, S3, CloudFront, EC2, Cognito"),
    ("Languages & Frameworks", "TypeScript, JavaScript, React, Vue.js, Ember.js, Java, Spring Boot, Go, C++, Ada83"),
    ("Tools & Practice", "Git, JIRA, Confluence, CI/CD, Backstage.io, Auth0, Cursor (AI-assisted engineering)"),
]

# Newest first, as on the site. `start`/`end` are (year, month) and drive the
# career bar; end None means the role is ongoing. Roles with `summary` instead
# of `bullets` are the condensed pre-2019 ones.
experience = [
    {
        "role": "Principal Engineer",
        "company": "Dunelm",
        "location": "Leicester",
        "dates": "Nov 2022 to present",
        "start": (2022, 11),
        "end": None,
        "bullets": [
            "Provide strategic technical leadership across the Supply Chain area, partnering with the Principal Product Manager and Principal Delivery Lead to align engineering strategy, product outcomes and delivery across multiple teams and chapters.",
            "Lead three engineering teams, including line management of Tech Leads, with a focus on simplifying and evolving the supply chain technology landscape supporting integrations across 200+ suppliers and warehouses.",
            "Provide technical leadership for the delivery of new fulfilment propositions, including direct-to-customer Click & Collect, translating business requirements into scalable and sustainable technical solutions.",
            "Act as technical lead for the procurement and implementation of a new carrier management platform, helping simplify the architecture while increasing flexibility and capability across carrier delivery services.",
            "Partner with another Principal Engineer to lead Dunelm's first adoption of AI-assisted engineering through Cursor, establishing governance, monitoring adoption, and shaping how AI accelerates delivery while maintaining quality and risk controls.",
            "Introduced Backstage.io to Dunelm to improve service ownership and engineering visibility, driving more accessible and consistent service documentation and API specifications.",
            "Influence technical strategy beyond individual teams, collaborating across engineering teams and chapters to drive architectural consistency and improve engineering practices.",
        ],
    },
    {
        "role": "Tech Lead",
        "company": "Dunelm",
        "location": "Leicester",
        "dates": "Oct 2021 to Nov 2022",
        "start": (2021, 10),
        "end": (2022, 11),
        "bullets": [
            "Led the engineering team through new ways of working, enabling delivery of multiple outcomes in parallel while maintaining technical quality, alignment and visibility.",
            "Developed and mentored senior engineers by introducing informal Outcome Lead roles, providing technical leadership opportunities while retaining overall technical oversight.",
            "Increased the team's focus on technical architecture and engineering quality, ensuring solutions were designed with scalability, performance, maintainability and testability in mind.",
            "Identified and introduced AWS managed services to improve productivity and reduce operational risk, leading the team's first adoption of AWS Step Functions.",
            "Worked across CRM, PPC and SEO capabilities to improve customer experiences and automate manual processes.",
            "Introduced governance and engineering processes around Google Tag Manager, enabling broader adoption while maintaining control and consistency.",
        ],
    },
    {
        "role": "Senior Software Engineer",
        "company": "Dunelm",
        "location": "Leicester, Leicestershire, United Kingdom",
        "dates": "May 2019 to Oct 2021",
        "start": (2019, 5),
        "end": (2021, 10),
        "bullets": [
            "Joined a new engineering team building a service to power the delivery proposition across Dunelm.com, shaping requirements, roadmap and delivery forecasts.",
            "Helped establish a continuous delivery approach using CI/CD and frequent iterative releases to reduce risk and gather feedback quickly.",
            "Designed and implemented a scalable, serverless architecture on AWS using TypeScript and AWS Lambda, with PostgreSQL and DynamoDB.",
            "Built the platform for performance and scalability, powering critical customer journeys including the Product Detail Page, Basket and Checkout.",
            "Developed a React-based administration interface for delivery promises, using Auth0 for role-based access control.",
        ],
    },
    {
        "role": "Senior Software Engineer",
        "company": "Infotec UK Ltd",
        "location": "Ashby-De-La-Zouch",
        "dates": "Mar 2018 to May 2019",
        "start": (2018, 3),
        "end": (2019, 5),
        "summary": "Took over a third-party Vue.js and C# application; worked on an AWS deployment using Lambda, EC2, DynamoDB, S3, CloudFront, IoT and Cognito; moved the department to Git and JIRA.",
    },
    {
        "role": "Senior Software Engineer",
        "company": "UTC Aerospace Systems",
        "location": "Great Malvern",
        "dates": "Oct 2011 to Feb 2018",
        "start": (2011, 10),
        "end": (2018, 2),
        "summary": "Built Java (Spring Boot and MVC) and Go with Ember.js applications, including a distributed Elasticsearch cluster for geospatial search; administered SQL and NoSQL databases and Docker-based microservices.",
    },
    {
        "role": "Software Engineer",
        "company": "Thales",
        "location": "Greater Leicester Area",
        "dates": "Dec 2006 to Aug 2011",
        "start": (2006, 12),
        "end": (2011, 8),
        "summary": "Designed and developed secure on-premises C++ applications, frontend and backend, and embedded Ada83 applications.",
    },
]

projects = [
    {
        "name": "Unrushed",
        "tagline": "AI conversation practice for people who stutter",
        "date": "December 2026",
        "summary": (
            "Talk through difficult conversations with a patient AI voice partner. Your turn ends only when you say "
            "it does, so pauses and blocks never cut you off, and the debrief is never about fluency."
        ),
        "tech": "TypeScript, React, Amazon Bedrock, Amazon Polly, AWS Lambda, DynamoDB, AWS CDK",
        "url": "https://unrushed.bhaviktanna.dev",
    },
    {
        "name": "Brickwords",
        "tagline": "Word puzzle game",
        "date": "August 2026",
        "summary": (
            "Tetromino-shaped bricks each carry a letter per cell and slot into a grid so that every row spells a "
            "word. What the words have in common is never stated; you get a cryptic clue instead. Puzzles are "
            "generated by carving a finished grid into connected polyominoes from a seed, so each one is "
            "reproducible from its id alone."
        ),
        "tech": "TypeScript, React, Tailwind, Vite, AWS CDK, S3, CloudFront",
        "url": f"{SITE_URL}/brickwords/",
    },
]

writing = [
    {
        "title": "Backstage @ Dunelm",
        "publication": "Dunelm Engineering",
        "date": "May 2024",
        "summary": (
            "How Dunelm implemented Spotify's open-source Backstage.io as a developer portal to help teams manage "
            "hybrid work complexity and discover services across a 215+ microservice architecture."
        ),
        "url": "https://engineering.dunelm.com/backstage-dunelm-03ebe2cd35b9",
    },
]

education = [
    {"school": "University of Leeds", "qualification": "Bachelor's degree, Computing and Management Studies", "dates": "2003 to 2006"},
]


# --- Building blocks -----------------------------------------------------------


def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def link(url, text=None, color="#1e2422"):
    return f'<link href="{url}" color="{color}"><u>{esc(text or url)}</u></link>'


def frac_year(ym):
    year, month = ym
    return year + (month - 1) / 12


class CareerBar(Flowable):
    """Every role to scale on one line, oldest left, as on the site. The current role is hi-vis."""

    def __init__(self, width, jobs):
        super().__init__()
        self.width = width
        self.height = 15 * mm
        self.jobs = list(reversed(jobs))
        today = date.today()
        self.now = today.year + today.month / 12

    def draw(self):
        c = self.canv
        spans = [(j, frac_year(j["start"]), self.now if j["end"] is None else frac_year(j["end"])) for j in self.jobs]
        origin = int(min(s for _, s, _ in spans))
        finish = max(e for _, _, e in spans)
        x = lambda year: (year - origin) / (finish - origin) * self.width

        bar_y, bar_h = 5.2 * mm, 4.2 * mm
        for job, start, end in spans:
            c.setFillColor(HIVIS if job["end"] is None else INK)
            c.roundRect(x(start), bar_y, max(x(end) - x(start) - 1.2, 1), bar_h, 0.8, stroke=0, fill=1)

        # One label per run of roles at the same employer, above the bar.
        c.setFillColor(GRAPHITE)
        c.setFont("SansMedium", 7)
        groups = []
        for job, start, end in spans:
            if groups and groups[-1][0] == job["company"]:
                groups[-1][2] = end
            else:
                groups.append([job["company"], start, end])
        for company, start, end in groups:
            label = {"UTC Aerospace Systems": "UTC Aerospace", "Infotec UK Ltd": "Infotec"}.get(company, company)
            # A short stint (Infotec) is too narrow to label without colliding
            # with its neighbour, as on the site at phone width.
            if pdfmetrics.stringWidth(label, "SansMedium", 7) + 2 <= x(end) - x(start):
                c.drawString(x(start), bar_y + bar_h + 1.6 * mm, label)

        # Year ticks below.
        c.setFont("Sans", 6.5)
        c.setStrokeColor(RULE)
        c.setLineWidth(0.5)
        years = [origin] + list(range((origin // 5 + 1) * 5, int(finish) + 1, 5))
        for year in years:
            c.line(x(year), bar_y - 0.6 * mm, x(year), 0)
            c.drawString(x(year) + 1.2, 0.3 * mm, str(year))


def entry_header(title, subtitle, dates):
    """Title and dates on one line, subtitle beneath: the same shape as the site's entries."""
    head = Table(
        [[Paragraph(esc(title), S["role"]), Paragraph(esc(dates), S["dates"])]],
        colWidths=[BODY_W - 40 * mm, 40 * mm],
        style=TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "BOTTOM"),
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ("TOPPADDING", (0, 0), (-1, -1), 0),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
        ]),
    )
    sub = Paragraph(subtitle, S["company"])
    head.is_heading = sub.is_heading = True  # see section(): kept with the next line
    return [head, sub]


ENTRY_GAP = 6  # pt between entries in a section
LINE_GAP = 1  # pt between bullets in an entry


def section(title, entries):
    """A section is a two-column table: title on the left, content on the right.

    Every flowable gets its own row, because a table row cannot break across
    pages: one row per entry would push a whole job onto the next page and
    leave a hole behind it.
    """
    rows, pads = [], []
    for entry in entries:
        items = list(entry) if isinstance(entry, (list, tuple)) else [entry]
        # A heading must not be stranded at the foot of a page, so an entry's
        # heading (from entry_header) shares one row with its first line of text.
        heading = 0
        while heading < len(items) and getattr(items[heading], "is_heading", False):
            heading += 1
        if heading:
            items = [items[: heading + 1]] + items[heading + 1 :]
        for i, item in enumerate(items):
            rows.append(["", item])
            last = i == len(items) - 1
            pads.append(ENTRY_GAP if last else LINE_GAP)
    rows[0][0] = Paragraph(esc(title), S["section"])

    commands = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, 0), 9),
        ("LINEABOVE", (0, 0), (-1, 0), 0.5, RULE),
    ]
    commands += [("BOTTOMPADDING", (0, r), (-1, r), pad) for r, pad in enumerate(pads)]
    return Table(rows, colWidths=[LABEL_W, BODY_W], style=TableStyle(commands))


def footer(cnv: canvas_mod.Canvas, doc):
    cnv.saveState()
    cnv.setFont("Sans", 7.5)
    cnv.setFillColor(GRAPHITE)
    cnv.drawString(MARGIN, 10 * mm, f"{profile['name']}, {profile['title']}")
    cnv.drawRightString(PAGE_W - MARGIN, 10 * mm, f"Page {doc.page}")
    cnv.restoreState()


# --- The document ----------------------------------------------------------------


def build():
    doc = SimpleDocTemplate(
        OUT_PATH,
        pagesize=A4,
        # The page frame pads its content by 6pt on each side. Starting the
        # frame 6pt further out puts content exactly at MARGIN, so tables that
        # are CONTENT_W wide line up with plain paragraphs like the name.
        leftMargin=MARGIN - FRAME_PADDING,
        rightMargin=MARGIN - FRAME_PADDING,
        topMargin=13 * mm,
        bottomMargin=16 * mm,
        title=f"{profile['name']}, CV",
        author=profile["name"],
        subject=profile["title"],
    )

    story = [Paragraph(profile["name"], S["name"])]

    identity = [
        Paragraph(profile["title"], S["title"]),
        Paragraph(esc(profile["location"]), S["meta"]),
        Paragraph(esc(", ".join(top_skills)), S["meta"]),
    ]
    contact = Paragraph(
        "<br/>".join([
            link(f"mailto:{profile['email']}", profile["email"]),
            link(profile["linkedin_url"], "LinkedIn") + "&nbsp;&nbsp;&nbsp;" + link(profile["github_url"], "GitHub"),
            link(SITE_URL, "bhaviktanna.dev"),
        ]),
        S["contact"],
    )
    story.append(Table(
        [[identity, contact]],
        colWidths=[CONTENT_W * 0.6, CONTENT_W * 0.4],
        style=TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "BOTTOM"),
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ("TOPPADDING", (0, 0), (-1, -1), 0),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
        ]),
    ))

    story.append(section("", [Paragraph(esc(profile["summary"]), S["summary"])]))

    jobs = []
    for job in experience:
        parts = entry_header(job["role"], esc(f"{job['company']}, {job['location']}"), job["dates"])
        if "bullets" in job:
            parts += [Paragraph(esc(b), S["bullet"], bulletText="•") for b in job["bullets"]]
        else:
            parts.append(Paragraph(esc(job["summary"]), S["body"]))
        jobs.append(parts)
    story.append(section("Experience", [[CareerBar(BODY_W, experience)]] + jobs))

    story.append(section("Projects", [
        (
            entry_header(p["name"], esc(p["tagline"]), p["date"])
            + [
                Paragraph(esc(p["summary"]), S["body"]),
                Paragraph(esc(p["tech"]) + "&nbsp;&nbsp;&nbsp;" + link(p["url"], p["url"].replace("https://", "").rstrip("/"), "#59615d"), S["tech"]),
            ]
        )
        for p in projects
    ]))

    skills = Table(
        [[Paragraph(esc(label), S["skillLabel"]), Paragraph(esc(items), S["body"])] for label, items in skill_groups],
        colWidths=[44 * mm, BODY_W - 44 * mm],
        style=TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 0),
            ("TOPPADDING", (0, 0), (-1, -1), 0),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]),
    )
    story.append(section("Skills", [skills]))

    story.append(section("Writing", [
        (
            entry_header(w["title"], esc(w["publication"]), w["date"])
            + [Paragraph(esc(w["summary"]) + "&nbsp;&nbsp;" + link(w["url"], "Read the article", "#59615d"), S["body"])]
        )
        for w in writing
    ]))

    story.append(section("Education", [
        entry_header(e["school"], esc(e["qualification"]), e["dates"]) for e in education
    ]))

    doc.build(story, onFirstPage=footer, onLaterPages=footer)


if __name__ == "__main__":
    build()
    print(f"wrote {os.path.relpath(OUT_PATH)}")
