export interface ProjectItem {
  id: string;
  sysCode: string;
  category: string;
  status: string;
  title: string;
  description: string;
  stack: string;
  link: string;
  panelImage?: string;
}

export interface StackCategory {
  eyebrow: string;
  title: string;
  desc: string;
  tags: string[];
}

export interface MilestoneItem {
  date: string;
  title: string;
  sub: string;
  desc: string;
}

export interface ArchivePhoto {
  id: string;
  src: string;
  code: string;
  badge: string;
  title: string;
  desc: string;
  alt: string;
  featured?: boolean;
  meta?: { label: string; value: string }[];
}

export const HERO_MEDIA = {
  videoUrl:
    "https://kombai-assets-dev.b-cdn.net/generated_assets/5_landing_page_for_a_cinematic_cloudscape_travel_brand/assets/hero.mp4",
  posterUrl:
    "https://kombai-assets-dev.b-cdn.net/generated_assets/5_landing_page_for_a_cinematic_cloudscape_travel_brand/assets/hero.png",
  panel1Image:
    "https://kombai-assets-dev.b-cdn.net/generated_assets/5_landing_page_for_a_cinematic_cloudscape_travel_brand/assets/arch-panoramic.png",
  panel2Image:
    "https://kombai-assets-dev.b-cdn.net/generated_assets/5_landing_page_for_a_cinematic_cloudscape_travel_brand/assets/dispatch-02.png",
  panel3Image:
    "https://kombai-assets-dev.b-cdn.net/generated_assets/5_landing_page_for_a_cinematic_cloudscape_travel_brand/assets/dispatch-03.png",
};

export const MARQUEE_ITEMS = [
  "PAWVAIDYA",
  "GITVIZ",
  "DEEPFAKE ENGINE",
  "DIAGNOSTIC ML",
  "VOICE SEC-OPS",
];

export const PROOF_STATS = [
  {
    number: "8.94",
    label: "B.Tech. CGPA / 10 at VIT Bhopal University (Graduated 03 Oct 2026)",
  },
  {
    number: "05",
    label:
      "Production & research systems spanning MERN, SaaS, AI forensics, clinical ML, and Sec-Ops",
  },
  {
    number: "Top 950",
    label: "GirlScript Summer of Code '24 open-source rank",
  },
  {
    number: "IIT KGP",
    label: "NPTEL Certification in Foundation of Cyber-Physical Systems",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "01 / 05",
    sysCode: "SYS // MERN-VET-01 · Full-Stack MERN Platform",
    category: "Full-Stack MERN Platform · Production Ready",
    status: "PRODUCTION READY",
    title: "PawVaidya",
    description:
      "A full-stack veterinary consultancy platform enabling real-time online consultations, appointment scheduling, geolocation clinic discovery, and role-based administrative dashboards.",
    stack: "MongoDB · Express · React · Node.js · Tailwind · JWT",
    link: "https://github.com/AbheetHacker4278",
    panelImage: HERO_MEDIA.panel1Image,
  },
  {
    id: "02 / 05",
    sysCode: "SYS // GIT-DAG-02 · Developer Tooling & SaaS",
    category: "Developer Tooling & SaaS",
    status: "SAAS ARCHITECTURE",
    title: "GitViz Repository Visualizer",
    description:
      "A SaaS application focused on interactive GitHub repository visualization—transforming complex directory trees, commit histories, and module dependencies into navigable node graphs.",
    stack: "React.js · JavaScript · GitHub REST API · AST Graph",
    link: "https://github.com/AbheetHacker4278",
    panelImage: HERO_MEDIA.panel2Image,
  },
  {
    id: "03 / 05",
    sysCode: "SYS // CNN-LSTM-03 · Deep Learning & Media Forensics",
    category: "Deep Learning & Media Forensics",
    status: "FORENSIC AI MODEL",
    title: "Deepfake Detection Engine",
    description:
      "Spatio-temporal digital forensics system engineered to detect manipulated facial media by combining ResNeXt50 convolutional feature extraction with LSTM sequence classification.",
    stack: "PyTorch · TensorFlow · ResNeXt50 · LSTM · Python",
    link: "https://github.com/AbheetHacker4278",
    panelImage: HERO_MEDIA.panel3Image,
  },
  {
    id: "04 / 05",
    sysCode: "SYS // BIO-ML-04 · Clinical Machine Learning",
    category: "Clinical Machine Learning · AUC 0.992",
    status: "VALIDATED PIPELINE",
    title: "Breast Cancer Diagnostic Model",
    description:
      "Supervised machine learning pipeline trained on clinical cytological features to classify benign vs. malignant tumors with high recall and low false-negative rates.",
    stack: "Python · Scikit-Learn · Keras · TensorFlow",
    link: "https://github.com/AbheetHacker4278",
  },
  {
    id: "05 / 05",
    sysCode: "SYS // SEC-VOICE-05 · Cyber Security Automation",
    category: "Cyber Security Automation",
    status: "DAEMON ACTIVE",
    title: "Voice Sec-Ops Assistant",
    description:
      "Voice-enabled security management assistant for hands-free system monitoring, access control execution, automated threat checks, and Linux security operations.",
    stack: "Python · Cyber Security · Speech Recognition · Linux CLI",
    link: "https://github.com/AbheetHacker4278",
  },
];

