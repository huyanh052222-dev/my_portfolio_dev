/**
 * High-resolution (1536x1024) colorful developer workspace renderer for the 3D MacBook screen.
 * Balanced engineering palette:
 * - Cyan / Blue: structural accents, tabs, functions (#38bdf8, #60a5fa)
 * - Purple: language keywords (#c084fc)
 * - Emerald Green: strings, live status, passing builds (#4ade80)
 * - Amber / Orange: properties, warnings, highlights (#fb923c, #fbbf24)
 * - Crisp neutral slate-white text for legibility at 3D viewing angles.
 */

export const SCREEN_TEX_WIDTH = 1536;
export const SCREEN_TEX_HEIGHT = 1024;

const CODE_LINES = [
  [
    { text: 'import ', color: '#c084fc' },
    { text: '{ useReducer, useEffect } ', color: '#f1f5f9' },
    { text: 'from ', color: '#c084fc' },
    { text: "'react'", color: '#4ade80' },
    { text: ';', color: '#94a3b8' },
  ],
  [
    { text: 'import ', color: '#c084fc' },
    { text: '{ fetchUserRepos } ', color: '#38bdf8' },
    { text: 'from ', color: '#c084fc' },
    { text: "'../services/githubService'", color: '#4ade80' },
    { text: ';', color: '#94a3b8' },
  ],
  [],
  [
    { text: 'export const ', color: '#c084fc' },
    { text: 'developerProfile ', color: '#60a5fa' },
    { text: '= {', color: '#94a3b8' },
  ],
  [
    { text: '  name', color: '#fbbf24' },
    { text: ': ', color: '#94a3b8' },
    { text: "'Huy Anh'", color: '#4ade80' },
    { text: ',', color: '#94a3b8' },
  ],
  [
    { text: '  handle', color: '#fbbf24' },
    { text: ': ', color: '#94a3b8' },
    { text: "'@huyanh052222-dev'", color: '#4ade80' },
    { text: ',', color: '#94a3b8' },
  ],
  [
    { text: '  stack', color: '#fbbf24' },
    { text: ': [', color: '#94a3b8' },
    { text: "'React'", color: '#38bdf8' },
    { text: ', ', color: '#94a3b8' },
    { text: "'Three.js'", color: '#c084fc' },
    { text: ', ', color: '#94a3b8' },
    { text: "'GLSL'", color: '#fb923c' },
    { text: '],', color: '#94a3b8' },
  ],
  [
    { text: '  mode', color: '#fbbf24' },
    { text: ': ', color: '#94a3b8' },
    { text: "'Production · 60fps'", color: '#4ade80' },
    { text: ',', color: '#94a3b8' },
  ],
  [{ text: '};', color: '#94a3b8' }],
  [],
  [
    { text: 'export function ', color: '#c084fc' },
    { text: 'useProjects', color: '#38bdf8' },
    { text: '(perPage = ', color: '#94a3b8' },
    { text: '15', color: '#fb923c' },
    { text: ') {', color: '#94a3b8' },
  ],
  [
    { text: '  const ', color: '#c084fc' },
    { text: '[state, dispatch] = ', color: '#f1f5f9' },
    { text: 'useReducer', color: '#60a5fa' },
    { text: '(projectReducer, init);', color: '#e2e8f0' },
  ],
  [
    { text: '  return ', color: '#c084fc' },
    { text: '{ ...state, ', color: '#f1f5f9' },
    { text: 'loadMore', color: '#38bdf8' },
    { text: ', ', color: '#94a3b8' },
    { text: 'filterRepos', color: '#38bdf8' },
    { text: ' };', color: '#f1f5f9' },
  ],
  [{ text: '}', color: '#94a3b8' }],
];

const TERMINAL_SCRIPT = [
  { prefix: 'devatlas', branch: 'main', color: '#38bdf8', text: '$ whoami' },
  { color: '#f1f5f9', text: 'Huy Anh — Software Engineer (@huyanh052222-dev)' },
  { prefix: 'devatlas', branch: 'main', color: '#38bdf8', text: '$ devatlas sync --repos=public --batch=15' },
  { color: '#4ade80', text: '✓ GitHub REST API connected · 109 public repositories indexed' },
  { prefix: 'devatlas', branch: 'main', color: '#38bdf8', text: '$ npm run dev -- --open' },
  { color: '#4ade80', text: 'VITE v6.4 ready in 72 ms  →  https://devatlas.local/projects' },
];

