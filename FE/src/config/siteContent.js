// Single source of copy for About, Engineering and Footer.
// Owner: fill in the fields marked OWNER_TODO when ready. Empty values are simply not rendered.
// Keep all copy honest and grounded in real work—no fabricated employers, degrees, metrics, or dates.
export const SITE_CONTENT = {
  profile: {
    name: 'Huy Anh',
    handle: 'huyanh052222-dev',
    role: 'Software developer',
    focus: 'Frontend & Web Platform',
    bio: 'I am a software developer focused on building clean, maintainable web interfaces, and on growing my engineering depth across the frontend and the wider web platform.',
    // OWNER_TODO: optional longer personal paragraph.
    extraBio: '',
  },
  interests: [
    'Component-driven UI architecture and predictable state management',
    'Interactive web applications, browser APIs and rendering performance',
    'Practical tooling and clean, readable codebases',
  ],
  technologies: [
    { group: 'Interface', items: ['React', 'JavaScript (ES6+)', 'HTML5', 'CSS3'] },
    { group: 'Graphics & 3D', items: ['Three.js', 'React Three Fiber', 'GLSL'] },
    { group: 'Tooling & Workflow', items: ['Vite', 'Git', 'GitHub', 'ESLint'] },
  ],
  engineering: {
    intro:
      'Areas of technical interest, current stack, learning progression, and the principles guiding how I build.',
    interests: [
      {
        title: 'Frontend architecture',
        text: 'Structuring components, data flow, and state so a codebase stays easy to reason about and change.',
      },
      {
        title: 'Rendering & performance',
        text: 'Understanding how the browser parses, lays out, and paints interfaces so interactions remain responsive.',
      },
      {
        title: 'Systems fundamentals',
        text: 'Strengthening foundations in networking, data structures, and how software executes beneath the framework.',
      },
      {
        title: 'Accessibility & quality',
        text: 'Semantic markup, keyboard navigation, contrast discipline, and testing habits that make UIs dependable.',
      },
    ],
    stack: [
      {
        group: 'Interface',
        items: ['React', 'JavaScript (ES6+)', 'HTML5', 'CSS Grid & Flexbox', 'React Router'],
      },
      {
        group: 'Graphics & 3D',
        items: ['Three.js', 'React Three Fiber', 'GLSL Shaders', 'SVG'],
      },
      {
        group: 'Tooling & Workflow',
        items: ['Vite', 'Git', 'GitHub', 'ESLint', 'Playwright'],
      },
    ],
    journey: [
      {
        stage: '01',
        title: 'Foundation — Web Standards & Core JS',
        text: 'Started with semantic HTML, modern CSS layout systems, and core JavaScript fundamentals—DOM APIs, asynchronous flows, and clean module structure.',
      },
      {
        stage: '02',
        title: 'Interactive UI — React & 3D Graphics',
        text: 'Moved into component-driven interfaces with React, state management, REST API integration, and real-time 3D scenes with Three.js and GLSL.',
      },
      {
        stage: '03',
        title: 'Engineering Depth — Architecture & Systems',
        text: 'Currently deepening knowledge in frontend architecture, rendering performance, accessibility, automated browser verification, and systems fundamentals.',
      },
    ],
    principles: [
      {
        index: '01',
        title: 'Clarity over cleverness',
        text: 'Keep interfaces clear, state predictable, and complexity justified. Code is read far more often than it is written.',
      },
      {
        index: '02',
        title: 'Honest separation of concerns',
        text: 'Keep configuration, API fetching, and presentation decoupled so each layer can evolve independently.',
      },
      {
        index: '03',
        title: 'Accessible by default',
        text: 'Semantic landmarks, real labels, visible focus rings, and reduced-motion support belong in the foundation, not an afterthought.',
      },
      {
        index: '04',
        title: 'Steady, verified iteration',
        text: 'Favor working software, real browser checks across viewports, and honest documentation over premature abstraction.',
      },
    ],
  },
  contact: {
    // OWNER_TODO: add a public email address to show a mailto link.
    email: '',
    links: [
      { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/anh.huy.707817' },
      { id: 'zalo', label: 'Zalo', href: 'https://zalo.me/0769630189' },
      { id: 'github', label: 'GitHub', href: 'https://github.com/huyanh052222-dev' },
    ],
    // OWNER_TODO: add a LinkedIn URL to show a link.
    linkedin: '',
  },
  socials: {
    github: 'https://github.com/huyanh052222-dev',
  },
  builtWith: 'Built with React, Vite and Three.js.',
};
