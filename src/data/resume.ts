export interface ExperienceItem {
  period: string
  role: string
  company: string
  location: string
  description: string
  tags: string[]
  current?: boolean
}

export interface EducationItem {
  period: string
  degree: string
  institution: string
  location: string
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: '2023 — Now',
    role: 'Senior Frontend Developer',
    company: 'Freelance',
    location: 'Remote',
    description:
      'Building high-performance web applications for clients worldwide. Specializing in React, Next.js, and immersive GSAP / Three.js experiences.',
    tags: ['React', 'Next.js', 'GSAP', 'Three.js', 'TypeScript'],
    current: true,
  },
  {
    period: '2022 — 2023',
    role: 'Frontend Developer',
    company: 'Digital Agency',
    location: 'Egypt',
    description:
      'Led UI development across multiple client projects. Introduced a component design system that cut build time by 40%. Collaborated closely with designers on motion and interaction design.',
    tags: ['React', 'Tailwind CSS', 'Figma', 'Node.js'],
  },
  {
    period: '2021 — 2022',
    role: 'Junior Frontend Developer',
    company: 'Tech Startup',
    location: 'Egypt',
    description:
      'Developed and maintained consumer-facing React applications. Built reusable component libraries and improved page load performance by 60%.',
    tags: ['React', 'Redux', 'Sass', 'REST APIs'],
  },
]

export const EDUCATION: EducationItem[] = [
  {
    period: '2018 — 2022',
    degree: 'B.Sc. Computer Science',
    institution: 'Faculty of Computers & Information',
    location: 'Egypt',
  },
]
