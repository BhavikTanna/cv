# Generates public/bhavik-tanna-cv.pdf. Requires: pip install reportlab
# The content here is a hand-kept copy of src/data/cv.ts — update both when the CV changes.
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, HRFlowable, KeepTogether
)
from reportlab.pdfgen import canvas as canvas_mod
import os

INDIGO = "#4338ca"
GRAY_900 = "#111827"
GRAY_600 = "#4b5563"
GRAY_400 = "#9ca3af"

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_PATH = os.path.join(SCRIPT_DIR, "..", "public", "bhavik-tanna-cv.pdf")

styles = {
    "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=22, leading=24, textColor=GRAY_900, spaceAfter=2),
    "title": ParagraphStyle("title", fontName="Helvetica", fontSize=13, leading=16, textColor=INDIGO, spaceAfter=6),
    "contact": ParagraphStyle("contact", fontName="Helvetica", fontSize=9.5, leading=13, textColor=GRAY_600, spaceAfter=10),
    "section": ParagraphStyle("section", fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=GRAY_400,
                               spaceBefore=12, spaceAfter=6, tracking=1),
    "role": ParagraphStyle("role", fontName="Helvetica-Bold", fontSize=11, leading=13, textColor=GRAY_900),
    "roleDates": ParagraphStyle("roleDates", fontName="Helvetica", fontSize=9, leading=13, textColor=GRAY_400, alignment=2),
    "company": ParagraphStyle("company", fontName="Helvetica", fontSize=9.5, leading=13, textColor=GRAY_600, spaceAfter=4),
    "bullet": ParagraphStyle("bullet", fontName="Helvetica", fontSize=9.3, leading=12.6, textColor="#1f2937",
                              leftIndent=12, bulletIndent=0, spaceAfter=3),
    "summary": ParagraphStyle("summary", fontName="Helvetica", fontSize=9.3, leading=12.6, textColor="#1f2937", spaceAfter=2),
    "bio": ParagraphStyle("bio", fontName="Helvetica", fontSize=9.8, leading=14, textColor="#1f2937", spaceBefore=8, spaceAfter=4),
    "skillLabel": ParagraphStyle("skillLabel", fontName="Helvetica-Bold", fontSize=9.3, leading=13, textColor=GRAY_900),
    "skillItems": ParagraphStyle("skillItems", fontName="Helvetica", fontSize=9.3, leading=13, textColor=GRAY_600, spaceAfter=5),
    "eduSchool": ParagraphStyle("eduSchool", fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=GRAY_900),
    "eduQual": ParagraphStyle("eduQual", fontName="Helvetica", fontSize=9.3, leading=13, textColor=GRAY_600),
}

