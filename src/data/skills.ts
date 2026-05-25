export interface SkillItem {
  name: string
  level: 'Expert' | 'Advanced' | 'Intermediate' | 'Beginner'
  /** Path relative to /public — show category symbol when undefined */
  image?: string
}

export interface CategoryData {
  id: string
  label: string
  tag: string
  description: string
  symbol: string
  skills: SkillItem[]
}

export const CATEGORIES: CategoryData[] = [
  {
    id: 'language',
    label: 'Languages',
    tag: 'CORE SYNTAX',
    description: 'The foundation of everything I build — typed, precise, and expressive.',
    symbol: '{ }',
    skills: [
      { name: 'TypeScript',  level: 'Expert',   image: '/ts.svg' },
      { name: 'JavaScript',  level: 'Expert',   image: '/JavaScript11.svg' },
    ],
  },
  {
    id: 'framework',
    label: 'Frameworks',
    tag: 'FRONTEND STACK',
    description: 'Production-grade frameworks powering my full-stack applications.',
    symbol: '⚡',
    skills: [
      { name: 'React',   level: 'Expert',   image: '/re.svg' },
      { name: 'Next.js', level: 'Expert',   image: '/next.svg' },
      { name: 'Node.js', level: 'Advanced', image: '/Node.js.svg' },
    ],
  },
  {
    id: 'styling',
    label: 'Styling',
    tag: 'DESIGN SYSTEMS',
    description: 'Crafting pixel-perfect, responsive interfaces with modern CSS tools.',
    symbol: '✦',
    skills: [
      { name: 'Tailwind CSS',   level: 'Expert',       image: '/tail.svg' },
      { name: 'Sass',           level: 'Advanced',     image: '/Sass.svg' },
      { name: 'Material UI',    level: 'Advanced',     image: '/mui.svg' },
      { name: 'Framer Motion',  level: 'Intermediate', image: '/fm.svg' },
    ],
  },
  {
    id: 'tool',
    label: 'Tools',
    tag: 'ECOSYSTEM',
    description: 'Libraries and tooling that supercharge my development workflow.',
    symbol: '◈',
    skills: [
      { name: 'GSAP',         level: 'Advanced',     image: '/gsap.svg' },
      { name: 'Three.js',     level: 'Intermediate', image: '/three.svg' },
      { name: 'Redux',        level: 'Advanced',     image: '/redux.svg' },
      { name: 'React Query',  level: 'Advanced',     image: '/react-query.svg' },
      { name: 'Git',          level: 'Expert',       image: '/git.svg' },
      { name: 'Vite',         level: 'Advanced',     image: '/vite.svg' },
      { name: 'MongoDB',      level: 'Intermediate', image: '/MongoDB.svg' },
      { name: 'Docker',       level: 'Beginner',     image: '/dock.svg' },
    ],
  },
  {
    id: 'testing',
    label: 'Testing',
    tag: 'QA & RELIABILITY',
    description: 'Ensuring correctness and confidence through systematic testing.',
    symbol: '✓',
    skills: [
      { name: 'Jest',    level: 'Advanced',     image: '/Jest.svg' },
      { name: 'Cypress', level: 'Intermediate', image: '/Cypress.svg' },
    ],
  },
]
