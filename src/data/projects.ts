export interface Project {
  id: number;
  title: string;
  des: string;
  img: string;
  iconLists: { name: string; image: string }[];
  link: string;
  year: string;
  category: string;
}

export const projects: Project[] = [
  {
    id: 10,
    title: "ISSA",
    des: "Official website for the Islamic Solidarity Sports Association, built with Next.js and Strapi CMS, featuring rich GSAP-powered animations and a multilingual content experience.",
    img: "/issa.png",
    iconLists: [
      { name: "Next.js", image: "/next.svg" },
      { name: "Strapi", image: "https://cdn.worldvectorlogo.com/logos/strapi-2.svg" },
      { name: "GSAP", image: "/gsap.svg" },
      { name: "Tailwind", image: "/tail.svg" },
      { name: "TypeScript", image: "/ts.svg" },
    ],
    link: "https://issa.sport/en",
    year: "2024",
    category: "Web Platform",
  },
  {
    id: 11,
    title: "Mokalama Podcast",
    des: "Immersive podcast platform for Mokalama, featuring a visually rich Arabic-first experience built with Next.js, Strapi CMS, and GSAP scroll-driven animations.",
    img: "/mokalama.png",
    iconLists: [
      { name: "Next.js", image: "/next.svg" },
      { name: "Strapi", image: "https://cdn.worldvectorlogo.com/logos/strapi-2.svg" },
      { name: "GSAP", image: "/gsap.svg" },
      { name: "Tailwind", image: "/tail.svg" },
      { name: "TypeScript", image: "/ts.svg" },
    ],
    link: "https://mokalamapodcast.com",
    year: "2024",
    category: "Media Platform",
  },
  {
    id: 12,
    title: "Hala Jary",
    des: "A UAE social media platform built to connect the emirates together, fostering community engagement across all UAE states.",
    img: "/halajary.png",
    iconLists: [
      { name: "React", image: "/re.svg" },
      { name: "Tailwind", image: "/tail.svg" },
      { name: "TypeScript", image: "/ts.svg" },
    ],
    link: "",
    year: "2024",
    category: "Social Platform",
  },
  {
    id: 5,
    title: "HAAI",
    des: "Recruitment App Based on Matching Job with applicants using AI",
    img: "/Screenshot (607).webp",
    iconLists: [
      { name: "React", image: "/re.svg" },
      { name: "Tailwind", image: "/tail.svg" },
      { name: "TypeScript", image: "/ts.svg" },
    ],
    link: "https://haai.work/",
    year: "2024",
    category: "AI / SaaS",
  },
  {
    id: 13,
    title: "Eshtarena",
    des: "A group purchasing management application for individuals and businesses by offering group purchasing on various products from different suppliers.",
    img: "/eshtranea.png",
    iconLists: [
      { name: "React", image: "/re.svg" },
      { name: "Tailwind", image: "/tail.svg" },
      { name: "TypeScript", image: "/ts.svg" },
    ],
    link: "https://eshtarena.com/",
    year: "2023",
    category: "E-Commerce",
  },
];