profile = {
    "name": "Bhavik Tanna",
    "title": "Principal Engineer",
    "location": "Hinckley, England, United Kingdom",
    "email": "tanna_bhavik@hotmail.co.uk",
    "linkedin": "linkedin.com/in/bhavik-tanna-81a07b151",
    "linkedin_url": "https://www.linkedin.com/in/bhavik-tanna-81a07b151",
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

# Full detail for current roles; condensed one-line summaries for pre-2019 roles
# (mirrors the collapsed-by-default treatment on the website).
experience_full = [
    {
        "role": "Principal Engineer",
        "company": "Dunelm",
        "dates": "Nov 2022 - Present (3 yrs 10 mos)",
        "location": "Leicester",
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
        "dates": "Oct 2021 - Nov 2022 (1 yr 2 mos)",
        "location": "Leicester",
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
        "dates": "May 2019 - Oct 2021 (2 yrs 6 mos)",
        "location": "Leicester, Leicestershire, UK",
        "bullets": [
            "Joined a new engineering team building a service to power the delivery proposition across Dunelm.com, shaping requirements, roadmap and delivery forecasts.",
            "Helped establish a continuous delivery approach using CI/CD and frequent iterative releases to reduce risk and gather feedback quickly.",
            "Designed and implemented a scalable, serverless architecture on AWS using TypeScript and AWS Lambda, with PostgreSQL and DynamoDB.",
            "Built the platform for performance and scalability, powering critical customer journeys including the Product Detail Page, Basket and Checkout.",
            "Developed a React-based administration interface for delivery promises, using Auth0 for role-based access control.",
        ],
    },
]

experience_condensed = [
    {
        "role": "Senior Software Engineer",
        "company": "Infotec UK Ltd",
        "dates": "Mar 2018 - May 2019 (1 yr 3 mos)",
        "location": "Ashby-De-La-Zouch",
        "summary": "Took over a 3rd-party Vue.js/C# application; worked on an AWS deployment using Lambda, EC2, DynamoDB, S3, CloudFront, IoT and Cognito; moved the department to Git and JIRA.",
    },
    {
        "role": "Senior Software Engineer",
        "company": "UTC Aerospace Systems",
        "dates": "Oct 2011 - Feb 2018 (6 yrs 5 mos)",
        "location": "Great Malvern",
        "summary": "Built Java (Spring Boot/MVC) and Go/Ember.js applications, including a distributed Elasticsearch cluster for geospatial search; administered SQL/NoSQL databases and Docker-based microservices.",
    },
    {
        "role": "Software Engineer",
        "company": "Thales",
        "dates": "Dec 2006 - Aug 2011 (4 yrs 9 mos)",
        "location": "Greater Leicester Area",
        "summary": "Designed and developed secure on-premises C++ applications (frontend and backend) and embedded Ada83 applications.",
    },
]

education = [
    {"school": "University of Leeds", "qualification": "Bachelor's degree, Computing and Management Studies", "dates": "2003 - 2006"},
]


def add_page_number(cnv: canvas_mod.Canvas, doc):
    cnv.saveState()
    cnv.setFont("Helvetica", 8)
    cnv.setFillColor(GRAY_400)
    cnv.drawRightString(A4[0] - 18 * mm, 12 * mm, f"Page {doc.page}")
    cnv.restoreState()


def build():
    doc = SimpleDocTemplate(
        OUT_PATH,
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title=f"{profile['name']} - CV",
        author=profile["name"],
    )

    story = []

    story.append(Paragraph(profile["name"], styles["name"]))
    story.append(Paragraph(profile["title"], styles["title"]))
    contact_line = (
        f'{profile["location"]} &nbsp;&middot;&nbsp; {profile["email"]} '
        f'&nbsp;&middot;&nbsp; <link href="{profile["linkedin_url"]}">{profile["linkedin"]}</link>'
    )
    story.append(Paragraph(contact_line, styles["contact"]))
    story.append(Paragraph(" &nbsp;&bull;&nbsp; ".join(top_skills), styles["summary"]))
    story.append(Paragraph(profile["summary"], styles["bio"]))
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=0.75, color=GRAY_400 + "80" if False else "#e5e7eb"))

    story.append(Paragraph("EXPERIENCE", styles["section"]))

    for job in experience_full:
        header_table_data = f'<b>{job["role"]}</b>'
        story.append(Paragraph(header_table_data, styles["role"]))
        story.append(Paragraph(f'{job["company"]} &middot; {job["location"]} &nbsp;&nbsp; {job["dates"]}', styles["company"]))
        for b in job["bullets"]:
            story.append(Paragraph(b, styles["bullet"], bulletText="•"))
        story.append(Spacer(1, 8))

    for job in experience_condensed:
        block = [
            Paragraph(f'<b>{job["role"]}</b>', styles["role"]),
            Paragraph(f'{job["company"]} &middot; {job["location"]} &nbsp;&nbsp; {job["dates"]}', styles["company"]),
            Paragraph(job["summary"], styles["summary"]),
            Spacer(1, 8),
        ]
        story.append(KeepTogether(block))

    story.append(Paragraph("SKILLS &amp; TECHNOLOGIES", styles["section"]))
    for label, items in skill_groups:
        story.append(Paragraph(label, styles["skillLabel"]))
        story.append(Paragraph(items, styles["skillItems"]))

    story.append(Paragraph("EDUCATION", styles["section"]))
    for entry in education:
        story.append(Paragraph(f'<b>{entry["school"]}</b> &nbsp;&nbsp; {entry["dates"]}', styles["eduSchool"]))
        story.append(Paragraph(entry["qualification"], styles["eduQual"]))

    doc.build(story, onFirstPage=add_page_number, onLaterPages=add_page_number)


if __name__ == "__main__":
    build()
    print("done")
