export const DEVELOPER_PROFILE = {
  // Uses live GitHub profile name when available; fallback handle below
  fallbackName: 'Huy Anh',
  role: 'Software Engineer',
  headlineIntro:
    'Building web applications, exploring frontend architecture, and learning systems engineering through real code.',
  currentFocus: [
    'React & Modern JavaScript',
    'Responsive UI Systems',
    'API Integration & State Design',
    'Web Performance',
  ],
  socials: {
    github: 'https://github.com/huyanh052222-dev',
    // Editable placeholder — replace null with your LinkedIn URL when ready
    linkedin: null,
    linkedinPlaceholder: 'linkedin.com/in/your-profile (editable in portfolioConfig.js)',
  },
  about: {
    biographyPlaceholder:
      '[Editable bio] Software developer focused on building clean, maintainable web interfaces and growing engineering depth across the frontend and web platform.',
    interests: [
      'Component-driven UI architecture and predictable state management',
      'Interactive web applications, browser APIs, and rendering performance',
      'Practical tooling and clean, readable codebases',
    ],
    technicalFocus: [
      'JavaScript (ES6+), React, HTML5, and modern CSS layout systems',
      'REST API integration, caching strategies, and resilient error handling',
      'Accessible, responsive interfaces across desktop, tablet, and mobile',
    ],
    learningJourney:
      '[Editable] Actively deepening proficiency in React architecture, TypeScript, testing workflows, and full-stack web engineering fundamentals through hands-on repositories.',
    philosophy:
      'Keep interfaces clear, state predictable, and complexity justified. Favor working software, honest documentation, and steady iteration over premature abstraction.',
    goals:
      '[Editable] Ship well-structured production web applications, contribute consistently in the open, and document architectural decisions across featured projects.',
  },
};

/**
 * Featured projects live in ./featuredProjects.js (kept separate from GitHub data).
 * Repository presentation meta intentionally carries no featured text, so the
 * API payload and the custom config are only merged at read time in the hook.
 */
export { FEATURED_PROJECTS, getFeaturedConfig } from './featuredProjects';

export function getProjectPresentationMeta() {
  return {
    is_featured: false,
    featuredSummary: null,
    extraTags: [],
    coverImage: null,
  };
}
