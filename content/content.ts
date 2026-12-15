// ─── EDIT THIS FILE to update all copy on the site ──────────────────────────
// Never add em dashes. Keep level scripts to 2-3 sentences max.

export const meta = {
  title: "Franz Cadiente — AI Engineer | Full-Stack Developer | Founder",
  description:
    "I build AI automation that runs in production. Portfolio of Franz Cadiente — AI engineer and founder of Cadiente Digital.",
  url: "https://franzcadiente.com", // TODO: update with real domain
  ogImage: "/og-image.png",         // TODO: supply real OG image
};

export const hero = {
  name: "Franz Cadiente",
  tagline: "I build AI tools that work in the real world.",
  pressStart: "PRESS START",
};

// ─── Journey levels ──────────────────────────────────────────────────────────
export const levels = [
  {
    id: 1,
    slug: "takeoff",
    title: "LEVEL 1: TAKEOFF",
    subtitle: "Leaving the Philippines",
    script:
      "Growing up in the Philippines, my childhood revolved around PlayStation, video games, and the worlds I could explore through a screen.\n\nAt 19, I moved to Canada alone to study game programming and software development.\n\nI was giving the kid who loved video games a chance to build something of his own.",
    outfit: "backpack",
    scene: "airport",
    accentColor: "#00e5ff",
  },
  {
    id: 2,
    slug: "campus",
    title: "LEVEL 2: THE FOUNDATION",
    subtitle: "Game Programming Degree",
    script:
      "Studying game programming and software development taught me to think in systems, break complex problems into smaller pieces, and turn ideas into working solutions.\n\nThrough my co-op experience, I got to apply those skills in real-world environments and see how software development translates into practical results.\n\nI didn't know it yet, but those lessons would follow me far beyond the classroom.",
    outfit: "hoodie",
    scene: "campus",
    accentColor: "#ffe600",
  },
  {
    id: 3,
    slug: "detour",
    title: "LEVEL 3: THE DETOUR",
    subtitle: "Dental Assistant",
    script:
      "Upon graduating, my focus shifted from building a career in tech to finding my footing in Canada.\n\nNavigating the path to permanent residency meant making practical decisions, and dentistry became an unexpected part of my journey.\n\nWorking in dental clinics taught me to perform under pressure, earn people's trust, and understand the challenges behind day-to-day operations.\n\nWhat started as a detour became an opportunity to see firsthand where technology could make a real difference.",
    outfit: "scrubs",
    scene: "dental-chair",
    accentColor: "#ff2d78",
  },
  {
    id: 4,
    slug: "side-quest",
    title: "LEVEL 4: SIDE QUEST",
    subtitle: "Treatment Coordinator",
    script:
      "Moving into treatment coordination and administration gave me a closer look at the challenges dental clinics face every day.\n\nBut I never let go of the developer in me.\n\nI knew I had skills I could put to use beyond my day-to-day role, so I started finding ways to help the clinics I worked for grow and operate more efficiently.\n\nFrom SEO and digital marketing to AI-powered automation, I began applying my technical background to real problems, connecting the world of software with the realities of running a dental practice.",
    outfit: "office",
    scene: "clinic-desk",
    accentColor: "#39ff14",
  },
  {
    id: 5,
    slug: "ai-engineer",
    title: "LEVEL 5: AI ENGINEER",
    subtitle: "AI Engineer | Full-Stack Dev",
    script:
      "That is when I built DentalAI, bringing my software development background back into healthcare to solve real clinical problems.\n\nIt books appointments, drafts recall messages, and answers patient questions, taking on the repetitive work I used to do by hand.\n\nToday, I continue to build new projects, explore emerging technologies, and turn ideas into working products.",
    outfit: "terminal",
    scene: "terminal",
    accentColor: "#00e5ff",
  },
  {
    id: 6,
    slug: "final-boss",
    title: "LEVEL 6: FINAL BOSS",
    subtitle: "AI Engineer & Founder",
    script:
      "What started as helping the clinics I worked for turned into something bigger.\n\nThrough SEO, I helped dental clinics reach the top of Google Search and strengthen their online presence.\n\nThat work grew into Cadiente Digital, my own business helping other companies grow through digital marketing, web development, and AI automation.\n\nThe kid who grew up fascinated by computers never stopped building. He just found new problems worth solving.",
    outfit: "suit",
    scene: "studio",
    accentColor: "#ff2d78",
    isFinalBoss: true,
  },

  // ─── Optional slot (disabled by default) ────────────────────────────────
  // {
  //   id: 7,
  //   slug: "gov-it",
  //   title: "LEVEL 7: PUBLIC SECTOR",
  //   subtitle: "Government IT / Software Development",
  //   script: "TODO: add script here.",
  //   outfit: "TODO",
  //   scene: "TODO",
  //   accentColor: "#ffe600",
  //   disabled: true,
  // },
];

