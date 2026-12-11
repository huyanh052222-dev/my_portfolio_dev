// Single source of copy for About, Engineering and Footer.
// Owner: fill in the fields marked OWNER_TODO when ready. Empty values are simply not rendered.
// Keep all copy honest and grounded in real work—no fabricated employers, degrees, metrics, or dates.
export const SITE_CONTENT = {
  profile: {
    name: 'Huy Anh',
    handle: '@huyanh052222-dev',
    role: 'Software Engineer / Frontend Developer',
    focus: 'Frontend & Web Platform',
    portrait: '/hero-portrait.webp',
    bio: 'I am a software developer focused on building clean, maintainable web interfaces, and on growing my engineering depth across the frontend and the wider web platform.',
    // OWNER_TODO: optional longer personal paragraph.
    extraBio: '',
  },
  interests: [
    'Component-driven UI architecture and predictable state management',
    'Interactive web applications, browser APIs and rendering performance',
    'Practical tooling, clean codebases, and full-stack web fundamentals',
  ],
  technicalFocus: [
    {
      index: '01',
      title: 'Interface & State',
      text: 'Building accessible, responsive React applications with predictable state and clean component boundaries.',
    },
    {
      index: '02',
      title: 'Web Platform & Graphics',
      text: 'Working directly with browser APIs, CSS layout systems, SVG, and real-time 3D rendering with Three.js.',
    },
    {
      index: '03',
      title: 'Backend & Systems Growth',
      text: 'Expanding into API design, relational data modeling, and core software engineering practices.',
    },
  ],
  technologies: [
    { group: 'Interface', items: ['React', 'JavaScript (ES6+)', 'HTML5', 'CSS3'] },
    { group: 'Graphics & 3D', items: ['Three.js', 'React Three Fiber', 'GLSL'] },
    { group: 'Tooling & Workflow', items: ['Vite', 'Git', 'GitHub', 'ESLint'] },
  ],
  engineering: {
    intro:
      'Core engineering areas I practice and study—framed honestly as active focus and learning directions.',
    areas: [
      {
        index: '01',
        title: 'Frontend Architecture',
        text: 'Structuring components, data flow, and client state so web interfaces stay predictable, accessible, and easy to change.',
      },
      {
        index: '02',
        title: 'Backend Development',
        text: 'Learning service boundaries, RESTful API design, authentication flows, and server-side request handling.',
      },
      {
        index: '03',
        title: 'Database Design',
        text: 'Studying relational schemas, normalized data modeling, indexing basics, and clean separation between config and persistence.',
      },
      {
        index: '04',
        title: 'Software Engineering',
        text: 'Practicing modular code organization, honest documentation, automated verification, and steady iteration.',
      },
    ],
    stack: [
      {
        group: 'Interface',
        items: ['React', 'JavaScript (ES6+)', 'HTML5', 'CSS Grid & Flexbox', 'React Router'],
      },
      {
        group: 'Backend & Data',
        items: ['REST APIs', 'Node.js Tooling', 'JSON / Config Schemas', 'Relational Modeling (Learning)'],
      },
      {
        group: 'Graphics & Tooling',
        items: ['Three.js', 'React Three Fiber', 'GLSL', 'Vite', 'Git & GitHub', 'Playwright'],
      },
    ],
    learningInterests: [
      'Browser rendering pipeline, layout performance, and memory discipline',
      'API resilience, caching strategies, and clean error boundaries',
      'Keyboard accessibility, semantic landmarks, and contrast systems',
      'End-to-end browser testing and reproducible build workflows',
    ],
  },
  contact: {
    // OWNER_TODO: add a public email address to show a mailto link.
    email: '',
    links: [
      { id: 'github', label: 'GitHub', href: 'https://github.com/huyanh052222-dev' },
      { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/anh.huy.707817' },
      { id: 'zalo', label: 'Zalo', href: 'https://zalo.me/0769630189' },
    ],
    // OWNER_TODO: add a LinkedIn URL to show a link.
    linkedin: '',
  },
  socials: {
    github: 'https://github.com/huyanh052222-dev',
  },
  builtWith: 'Built with React, Vite and Three.js.',
};
