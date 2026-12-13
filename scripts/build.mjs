import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const ASSETS_DIR = path.join(ROOT, 'assets');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'profile.json'), 'utf8'));

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const shortHash = (content) =>
  crypto.createHash('sha1').update(content).digest('hex').slice(0, 7);

function wrapText(text, maxChars = 46, maxLines = 2) {
  const words = text.trim().split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  // Append any remaining words to the last line if truncated
  const usedWords = lines.join(' ').split(/\s+/).length;
  if (usedWords < words.length) {
    const rest = words.slice(usedWords).join(' ');
    const last = `${lines[lines.length - 1]} ${rest}`;
    lines[lines.length - 1] = last.length > maxChars + 4 ? `${last.slice(0, maxChars + 1)}…` : last;
  }
  return lines;
}

function renderBanner(cfg) {
  const statusText = `status: ${cfg.status}`;
  const statusWidth = Math.max(120, Math.round(statusText.length * 7.1 + 32));
  const subtitleX = 34 + statusWidth + 14;
  const webWidth = Math.max(160, Math.round(cfg.websiteLabel.length * 7.3 + 48));

  return `<svg width="840" height="196" viewBox="0 0 840 196" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow1" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(740 40) rotate(140) scale(280 180)">
      <stop offset="0%" stop-color="#f472b6" stop-opacity="0.16"/>
      <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#0f131a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(110 190) rotate(-20) scale(280 120)">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#0f131a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="accentBar" x1="0" y1="0" x2="840" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="50%" stop-color="#a78bfa"/>
      <stop offset="100%" stop-color="#f472b6"/>
    </linearGradient>
    <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#ffffff" fill-opacity="0.045"/>
    </pattern>
    <clipPath id="cardClip">
      <rect width="840" height="196" rx="14"/>
    </clipPath>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.35; }
      }
      .dot-pulse { animation: pulse 2.2s ease-in-out infinite; }
    </style>
  </defs>

  <g clip-path="url(#cardClip)">
    <rect width="840" height="196" fill="#0f131a"/>
    <rect width="840" height="196" fill="url(#dots)"/>
    <rect width="840" height="196" fill="url(#glow1)"/>
    <rect width="840" height="196" fill="url(#glow2)"/>
    <rect width="840" height="2" fill="url(#accentBar)" fill-opacity="0.85"/>

    <rect x="34" y="28" width="${statusWidth}" height="24" rx="12" fill="#f472b6" fill-opacity="0.1" stroke="#f472b6" stroke-opacity="0.32" stroke-width="1"/>
    <circle cx="48" cy="40" r="3.5" fill="#f472b6" class="dot-pulse"/>
    <text x="58" y="44" fill="#f9a8d4" font-size="11.5" font-weight="500" class="mono">${esc(statusText)}</text>

    <text x="${subtitleX}" y="44" fill="#6e7681" font-size="12" class="mono">·  ${esc(cfg.subtitle)}</text>

    <text x="34" y="99" fill="#f0f6fc" font-size="38" font-weight="700" letter-spacing="-0.8" class="sans">${esc(cfg.name)}</text>
    <text x="34" y="129" fill="#9ca3af" font-size="15" font-weight="400" class="sans">${esc(cfg.tagline)}</text>

    <rect x="34" y="148" width="${webWidth}" height="26" rx="7" fill="#161d27" stroke="#2a3444" stroke-width="1"/>
    <circle cx="49" cy="161" r="3" fill="#38bdf8"/>
    <text x="60" y="165" fill="#7dd3fc" font-size="12" font-weight="500" class="mono">${esc(cfg.websiteLabel)}</text>
    <text x="${34 + webWidth - 18}" y="165" fill="#64748b" font-size="12" class="sans">↗</text>
  </g>

  <rect x="0.5" y="0.5" width="839" height="195" rx="13.5" stroke="#262c36" stroke-width="1"/>
</svg>
`;
}