// ─── Projects ─────────────────────────────────────────────────────────────────
export const projects = [
  {
    id: "dental-ai",
    title: "DentalAI",
    label: "AI PROJECT",
    tagline: "AI scheduling and recall agent built by someone who has actually worked in a dental office — RAG-powered, 14 tools, 85-test suite, 40-case eval harness, 43% token reduction.",
    problem:
      "Dental offices waste hours every week on manual scheduling, recall follow-ups, and patient outreach.",
    built:
      "A full-stack tool with drag-and-drop scheduling, an AI recall queue that drafts personalised patient messages, and a Groq-powered agent with 14 tools that can book appointments and answer clinical questions in plain English.\n\nBuilt a RAG layer (Supabase pgvector + Cohere embeddings, 36 chunks across 11 synthetic docs) achieving 100% retrieval accuracy on 6 knowledge-base test cases. Reduced token overhead by 43% using a context-pruning strategy. Backed by an 85-test pytest suite (82 running in CI) and a 40-case eval harness that scores tool choice, argument correctness, and response quality. PHI-redacted structured logging throughout.",
    stack: ["Python", "FastAPI", "React", "Groq", "Supabase", "Cohere", "Alembic", "pytest", "GitHub Actions", "Docker"],
    result: "Built on the NexHealth API schema, meaning it could connect to a real clinic with minimal changes.",
    preview: "/previews/dental-ai.png",
    links: {
      live: "https://dental-ai-phi.vercel.app/",
      github: "https://github.com/franzcad1/DentalAI",
      caseStudy: null,
    },
  },
  {
    id: "crypto-current",
    title: "CryptoCurrent",
    label: "CRYPTO APP",
    tagline: "Cryptocurrency index app that pulls live CoinGecko data so users can browse, compare, and track their favourite coins.",
    problem:
      "Crypto data is scattered across dozens of sources with no clean way to compare coins or track a personal watchlist in one place.",
    built:
      "A React + Redux app that hits the CoinGecko REST API for real-time prices and market data. Users can browse thousands of coins, view 7-day sparkline charts powered by Charts.js, and save favourites for quick tracking.",
    stack: ["React", "Redux", "Charts.js", "CoinGecko API"],
    result: "",
    preview: "/previews/crypto-current.png",
    links: {
      live: "https://cryptocurrent.vercel.app/",
      github: "https://github.com/franzcad1/cryptocurrent",
      caseStudy: null,
    },
  },
  {
    id: "cadiente-digital",
    title: "Cadiente Digital",
    label: "AGENCY",
    tagline: "GTA-based digital agency helping local businesses grow through SEO, web development, and AI-powered automation.",
    problem:
      "Local businesses across the GTA are expected to compete in an increasingly digital marketplace, but often lack the time, resources, and in-house expertise to manage marketing, maintain a consistent online presence, and streamline operations.",
    built:
      "Cadiente Digital is a digital growth agency that helps local businesses compete smarter through strategic SEO, paid advertising, web development, and AI-powered automation. By combining proven digital marketing strategies with practical technology, I help businesses strengthen their online visibility, generate leads, and build more efficient systems without the overhead of a full-time marketing team.",
    stack: ["SEO", "AI Automation", "Web Development", "Digital Marketing"],
    result: "Leaside Orthodontic Centre: Grew organic traffic from ~80 to 500+ monthly visits. Achieved top 1–3 rankings across 31 Central Toronto areas, driving increased appointment requests and patient referrals.\n\nSnap 'n Sweet: Established #1 AI search visibility for targeted local queries, helping a Toronto-based 360 photobooth business stand out in AI-powered discovery tools beyond traditional search.",
    resultImages: ["/results/leaside-rankings.webp", "/results/snap-n-sweet-ai.png"],
    resultLinks: [
      { label: "Leaside Orthodontic Centre case study", url: "https://cadientedigital.ca/local-seo-near-me/" },
      { label: "Snap 'n Sweet case study", url: "https://cadientedigital.ca/seo-for-ai-search-engines/" },
    ],
    preview: "/previews/cadiente-digital.png",
    links: {
      live: "https://cadientedigital.ca",
      github: null,
      caseStudy: null,
    },
  },
];

