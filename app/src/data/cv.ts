export const profile = {
  name: 'Bhavik Tanna',
  title: 'Principal Engineer',
  location: 'Hinckley, England, United Kingdom',
  email: 'tanna_bhavik@hotmail.co.uk',
  linkedin: 'https://www.linkedin.com/in/bhavik-tanna-81a07b151',
  github: 'https://github.com/BhavikTanna',
  summary:
    "I'm a Principal Engineer with 19+ years building and leading software, from secure defence systems to high-scale, AWS-native retail platforms. Today I lead technical strategy and architecture for Dunelm's Supply Chain engineering group, running three teams and driving initiatives across carrier management, fulfilment, and AI-assisted engineering. I stay hands-on, and I care as much about growing the engineers around me as I do about the systems we ship.",
}

export const topSkills = ['Technical Strategy', 'Full Stack Developer', 'Technology Leader']

export const skillGroups: { label: string; items: string[] }[] = [
  {
    label: 'Leadership & Architecture',
    items: ['Enterprise Architecture', 'Technical Strategy', 'Team & Line Management', 'Mentoring', 'Carrier Management'],
  },
  {
    label: 'Cloud & Infrastructure',
    items: ['AWS Lambda', 'AWS Step Functions', 'DynamoDB', 'PostgreSQL', 'MongoDB', 'Docker', 'Elasticsearch', 'S3', 'CloudFront', 'EC2', 'Cognito'],
  },
  {
    label: 'Languages & Frameworks',
    items: ['TypeScript', 'JavaScript', 'React', 'Vue.js', 'Ember.js', 'Java', 'Spring Boot', 'Go', 'C++', 'Ada83'],
  },
  {
    label: 'Tools & Practice',
    items: ['Git', 'JIRA', 'Confluence', 'CI/CD', 'Backstage.io', 'Auth0', 'Cursor (AI-assisted engineering)'],
  },
]

export type ExperienceEntry = {
  company: string
  role: string
  dates: string
  location: string
  bullets: string[]
  defaultOpen?: boolean
}

export const experience: ExperienceEntry[] = [
  {
    company: 'Dunelm',
    role: 'Principal Engineer',
    dates: 'November 2022 - Present (3 years 10 months)',
    location: 'Leicester',
    bullets: [
      'Provide strategic technical leadership across the Supply Chain area, partnering with the Principal Product Manager and Principal Delivery Lead to align engineering strategy, product outcomes and delivery across multiple teams and chapters.',
      'Lead three engineering teams, including line management of Tech Leads, with a focus on simplifying and evolving the supply chain technology landscape supporting integrations across 200+ suppliers and warehouses.',
      'Provide technical leadership for the delivery of new fulfilment propositions, including direct-to-customer Click & Collect, translating business requirements into scalable and sustainable technical solutions.',
      'Act as technical lead for the procurement and implementation of a new carrier management platform, helping simplify the architecture while increasing flexibility and capability across carrier delivery services.',
      "Partner with another Principal Engineer to lead Dunelm's first adoption of AI-assisted engineering through Cursor. Established governance and administration processes, monitored adoption and usage against outcomes, and helped shape how AI can accelerate engineering delivery while maintaining appropriate quality and risk controls.",
      'Introduced Backstage.io to Dunelm to improve service ownership and engineering visibility. Led the drive to establish more accessible and consistent service documentation and API specifications across engineering-built services.',
      'Influence technical strategy beyond individual teams, collaborating across engineering teams and chapters to drive architectural consistency, improve engineering practices and enable delivery of meaningful business outcomes.',
    ],
  },
  {
    company: 'Dunelm',
    role: 'Tech Lead',
    dates: 'October 2021 - November 2022 (1 year 2 months)',
    location: 'Leicester',
    bullets: [
      'Led the engineering team through new ways of working, enabling the delivery of multiple outcomes in parallel while maintaining technical quality, alignment and visibility across the team.',
      'Developed and mentored senior engineers by introducing informal Outcome Lead roles, providing opportunities to gain technical leadership and Tech Lead experience while retaining overall technical oversight and acting as a safety net where required.',
      "Increased the team's focus on technical architecture and engineering quality, ensuring solutions were designed with scalability, performance, maintainability and testability in mind from the outset.",
      'Identified and introduced AWS managed services to improve engineering productivity while reducing operational risk. Led the team\'s first adoption of AWS Step Functions, enabling routine processes to be implemented using a lower-code approach and reducing the complexity and risk associated with bespoke solutions.',
      'Worked across CRM, PPC and SEO capabilities to improve customer experiences while identifying opportunities to automate manual processes and reduce operational effort across Dunelm teams.',
      'Introduced governance, guardrails and engineering processes around Google Tag Manager, enabling broader adoption of the platform across engineering teams while maintaining appropriate levels of control and consistency.',
      'Acted as a technical mentor and point of reference for engineers, helping raise technical standards, develop future technical leaders and ensure delivery remained aligned with wider engineering strategy.',
    ],
  },
  {
    company: 'Dunelm',
    role: 'Senior Software Engineer',
    dates: 'May 2019 - October 2021 (2 years 6 months)',
    location: 'Leicester, Leicestershire, United Kingdom',
    bullets: [
      'Joined a new engineering team responsible for building a service to power the delivery proposition across Dunelm.com, working closely with the Tech Lead, Product Owner, Business Analyst and Delivery Lead to shape requirements, refine the roadmap and forecast delivery.',
      'Helped establish a continuous delivery approach, using CI/CD and frequent iterative releases to enable early delivery of business value, gather feedback quickly and reduce the risk associated with larger releases.',
      'Designed and implemented a scalable, serverless architecture on AWS, using TypeScript and AWS Lambda, with PostgreSQL for configuration data and DynamoDB to support high-performance access patterns.',
      'Built the platform with performance and scalability as key considerations, providing the delivery promise experience across critical customer journeys including the Product Detail Page (PDP), Basket and Checkout.',
      'Developed a React-based administration interface for managing and configuring delivery promises, using Auth0 to implement role-based access control and ensure appropriate levels of security and access.',
      'Contributed across the full software development lifecycle, from architectural design and technical refinement through to implementation, deployment and ongoing optimisation of a customer-facing platform.',
    ],
  },
  {
    company: 'Infotec UK Ltd',
    role: 'Senior Software Engineer',
    dates: 'March 2018 - May 2019 (1 year 3 months)',
    location: 'Ashby-De-La-Zouch',
    defaultOpen: false,
    bullets: [
      'Took over a 3rd party developed JavaScript Vue.js frontend application with a mixed JavaScript and C# backend.',
      'Worked on an AWS deployed application using Lambda, EC2, DynamoDB, S3, CloudFront, IoT and Cognito.',
      'Worked on cloud configuration in VPN.',
      'Moved the department to source control in Git and from a manual work record to JIRA.',
    ],
  },
  {
    company: 'UTC Aerospace Systems',
    role: 'Senior Software Engineer',
    dates: 'October 2011 - February 2018 (6 years 5 months)',
    location: 'Great Malvern',
    defaultOpen: false,
    bullets: [
      'Design, development and test of multiple Java applications in both Spring Boot and Spring MVC frameworks.',
      'Design, development and test on a Go R&D project.',
      'Design, development and test of multiple JavaScript frontend projects using the Ember framework and CSS with a Go backend, including creation and maintenance of a distributed Elasticsearch cluster used for geospatial searching.',
      'SQL database administration (Postgres & MySQL) and NoSQL database (MongoDB).',
      'Creation and maintenance of Docker images for a distributed, cross-platform microservice architecture.',
      'Hands-on administrative experience across the full Atlassian product suite, including JIRA, Confluence, Bamboo, Stash and Crucible/Fisheye.',
      'Git source control. Developing on Linux (Ubuntu) and Windows.',
    ],
  },
  {
    company: 'Thales',
    role: 'Software Engineer',
    dates: 'December 2006 - August 2011 (4 years 9 months)',
    location: 'Greater Leicester Area',
    defaultOpen: false,
    bullets: [
      'Designing and developing C++ secure on-premises applications, both frontend and backend, using the STL.',
      'Developed embedded Ada83 applications.',
    ],
  },
]

