# DevAtlas — Engineering Portfolio & Project Showcase

**Your engineering journey, mapped.**

DevAtlas is a frontend-only React + Vite engineering portfolio that dynamically indexes public GitHub repositories for [`@huyanh052222-dev`](https://github.com/huyanh052222-dev) with dedicated project case-study pages (`/projects/:owner/:repo`), configurable featured projects, safe Markdown README rendering, commit history, branches, language distributions, and preserved browsing context.

## Tech Stack

- **React 19** + **JavaScript (ES6+)**
- **React Router 7** (`BrowserRouter`, dynamic routes `/projects/:owner/:repo`)
- **Vite 6** (with route-level code splitting for project detail pages)
- **react-markdown** + **remark-gfm** (safe GFM Markdown rendering without untrusted raw HTML)
- **Lucide React** for UI icons
- **CSS3** (custom properties, CSS Grid, GPU-composited transforms, `prefers-reduced-motion` support)
- **GitHub REST API** (public unauthenticated endpoints)

## Getting Started

```bash
cd FE
npm install
npm run dev
```

Open `http://localhost:5173/`.

### Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Create code-split production bundle in `dist/`
- `npm run preview` — Preview production bundle locally
- `npm run lint` — Run ESLint across the codebase

## Configuration

Edit [`src/config/portfolioConfig.js`](src/config/portfolioConfig.js) to customize:

- Developer profile details, LinkedIn URL, and editable About Me sections.
- `FEATURED_PROJECTS_CONFIG`: Select the 3 featured repositories (`is_featured: true`), optional custom cover images, featured summaries, and additional technology tags.

## Architecture

```text
FE/src/
├── config/
│   └── portfolioConfig.js      # Editable profile copy & configurable featured projects
├── context/
│   └── ProjectsContext.jsx     # Preserves pagination & filter state across routes
├── pages/
│   ├── HomePage.jsx            # Hero, Statistics, About Me, Featured, All Projects
│   └── ProjectDetailPage.jsx   # /projects/:owner/:repo engineering case study
├── components/
│   ├── MatrixBackground/       # Subtle diagonal coordinate grid
│   ├── Navbar/                 # Router-aware sticky navigation & mobile drawer
│   ├── Hero/                   # Developer intro, focus, socials & live telemetry
│   ├── Statistics/ & StatCard/ # Hairline-divided 4-metric strip with animated counters
│   ├── AboutSection/           # Editorial About Me + live language breakdown
│   ├── FeaturedProjects/       # Asymmetric 3-project highlight showcase
│   ├── ProjectSection/         # All Projects catalog with toolbar & infinite scroll
│   ├── ProjectCard/            # Full-card clickable repo card with ProjectCover
│   ├── ProjectCover/           # Custom cover image or deterministic blueprint SVG
│   ├── ProjectSidebar/         # Languages API breakdown, metadata, links & contributors
│   ├── ProjectReadme/          # Safe GFM Markdown renderer with asset URL resolution
│   ├── CommitHistory/          # Paginated commits & recent commit cadence bar
│   ├── BranchList/             # Repository branches with SHA & GitHub links
│   ├── RelatedProjects/        # Stable randomized "More Projects to Explore"
│   ├── ExploreMore/            # Bottom CTA returning to homepage All Projects
│   └── Footer/                 # Router-aware footer navigation & GitHub links
├── hooks/
│   ├── useProjects.js          # useReducer-backed pagination, search, filter & sort
│   ├── useFeaturedProjects.js  # Resolves 3 configured featured projects
│   ├── useProjectDetails.js    # Fetches /repos, /languages & /contributors
│   ├── useRepositoryReadme.js  # Fetches & decodes UTF-8 Base64 README
│   ├── useCommitHistory.js     # Paginated /commits hook
│   ├── useBranches.js          # /branches hook
│   ├── useInfiniteScroll.js    # IntersectionObserver lifecycle
│   ├── useCounter.js           # Viewport-triggered animated counter
│   └── useGitHubStats.js       # Profile & recent public push activity
├── reducers/
│   └── projectReducer.js       # Predictable project listing reducer
├── services/
│   └── githubService.js        # Centralized GitHub client with cache & deduplication
└── utils/
    ├── projectFilters.js       # Pure search, filter & sort logic
    └── formatters.js           # Date, number, size, color & route path helpers
```