export const STACK_CATEGORIES: StackCategory[] = [
  {
    eyebrow: "01 // FULL-STACK & SAAS",
    title: "Web & API Engineering",
    desc: "Responsive interfaces and scalable backend services with secure authentication and relational/NoSQL databases.",
    tags: [
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "SQL",
      "Tailwind CSS",
      "JWT Auth",
    ],
  },
  {
    eyebrow: "02 // LANGUAGES",
    title: "Core Programming",
    desc: "Low-level memory management, object-oriented design, and algorithmic problem solving.",
    tags: ["C", "C++", "Java", "Python", "JavaScript"],
  },
  {
    eyebrow: "03 // SECURITY",
    title: "Cyber Security & Forensics",
    desc: "Digital forensics analysis, web application security, cyber-physical systems, and Linux hardening.",
    tags: [
      "Digital Forensics",
      "Web App Security",
      "Linux",
      "Cyber-Physical Systems",
    ],
  },
  {
    eyebrow: "04 // ARTIFICIAL INTELLIGENCE",
    title: "Machine & Deep Learning",
    desc: "Computer vision, sequence modeling, and diagnostic classification pipelines.",
    tags: ["PyTorch", "TensorFlow", "Keras", "Scikit-learn", "ResNeXt50", "LSTM"],
  },
  {
    eyebrow: "05 // CS FUNDAMENTALS",
    title: "Computer Science Core",
    desc: "Rigorous theoretical foundation for postgraduate M.Tech research and systems architecture.",
    tags: [
      "Data Structures & Algorithms",
      "Operating Systems",
      "Computer Networks",
      "DBMS",
      "Theory of Computation",
    ],
  },
  {
    eyebrow: "06 // INFRASTRUCTURE",
    title: "DevOps & Version Control",
    desc: "Containerized deployments and open-source Git workflows.",
    tags: ["Docker", "Git", "GitHub", "Linux CLI"],
  },
];

export const MILESTONES: MilestoneItem[] = [
  {
    date: "GRADUATED · 03 OCT 2026",
    title: "B.Tech. in CSE (Cyber Security & Digital Forensics)",
    sub: "Vellore Institute of Technology (VIT), Bhopal · CGPA: 8.94 / 10",
    desc: "Graduated with distinction, specializing in digital forensics, network defense, cryptography, and core computer science engineering.",
  },
  {
    date: "OPEN SOURCE · 2024",
    title: "GirlScript Summer of Code (GSSoC '24)",
    sub: "Ranked within Top 950 Participants",
    desc: "Contributed production code to open-source software projects, collaborating with distributed teams via Git and GitHub.",
  },
  {
    date: "CERTIFICATION · IIT KHARAGPUR",
    title: "Foundation of Cyber Physical Systems",
    sub: "NPTEL Certification — IIT Kharagpur",
    desc: "Studied embedded computation, real-time control loops, and security architectures in cyber-physical environments.",
  },
  {
    date: "2026 & BEYOND",
    title: "Postgraduate (M.Tech) & Engineering Focus",
    sub: "Advanced CS Research & Product Engineering",
    desc: "Focused on pursuing M.Tech programmes in Computer Science and competitive entrance examinations while engineering secure AI and SaaS applications.",
  },
];

export const ARCHIVE_PHOTOS: ArchivePhoto[] = [
  {
    id: "stage",
    src: "/NMPF5834.JPG",
    code: "ARCHIVE // 01 — CONVOCATION STAGE",
    badge: "03 OCT 2026",
    title: "7th Annual Convocation Ceremony — VIT Bhopal University",
    desc: "Conferral of the Bachelor of Technology degree in Computer Science & Engineering (Cyber Security & Digital Forensics) at the Convocation Hall, VIT Bhopal University.",
    alt: "7th Annual Convocation Ceremony at VIT Bhopal University",
    featured: true,
    meta: [
      { label: "EVENT", value: "7th Convocation" },
      { label: "DATE", value: "03.10.2026" },
      { label: "VENUE", value: "Convocation Hall" },
      { label: "CGPA", value: "8.94 / 10" },
      { label: "REG NO", value: "22BCY10162" },
      { label: "SPECIALIZATION", value: "Cyber Security" },
    ],
  },
  {
    id: "degree",
    src: "/20261007_161740.jpg",
    code: "ARCHIVE // 02 — DEGREE CERTIFICATE",
    badge: "SL NO: 111122",
    title: "Official B.Tech. Degree Certificate (CGPA: 8.94)",
    desc: "Certified by the Board of Management, VIT Bhopal University · Reg No: 22BCY10162 · Examination April 2026 · Dated: 11-Sep-2026.",
    alt: "Official B.Tech. Degree Certificate with CGPA 8.94",
  },
  {
    id: "regalia",
    src: "/image.png",
    code: "ARCHIVE // 03 — ACADEMIC REGALIA",
    badge: "22BCY10162",
    title: "Convocation Stole & Official Degree Portfolio",
    desc: "Official VIT Bhopal University convocation regalia and embossed degree folder issued to Abheet Seth (22BCY10162).",
    alt: "Convocation Stole and Official Degree Portfolio",
  },
];

export const CONTACT_LINKS = {
  email: "aseth9588@gmail.com",
  github: "https://github.com/AbheetHacker4278",
  linkedin: "https://www.linkedin.com/in/abheet-seth-58533a251/",
  twitter: "https://x.com",
};