// ─── Player profile ───────────────────────────────────────────────────────────
export const profile = {
  name: "Franz Cadiente",
  location: "Greater Toronto Area, Canada",
  bio: "I started with a love for video games and computers, studied software development, found myself working in healthcare, and eventually began building technology to solve the problems I saw firsthand. Now, I build AI-powered software, automate business operations, and run Cadiente Digital, where I help businesses grow through technology.",
  // TODO: add real headshot path
  headshot: "/headshot.jpg",
  // TODO: add real work photo path
  workPhoto: null as string | null,
  skillGroups: [
    {
      label: "AI / Automation",
      skills: [
        { name: "OpenAI API / LLMs", level: 90 },
        { name: "Function calling", level: 85 },
        { name: "Agent design", level: 82 },
        { name: "RAG / Vector search", level: 80 },
        { name: "Embeddings (Cohere)", level: 78 },
        { name: "Prompt engineering", level: 88 },
        { name: "LLM evaluation", level: 78 },
        { name: "Token budgeting", level: 76 },
        { name: "Workflow automation", level: 85 },
        { name: "Claude Code", level: 88 },
      ],
    },
    {
      label: "Front-End",
      skills: [
        { name: "React / Next.js", level: 85 },
        { name: "TypeScript", level: 80 },
        { name: "Tailwind CSS", level: 82 },
        { name: "Redux", level: 78 },
        { name: "HTML5 / CSS3", level: 88 },
        { name: "JavaScript", level: 84 },
      ],
    },
    {
      label: "Back-End",
      skills: [
        { name: "Python", level: 85 },
        { name: "FastAPI", level: 80 },
        { name: "Node.js", level: 78 },
        { name: "REST APIs", level: 85 },
        { name: "SQLAlchemy / Alembic", level: 75 },
        { name: "pytest", level: 76 },
        { name: "Structured logging", level: 75 },
        { name: "Docker", level: 75 },
      ],
    },
    {
      label: "Cloud / Infra",
      skills: [
        { name: "Vercel", level: 85 },
        { name: "AWS EC2", level: 78 },
        { name: "Supabase", level: 78 },
        { name: "PostgreSQL", level: 76 },
        { name: "GitHub Actions", level: 75 },
      ],
    },
    {
      label: "Observability",
      skills: [
        { name: "Azure Application Insights", level: 78 },
        { name: "OpenTelemetry", level: 75 },
        { name: "Structured JSON logging", level: 80 },
        { name: "Request tracing", level: 76 },
      ],
    },
    {
      label: "Digital Marketing",
      skills: [
        { name: "SEO", level: 88 },
        { name: "Google Ads", level: 75 },
        { name: "Analytics", level: 78 },
      ],
    },
  ],
};

// ─── Contact ──────────────────────────────────────────────────────────────────
export const contact = {
  email: "fmpcadiente@gmail.com",
  linkedin: "https://www.linkedin.com/in/franzcadiente/",
  github: "https://github.com/franzcad1",
  resume: false as const,
  ctaLabel: "Let's build something.",
};