export type EducationEntry = {
  school: string
  qualification: string
  dates: string
}

export const education: EducationEntry[] = [
  {
    school: 'University of Leeds',
    qualification: "Bachelor's degree, Computing and Management Studies",
    dates: '2003 - 2006',
  },
]

export type ProjectEntry = {
  name: string
  tagline: string
  date: string
  summary: string
  /** Rendered as tags, matching the Skills & Technologies styling. */
  tech: string[]
  /** Same-origin paths open in this tab; absolute URLs open in a new one. */
  url: string
}

export const projects: ProjectEntry[] = [
  {
    name: 'Unrushed',
    tagline: 'AI conversation practice for people who stutter',
    date: 'December 2026',
    summary:
      'Practise difficult conversations, such as booking a GP appointment, by talking them through with a patient AI voice partner. Your turn ends only when you say it does: nothing listens for silence, so pauses and blocks never cut you off. Afterwards you get a short debrief on what you got across, never on fluency.',
    tech: ['TypeScript', 'React', 'Vite', 'Amazon Bedrock', 'Amazon Polly', 'AWS Lambda', 'DynamoDB', 'AWS CDK', 'CloudFront'],
    url: 'https://unrushed.bhaviktanna.dev',
  },
  {
    name: 'Brickwords',
    tagline: 'Word puzzle game',
    date: 'August 2026',
    summary:
      'Tetromino-shaped bricks each carry a letter per cell and slot into a grid so that every row spells a word. What the words have in common is never stated — you get a cryptic clue instead. Puzzles are generated by carving a finished grid into connected polyominoes from a seed, so each one is reproducible from its id alone.',
    tech: ['TypeScript', 'React', 'Tailwind', 'Vite', 'AWS CDK', 'S3', 'CloudFront'],
    url: '/brickwords/',
  },
]

export type WritingEntry = {
  title: string
  publication: string
  date: string
  summary: string
  url: string
}

export const writing: WritingEntry[] = [
  {
    title: 'Backstage @ Dunelm',
    publication: 'Dunelm Engineering',
    date: 'May 2024',
    summary:
      "How Dunelm implemented Spotify's open-source Backstage.io as a developer portal to help teams manage hybrid work complexity and discover services across a 215+ microservice architecture.",
    url: 'https://engineering.dunelm.com/backstage-dunelm-03ebe2cd35b9',
  },
]