const TOTAL_TERM_CHARS = TERMINAL_SCRIPT.reduce(
  (sum, item) => sum + item.text.length + 2,
  0
);

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawEditorWorkspace(ctx, typingProgress, dimFactor) {
  const W = SCREEN_TEX_WIDTH;
  const H = SCREEN_TEX_HEIGHT;

  // Lifted slate-obsidian IDE backdrop for strong 3D legibility
  ctx.fillStyle = '#111622';
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient cyan/purple header gradient wash
  const headerGrad = ctx.createLinearGradient(0, 0, W, 0);
  headerGrad.addColorStop(0, '#161d2e');
  headerGrad.addColorStop(0.5, '#192033');
  headerGrad.addColorStop(1, '#1b1d32');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, 52);
  ctx.fillStyle = '#28324a';
  ctx.fillRect(0, 51, W, 1);

  // macOS traffic lights
  ['#f87171', '#fbbf24', '#4ade80'].forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(34 + i * 24, 26, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });

  ctx.font = '700 18px "Space Grotesk", -apple-system, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('DevAtlas Studio', 124, 32);

  // Branch pill
  drawRoundedRect(ctx, 290, 13, 98, 26, 5);
  ctx.fillStyle = 'rgba(192, 132, 252, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#d8b4fe';
  ctx.fillText('⎇ main', 306, 31);

  // Status pills on right of top bar
  drawRoundedRect(ctx, W - 404, 13, 152, 26, 5);
  ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
  ctx.fill();
  ctx.fillStyle = '#fdba74';
  ctx.fillText('⚡ WebGL 60fps', W - 390, 31);

  drawRoundedRect(ctx, W - 238, 13, 210, 26, 5);
  ctx.fillStyle = 'rgba(74, 222, 128, 0.14)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W - 218, 26, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#4ade80';
  ctx.fill();
  ctx.fillStyle = '#86efac';
  ctx.fillText('GitHub API · Live', W - 204, 31);

  // Left Activity Bar
  ctx.fillStyle = '#0e131e';
  ctx.fillRect(0, 52, 68, H - 92);
  ctx.fillStyle = '#242e44';
  ctx.fillRect(67, 52, 1, H - 92);

  const railColors = ['#38bdf8', '#c084fc', '#4ade80', '#fb923c'];
  railColors.forEach((col, i) => {
    const iy = 88 + i * 64;
    ctx.strokeStyle = i === 0 ? col : '#4b5875';
    ctx.lineWidth = 2.4;
    drawRoundedRect(ctx, 21, iy, 26, 26, 5);
    ctx.stroke();
    if (i === 0) {
      ctx.fillStyle = col;
      ctx.fillRect(0, iy - 6, 3.5, 38);
    }
  });

  // Explorer Sidebar with color-coded file badges
  const sideX = 68;
  const sideW = 276;
  ctx.fillStyle = '#131927';
  ctx.fillRect(sideX, 52, sideW, H - 92);
  ctx.fillStyle = '#242e44';
  ctx.fillRect(sideX + sideW - 1, 52, 1, H - 92);

  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#7c8ba6';
  ctx.fillText('EXPLORER · FE/SRC', sideX + 20, 88);

  const files = [
    { name: 'developer.config.js', badge: 'JS', col: '#fbbf24', active: true },
    { name: 'githubService.js', badge: 'JS', col: '#fbbf24', active: false },
    { name: 'MacBookModel.jsx', badge: 'JSX', col: '#38bdf8', active: false },
    { name: 'PaintTransition.jsx', badge: 'GL', col: '#c084fc', active: false },
    { name: 'ProjectDetailPage.jsx', badge: 'JSX', col: '#38bdf8', active: false },
    { name: 'production.css', badge: 'CSS', col: '#60a5fa', active: false },
  ];

  files.forEach((file, i) => {
    const fy = 122 + i * 46;
    if (file.active) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.fillRect(sideX + 8, fy - 26, sideW - 18, 38);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(sideX + 8, fy - 26, 3, 38);
    }
    // Colored type pill
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = file.col;
    ctx.fillText(file.badge, sideX + 20, fy - 1);

    ctx.font = '500 15.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = file.active ? '#f8fafc' : '#a4b2c9';
    ctx.fillText(file.name, sideX + 54, fy);
  });

  // Mini Language Stack Widget in lower sidebar
  const langBoxY = 445;
  drawRoundedRect(ctx, sideX + 16, langBoxY, sideW - 32, 165, 8);
  ctx.fillStyle = '#0e131e';
  ctx.fill();
  ctx.strokeStyle = '#253048';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = '600 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('STACK TELEMETRY', sideX + 30, langBoxY + 28);

  const stackBars = [
    { name: 'JavaScript', pct: 0.68, col: '#fbbf24' },
    { name: 'React / JSX', pct: 0.56, col: '#38bdf8' },
    { name: 'CSS / GLSL', pct: 0.42, col: '#c084fc' },
  ];
  stackBars.forEach((b, idx) => {
    const by = langBoxY + 56 + idx * 36;
    ctx.font = '500 13px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(b.name, sideX + 30, by);
    drawRoundedRect(ctx, sideX + 30, by + 9, sideW - 60, 7, 3);
    ctx.fillStyle = '#1e273a';
    ctx.fill();
    drawRoundedRect(ctx, sideX + 30, by + 9, (sideW - 60) * b.pct, 7, 3);
    ctx.fillStyle = b.col;
    ctx.fill();
  });

  // Main Editor + Preview Split Area
  const edX = sideX + sideW;
  const edW = W - edX;
  const splitY = 630;

  // Editor Tab Bar
  ctx.fillStyle = '#151c2c';
  ctx.fillRect(edX, 52, edW, 48);
  ctx.fillStyle = '#242e44';
  ctx.fillRect(edX, 99, edW, 1);

  // Active Tab
  ctx.fillStyle = '#111622';
  ctx.fillRect(edX, 52, 266, 48);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(edX, 52, 266, 2.5);
  ctx.font = '500 15.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('developer.config.js', edX + 24, 82);

  // Second Tab
  ctx.fillStyle = '#7e8da8';
  ctx.fillText('PaintTransition.jsx', edX + 292, 82);

  // Subtle Git diff bars in gutter + active code line highlight
  ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.fillRect(edX, 276, edW - 356, 34);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(edX + 6, 212, 3, 132);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(edX + 6, 444, 3, 96);

  // Syntax-highlighted code lines
  ctx.font = '400 19.5px "IBM Plex Mono", monospace';
  CODE_LINES.forEach((tokens, rowIdx) => {
    const ly = 140 + rowIdx * 34;
    ctx.fillStyle = '#53627d';
    ctx.fillText(String(rowIdx + 1).padStart(2, ' '), edX + 22, ly);

    let cx = edX + 70;
    tokens.forEach((tok) => {
      ctx.fillStyle = tok.color;
      ctx.fillText(tok.text, cx, ly);
      cx += ctx.measureText(tok.text).width;
    });
  });

  // Right-hand Live Project Preview Panel inside Editor
  const previewW = 336;
  const previewX = W - previewW - 22;
  const previewY = 120;
  drawRoundedRect(ctx, previewX, previewY, previewW, 484, 10);
  ctx.fillStyle = '#161d2e';
  ctx.fill();
  ctx.strokeStyle = '#2b3854';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Preview Header
  ctx.font = '600 13px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('PREVIEW · DEVATLAS.LOCAL', previewX + 20, previewY + 32);

  // Colorful mini hero banner inside preview
  const bannerGrad = ctx.createLinearGradient(
    previewX + 20,
    previewY + 48,
    previewX + previewW - 20,
    previewY + 180
  );
  bannerGrad.addColorStop(0, '#1d345c');
  bannerGrad.addColorStop(0.55, '#2b2459');
  bannerGrad.addColorStop(1, '#183847');
  drawRoundedRect(ctx, previewX + 20, previewY + 48, previewW - 40, 136, 8);
  ctx.fillStyle = bannerGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.stroke();

  ctx.font = '700 22px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('DevAtlas 3D', previewX + 38, previewY + 94);
  ctx.font = '400 14px "IBM Plex Sans", sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('Interactive GitHub Portfolio', previewX + 38, previewY + 122);

  // Status badge inside mini preview
  drawRoundedRect(ctx, previewX + 38, previewY + 140, 128, 26, 4);
  ctx.fillStyle = 'rgba(74, 222, 128, 0.2)';
  ctx.fill();
  ctx.font = '600 12px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#86efac';
  ctx.fillText('● BUILD PASS', previewX + 50, previewY + 158);

  // Live metric rows inside preview panel
  const previewRows = [
    ['Public Repos', '109', '#38bdf8'],
    ['Featured Cases', '3 active', '#c084fc'],
    ['Pagination', '15 / batch', '#fbbf24'],
    ['Frame Budget', '60 fps', '#4ade80'],
  ];
  previewRows.forEach(([k, v, col], idx) => {
    const ry = previewY + 224 + idx * 42;
    ctx.font = '400 15px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(k, previewX + 22, ry);
    ctx.font = '600 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = col;
    ctx.fillText(v, previewX + 196, ry);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(previewX + 20, ry + 13, previewW - 40, 1);
  });

  // Mini color palette swatches at bottom of preview
  const swatches = ['#38bdf8', '#60a5fa', '#c084fc', '#4ade80', '#fb923c'];
  swatches.forEach((col, i) => {
    drawRoundedRect(ctx, previewX + 22 + i * 58, previewY + 412, 48, 42, 6);
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.24;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Lower Integrated Terminal Panel
  ctx.fillStyle = '#0d121d';
  ctx.fillRect(edX, splitY, edW, H - splitY - 40);
  ctx.fillStyle = '#28344e';
  ctx.fillRect(edX, splitY, edW, 2);

  // Terminal tabs
  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('TERMINAL', edX + 24, splitY + 32);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(edX + 24, splitY + 41, 74, 2.5);
  ctx.fillStyle = '#7c8ba6';
  ctx.fillText('PROBLEMS', edX + 126, splitY + 32);
  ctx.fillStyle = '#4ade80';
  ctx.fillText('0', edX + 206, splitY + 32);
  ctx.fillStyle = '#7c8ba6';
  ctx.fillText('OUTPUT', edX + 248, splitY + 32);

  // Progressive character-by-character typing output
  const minChars = 10;
  let remaining = Math.max(
    minChars,
    Math.floor(Math.max(0, Math.min(1, typingProgress)) * TOTAL_TERM_CHARS)
  );

  ctx.font = '400 20px "IBM Plex Mono", monospace';
  let lineIdx = 0;
  for (let i = 0; i < TERMINAL_SCRIPT.length; i += 1) {
    if (remaining <= 0) break;
    const item = TERMINAL_SCRIPT[i];
    const count = Math.min(item.text.length, remaining);
    const slice = item.text.slice(0, count);
    const ty = splitY + 86 + lineIdx * 39;

    let tx = edX + 24;
    if (item.prefix) {
      ctx.fillStyle = '#c084fc';
      ctx.fillText(item.prefix, tx, ty);
      tx += ctx.measureText(item.prefix).width + 10;
      ctx.fillStyle = '#fb923c';
      ctx.fillText(`(${item.branch})`, tx, ty);
      tx += ctx.measureText(`(${item.branch})`).width + 12;
    }

    ctx.fillStyle = item.color;
    ctx.fillText(slice, tx, ty);

    remaining -= item.text.length + 2;
    if (remaining <= 0 && typingProgress < 0.98) {
      const textW = ctx.measureText(slice).width;
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(tx + textW + 4, ty - 17, 10, 22);
    }
    lineIdx += 1;
  }

  // Bottom Status Bar (distinctive engineering blue-slate)
  ctx.fillStyle = '#182238';
  ctx.fillRect(0, H - 40, W, 40);
  ctx.fillStyle = '#293858';
  ctx.fillRect(0, H - 40, W, 1);

  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('⎇ main*', 22, H - 15);
  ctx.fillStyle = '#4ade80';
  ctx.fillText('✓ 0 errors', 120, H - 15);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('React 19 · Three.js · Vite 6', 248, H - 15);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('UTF-8 · Ln 12, Col 28', W - 210, H - 15);

  if (dimFactor > 0.01) {
    ctx.fillStyle = `rgba(9, 12, 20, ${dimFactor * 0.58})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawBrowserOverlay(ctx, reveal, scrollProgress) {
  const W = SCREEN_TEX_WIDTH;
  const H = SCREEN_TEX_HEIGHT;
  const pad = 40;
  const winX = pad;
  const winW = W - pad * 2;
  const winH = H - pad * 2 - 12;
  const slideOffset = Math.round((1 - reveal) * 140);
  const winY = pad + 10 + slideOffset;

  ctx.save();
  // Crisp solid window entrance (eliminates ghostly double-exposure over IDE)
  ctx.globalAlpha = Math.max(0, Math.min(1, reveal * 2.2));

  drawRoundedRect(ctx, winX, winY, winW, winH, 12);
  ctx.fillStyle = '#0f1420';
  ctx.fill();
  ctx.strokeStyle = '#32405c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.clip();

  // Browser chrome bar
  const barH = 62;
  ctx.fillStyle = '#171f31';
  ctx.fillRect(winX, winY, winW, barH);
  ctx.fillStyle = '#293550';
  ctx.fillRect(winX, winY + barH - 1, winW, 1);

  ['#f87171', '#fbbf24', '#4ade80'].forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(winX + 28 + i * 22, winY + 31, 6.8, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });

  // URL bar
  const urlW = 600;
  const urlX = winX + (winW - urlW) / 2;
  drawRoundedRect(ctx, urlX, winY + 14, urlW, 34, 6);
  ctx.fillStyle = '#0e131f';
  ctx.fill();
  ctx.strokeStyle = '#2b3854';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.font = '500 17px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('https://', urlX + 108, winY + 36);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('devatlas.local/projects', urlX + 190, winY + 36);

  ctx.font = '600 14px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#4ade80';
  ctx.fillText('● LIVE', winX + winW - 94, winY + 36);

  // Viewport clip
  ctx.beginPath();
  ctx.rect(winX, winY + barH, winW, winH - barH);
  ctx.clip();

  const scrollY = Math.round(Math.max(0, Math.min(1, scrollProgress)) * 760);
  const contentX = winX + 54;
  const contentW = winW - 108;
  let y = winY + barH + 40 - scrollY;

  // --- Simulated Section 1: Colorful Hero & Metrics ---
  const heroBg = ctx.createLinearGradient(contentX, y, contentX + contentW, y + 340);
  heroBg.addColorStop(0, '#162036');
  heroBg.addColorStop(0.55, '#191d36');
  heroBg.addColorStop(1, '#142433');
  drawRoundedRect(ctx, contentX, y, contentW, 340, 10);
  ctx.fillStyle = heroBg;
  ctx.fill();
  ctx.strokeStyle = '#2e3e60';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '600 17px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('DevAtlas · Engineering Portfolio', contentX + 36, y + 48);

  ctx.font = '700 48px "Space Grotesk", -apple-system, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('Building. Learning. Engineering.', contentX + 36, y + 114);

  ctx.font = '400 22px "IBM Plex Sans", sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(
    'Live GitHub repositories, architectural case studies, and interactive 3D web systems.',
    contentX + 36,
    y + 162
  );

  const metricW = (contentW - 72 - 32) / 3;
  const metrics = [
    ['109', 'Public repositories', '#38bdf8'],
    ['15 / pg', 'Incremental pagination', '#c084fc'],
    ['60 fps', 'WebGL + GSAP scroll', '#4ade80'],
  ];
  metrics.forEach(([val, lbl, col], i) => {
    const mx = contentX + 36 + i * (metricW + 16);
    const my = y + 204;
    drawRoundedRect(ctx, mx, my, metricW, 102, 7);
    ctx.fillStyle = '#0e1320';
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.45;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.font = '700 34px "Space Grotesk", sans-serif';
    ctx.fillStyle = col;
    ctx.fillText(val, mx + 22, my + 50);
    ctx.font = '400 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(lbl, mx + 22, my + 82);
  });

  y += 380;

  // --- Simulated Section 2: Syntax-Highlighted Architecture Card ---
  drawRoundedRect(ctx, contentX, y, contentW, 330, 10);
  ctx.fillStyle = '#141b2b';
  ctx.fill();
  ctx.strokeStyle = '#293652';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '600 26px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('Predictable State & GitHub API Layer', contentX + 36, y + 52);

  ctx.font = '500 16px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('src/hooks/useProjects.js', contentX + contentW - 266, y + 50);

  drawRoundedRect(ctx, contentX + 36, y + 78, contentW - 72, 214, 8);
  ctx.fillStyle = '#0c101a';
  ctx.fill();
  ctx.strokeStyle = '#24304a';
  ctx.stroke();

  const snippet = [
    { col: '#c084fc', text: 'const [state, dispatch] = useReducer(projectReducer, initialState);' },
    { col: '#38bdf8', text: 'useEffect(() => {' },
    { col: '#cbd5e1', text: '  const controller = new AbortController();' },
    { col: '#4ade80', text: '  fetchUserRepos({ page: state.currentPage, perPage: 15, signal })' },
    { col: '#fbbf24', text: '    .then((res) => dispatch({ type: "FETCH_SUCCESS", payload: res }));' },
    { col: '#cbd5e1', text: '  return () => controller.abort();' },
    { col: '#38bdf8', text: '}, [state.currentPage]);' },
  ];
  ctx.font = '400 18px "IBM Plex Mono", monospace';
  snippet.forEach((line, idx) => {
    ctx.fillStyle = line.col;
    ctx.fillText(line.text, contentX + 58, y + 118 + idx * 27);
  });

  y += 370;

  // --- Simulated Section 3: Featured Project Cards ---
  drawRoundedRect(ctx, contentX, y, contentW, 340, 10);
  ctx.fillStyle = '#141b2b';
  ctx.fill();
  ctx.strokeStyle = '#293652';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = '600 26px "Space Grotesk", sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('Featured Engineering Case Studies', contentX + 36, y + 52);

  const cards = [
    {
      name: 'game-test',
      lang: 'JavaScript',
      color: '#fbbf24',
      bg: '#2b2414',
      desc: 'Interactive browser mechanics & real-time state loop.',
    },
    {
      name: '07-react-lesson',
      lang: 'React',
      color: '#38bdf8',
      bg: '#13273b',
      desc: 'Modular React hooks & component state composition.',
    },
    {
      name: 'SNMY',
      lang: 'Web UI',
      color: '#c084fc',
      bg: '#241838',
      desc: 'Responsive frontend project with live demo preview.',
    },
  ];
  const cardW = (contentW - 72 - 36) / 3;
  cards.forEach((card, i) => {
    const cx = contentX + 36 + i * (cardW + 18);
    const cy = y + 84;
    drawRoundedRect(ctx, cx, cy, cardW, 214, 8);
    ctx.fillStyle = '#0d121d';
    ctx.fill();
    ctx.strokeStyle = '#283550';
    ctx.stroke();

    // Tinted blueprint thumbnail
    ctx.fillStyle = card.bg;
    ctx.fillRect(cx + 1, cy + 1, cardW - 2, 78);
    ctx.strokeStyle = card.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx + cardW / 2, cy + 40, 18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(card.name, cx + 20, cy + 116);

    ctx.font = '400 16px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#a5b3c8';
    ctx.fillText(card.desc.slice(0, 32), cx + 20, cy + 148);
    ctx.fillText(card.desc.slice(32), cx + 20, cy + 170);

    ctx.beginPath();
    ctx.arc(cx + 25, cy + 195, 5, 0, Math.PI * 2);
    ctx.fillStyle = card.color;
    ctx.fill();
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = card.color;
    ctx.fillText(card.lang, cx + 38, cy + 200);
  });

  // Scrollbar track & vibrant cyan thumb
  const trackX = winX + winW - 14;
  const trackY = winY + barH + 18;
  const trackH = winH - barH - 36;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  drawRoundedRect(ctx, trackX, trackY, 6, trackH, 3);
  ctx.fill();

  const thumbH = 110;
  const thumbY = trackY + Math.round(scrollProgress * (trackH - thumbH));
  ctx.fillStyle = '#38bdf8';
  drawRoundedRect(ctx, trackX, thumbY, 6, thumbH, 3);
  ctx.fill();

  ctx.restore();
}

export function renderScreenCanvas(ctx, progress = 0) {
  const p = Math.max(0, Math.min(1, progress));
  const typingProgress = Math.max(0, Math.min(1, p / 0.46));
  const browserReveal = Math.max(0, Math.min(1, (p - 0.48) / 0.06));
  const browserScroll = Math.max(0, Math.min(1, (p - 0.54) / 0.46));

  drawEditorWorkspace(ctx, typingProgress, browserReveal);
  if (browserReveal > 0.01) {
    drawBrowserOverlay(ctx, browserReveal, browserScroll);
  }
}