function renderCard(project, index) {
  const accent = project.accent || '#38bdf8';
  const rank = String(index + 1).padStart(2, '0');
  const lines = wrapText(project.description, 47, 2);

  let tagX = 24;
  const tagEls = (project.tags || [])
    .map((tag, i) => {
      const w = Math.max(46, Math.round(tag.length * 7.2 + 20));
      const isPrimary = i === 0;
      const rect = isPrimary
        ? `<rect x="${tagX}" y="118" width="${w}" height="23" rx="6" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.32" stroke-width="1"/>`
        : `<rect x="${tagX}" y="118" width="${w}" height="23" rx="6" fill="#1e293b" stroke="#334155" stroke-width="1"/>`;
      const fill = isPrimary ? accent : '#cbd5e1';
      const el = `${rect}\n    <text x="${tagX + 10}" y="133" fill="${fill}" font-size="11.5" class="mono">${esc(tag)}</text>`;
      tagX += w + 8;
      return el;
    })
    .join('\n\n    ');

  const descEls = lines
    .map(
      (line, i) =>
        `<text x="24" y="${71 + i * 20}" fill="#9ca3af" font-size="13.5" class="sans">${esc(line)}</text>`
    )
    .join('\n    ');

  return `<svg width="412" height="162" viewBox="0 0 412 162" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(24 18) rotate(30) scale(190 120)">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#0f131a" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="c"><rect width="412" height="162" rx="12"/></clipPath>
    <style>
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    </style>
  </defs>
  <g clip-path="url(#c)">
    <rect width="412" height="162" fill="#0f131a"/>
    <rect width="412" height="162" fill="url(#g)"/>
    <rect width="412" height="2" fill="${accent}" fill-opacity="0.7"/>

    <rect x="24" y="22" width="26" height="20" rx="5" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.35" stroke-width="1"/>
    <text x="30" y="36" fill="${accent}" font-size="11" font-weight="700" class="mono">${rank}</text>
    <text x="60" y="37" fill="#f0f6fc" font-size="17" font-weight="700" class="sans">${esc(project.name)}</text>
    <text x="380" y="37" fill="#64748b" font-size="15" class="sans">↗</text>

    ${descEls}

    ${tagEls}
  </g>
  <rect x="0.5" y="0.5" width="411" height="161" rx="11.5" stroke="#262c36" stroke-width="1"/>
</svg>
`;
}

// Recreate assets dir cleanly (automatic cache-busting via content hash)
fs.rmSync(ASSETS_DIR, { recursive: true, force: true });
fs.mkdirSync(ASSETS_DIR, { recursive: true });

const bannerSvg = renderBanner(config);
const bannerFile = `assets/banner-${shortHash(bannerSvg)}.svg`;
fs.writeFileSync(path.join(ROOT, bannerFile), bannerSvg);

const cardFiles = config.projects.map((p, idx) => {
  const svg = renderCard(p, idx);
  const slug = p.name.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  const file = `assets/card-${idx + 1}-${slug}-${shortHash(svg)}.svg`;
  fs.writeFileSync(path.join(ROOT, file), svg);
  return { ...p, file };
});

// Group cards into pairs for clean 2-column layout
const rows = [];
for (let i = 0; i < cardFiles.length; i += 2) {
  const pair = cardFiles
    .slice(i, i + 2)
    .map((c) => `  <a href="${c.repo}"><img src="${c.file}" width="49%" alt="${esc(c.name)}" /></a>`)
    .join('\n');
  rows.push(pair);
}

const readme = `<!-- Auto-generated from profile.json — edit profile.json to update! -->
<p align="center">
  <a href="${config.website}">
    <img src="${bannerFile}" width="100%" alt="${esc(config.name)}" />
  </a>
</p>

<br/>

<p align="center">
  <sub><b>CURRENTLY MESSING AROUND WITH</b></sub>
</p>

<p align="center">
${rows.join('\n  <br/>\n')}
</p>

<br/>

<p align="center">
  <sub><b>TOOLS I USUALLY REACH FOR</b></sub>
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=${config.skills}&theme=dark" height="40" alt="Tech Stack" />
</p>

<br/>

---

<p align="center">
  <sub>${esc(config.footerText)} <a href="${config.website}">${esc(config.websiteLabel)}</a></sub>
</p>
`;

fs.writeFileSync(path.join(ROOT, 'README.md'), readme);
console.log(`Generated ${bannerFile} + ${cardFiles.length} project cards + README.md`);
