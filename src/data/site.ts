export const site = {
  name: "Wassef's Portfolio",
  description:
    "Explore Wassef Dhraoui's projects in games, websites, tools, services, and AI. Try a demo, explore the code, and share what could be improved.",
  owner: { name: "Wassef Dhraoui", email: "wassefdhraoui@gmail.com" },
  socialLinks: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/wassef-dhraoui-a61004267/" },
  ],
  contact: { subject: "Hello Wassef — about your portfolio" },
} as const;

export const copy = {
  header: { description: "A personal collection.", detail: "Built, then shared." },
  navigation: [
    { href: "#work", label: "Projects" },
    { href: "#about", label: "About" },
  ],
  hero: {
    eyebrow: "The personal portfolio of Wassef Dhraoui",
    disciplines: "Games / Websites / Tools / AI",
    firstLine: "Good ideas.",
    secondLine: "Better",
    emphasis: "made.",
    annotation: "A thought, taking shape.",
    proofLabels: ["Design", "Development"],
    explore: "Explore the projects",
    intro: "A place for the things I build,",
    introSecond: "explore, and improve.",
    aside: "Try them. Tell me what could be better.",
    signature: ["One maker.", "Many possibilities."],
  },
  thesis: { label: "A little context", lines: ["An idea worth trying.", "Something worth sharing."], last: "Always room to make it better." },
  work: {
    kicker: "01 / Projects",
    aside: "Explore by category. Follow the process.",
    heading: ["Made with", "a point of view."],
    categoryNav: "Browse projects by category",
    empty: {
      watermark: "IN PROGRESS",
      label: "Portfolio / First projects to come",
      title: ["Good work.", "Takes shape."],
      message: "No projects published yet.",
      detail: "This collection will grow as I publish my work.",
      signature: "Built. Then shared.",
      caption: "Real projects, when they’re ready.",
      contact: "Say hello",
    },
    categoryEmpty: "No projects published in this category yet.",
  },
  about: {
    kicker: "02 / About",
    aside: "Behind the projects.",
    heading: ["Hello.", "I’m Wassef."],
    intro: "This is where I share what I build.",
    detail: "Games, websites, tools, services, and AI experiments. Each published project is a chance to try something, explore how it works, and help me improve it.",
    role: "Portfolio by",
  },
  contact: {
    kicker: "03 / Get in touch",
    aside: "A question. An idea. A suggestion.",
    intro: ["Something caught", "your attention?"],
    detail: "I’d like to hear what you think.",
    heading: "Let’s talk",
    footer: "Games / Websites / Tools / AI",
  },
  project: {
    back: "Back to projects",
    category: "Category",
    date: "Published",
    technologies: "Built with",
    challenge: "The idea",
    approach: "My approach",
    solution: "What I built",
    links: "Try it. Explore it. Improve it.",
    newTab: "Links open in a new tab.",
    next: "Next project",
    contact: "Have a question?",
  },
  notFound: {
    heading: ["Wrong turn.", "More to explore."],
    description: "That page isn’t here. Let’s get you back to the projects.",
    back: "Back to the portfolio",
  },
  social: {
    label: "A personal collection",
    lines: ["Good ideas.", "Better made."],
    disciplines: "Games / Websites / Tools / AI",
    note: "Built. Then shared.",
  },
} as const;

export function conversationHref(subject: string = site.contact.subject) {
  return `mailto:${site.owner.email}?subject=${encodeURIComponent(subject)}`;
}
