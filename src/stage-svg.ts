function buildFairyLights(
  idPrefix: string,
  points: Array<[number, number]>,
  colors: string[],
  radius = 5.5,
): string {
  const pathD = points
    .map(([x, y], i) => (i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`))
    .join(' ');
  const bulbs = points
    .map(([x, y], i) => {
      const color = colors[i % colors.length];
      return `
        <g class="fairy-bulb" data-idx="${i}" data-color="${color}" transform="translate(${x}, ${y})">
          <circle class="bulb-glow" r="${radius * 2.4}" fill="${color}" opacity="0.35" />
          <rect x="-2.2" y="-5" width="4.4" height="4.5" rx="1" fill="#1d2b22" />
          <circle class="bulb-core" cy="3" r="${radius}" fill="${color}" stroke="#190e14" stroke-width="1.2" />
          <circle cx="-1.5" cy="1.5" r="${radius * 0.3}" fill="#ffffff" opacity="0.75" />
        </g>`;
    })
    .join('');
  return `<g id="${idPrefix}">
    <path d="${pathD}" fill="none" stroke="#182d1f" stroke-width="2.5" stroke-linecap="round" />
    ${bulbs}
  </g>`;
}

function buildGarlandArc(x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, count: number): string {
  const parts: string[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const inv = 1 - t;
    const x = inv * inv * x1 + 2 * inv * t * cx + t * t * x2;
    const y = inv * inv * y1 + 2 * inv * t * cy + t * t * y2;
    const r = 13 + (i % 2) * 4;
    const fill = i % 3 === 0 ? '#11613c' : i % 3 === 1 ? '#0c4b2e' : '#18754a';
    parts.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#082a1a" stroke-width="1.8" />`);
  }
  // Tinsel shimmer ribbon
  parts.push(
    `<path d="M ${x1} ${y1} Q ${cx} ${cy + 5} ${x2} ${y2}" fill="none" stroke="#ffe58c" stroke-width="3" stroke-dasharray="6 7" opacity="0.85" />`,
  );
  // Ornaments & holly berries along arc
  const ornamentColors = ['#e6263f', '#f5c84c', '#22d3ee', '#ff477e', '#ffffff'];
  for (let i = 1; i < count; i += 3) {
    const t = i / count;
    const inv = 1 - t;
    const x = inv * inv * x1 + 2 * inv * t * cx + t * t * x2;
    const y = inv * inv * y1 + 2 * inv * t * cy + t * t * y2 + 12;
    const c = ornamentColors[i % ornamentColors.length];
    parts.push(`
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
        <circle r="7.5" fill="${c}" stroke="#1a0b12" stroke-width="1.6" />
        <circle cx="-2.2" cy="-2.2" r="2.2" fill="#fff" opacity="0.7" />
      </g>
    `);
  }
  return parts.join('');
}

function buildChristmasTree(x: number, y: number, scale = 1): string {
  return `
    <g transform="translate(${x}, ${y}) scale(${scale})">
      <rect x="-13" y="135" width="26" height="34" rx="3" fill="#5e3419" stroke="#1b0e08" stroke-width="2.5" />
      <polygon points="0,-60 -66,35 66,35" fill="#0d5736" stroke="#072719" stroke-width="3" stroke-linejoin="round" />
      <polygon points="0,-15 -78,86 78,86" fill="#0f643e" stroke="#072719" stroke-width="3" stroke-linejoin="round" />
      <polygon points="0,30 -90,142 90,142" fill="#127247" stroke="#072719" stroke-width="3" stroke-linejoin="round" />
      <!-- Tinsel swags -->
      <path d="M -38 14 Q 0 32 38 14" fill="none" stroke="#ffd966" stroke-width="4" stroke-dasharray="5 5" stroke-linecap="round" />
      <path d="M -56 64 Q 0 88 56 64" fill="none" stroke="#ff6699" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round" />
      <path d="M -70 118 Q 0 144 70 118" fill="none" stroke="#ffd966" stroke-width="4.5" stroke-dasharray="6 5" stroke-linecap="round" />
      <!-- Baubles -->
      <circle cx="-22" cy="18" r="6.5" fill="#ff2a55" stroke="#18080e" stroke-width="1.6" />
      <circle cx="24" cy="24" r="6" fill="#22f3e6" stroke="#18080e" stroke-width="1.6" />
      <circle cx="-38" cy="68" r="7" fill="#f5c84c" stroke="#18080e" stroke-width="1.6" />
      <circle cx="8" cy="62" r="6.5" fill="#ff2a55" stroke="#18080e" stroke-width="1.6" />
      <circle cx="42" cy="76" r="7" fill="#ffffff" stroke="#18080e" stroke-width="1.6" />
      <circle cx="-48" cy="122" r="7.5" fill="#22f3e6" stroke="#18080e" stroke-width="1.6" />
      <circle cx="-4" cy="116" r="7.5" fill="#f5c84c" stroke="#18080e" stroke-width="1.6" />
      <circle cx="48" cy="124" r="7.5" fill="#ff2a55" stroke="#18080e" stroke-width="1.6" />
      <!-- Star topper -->
      <polygon points="0,-84 6,-68 23,-68 9,-58 14,-42 0,-52 -14,-42 -9,-58 -23,-68 -6,-68"
        fill="#ffe266" stroke="#854d06" stroke-width="2" />
    </g>
  `;
}

function buildAmpStack(idPrefix: string, x: number, y: number, showNoBikeSticker: boolean): string {
  return `
    <g transform="translate(${x}, ${y})">
      <!-- Bottom 4x12 Cabinet -->
      <rect x="-56" y="0" width="112" height="106" rx="6" fill="#1d1a26" stroke="#09070d" stroke-width="3.2" />
      <rect x="-48" y="8" width="96" height="90" rx="4" fill="#2c2738" stroke="#110e17" stroke-width="2" />
      <g id="${idPrefix}-cone-1" transform="translate(-23, 32)">
        <circle r="19" fill="#16141d" stroke="#3c374b" stroke-width="2" />
        <circle r="7" fill="#2c2938" />
      </g>
      <g id="${idPrefix}-cone-2" transform="translate(23, 32)">
        <circle r="19" fill="#16141d" stroke="#3c374b" stroke-width="2" />
        <circle r="7" fill="#2c2938" />
      </g>
      <g id="${idPrefix}-cone-3" transform="translate(-23, 74)">
        <circle r="19" fill="#16141d" stroke="#3c374b" stroke-width="2" />
        <circle r="7" fill="#2c2938" />
      </g>
      <g id="${idPrefix}-cone-4" transform="translate(23, 74)">
        <circle r="19" fill="#16141d" stroke="#3c374b" stroke-width="2" />
        <circle r="7" fill="#2c2938" />
      </g>
      <!-- Amp Head -->
      <rect x="-52" y="-36" width="104" height="36" rx="5" fill="#1a1722" stroke="#09070d" stroke-width="3" />
      <rect x="-44" y="-26" width="88" height="16" rx="2" fill="#d9a536" stroke="#422c07" stroke-width="1.5" />
      <circle cx="-32" cy="-18" r="3" fill="#18121c" />
      <circle cx="-20" cy="-18" r="3" fill="#18121c" />
      <circle cx="-8" cy="-18" r="3" fill="#18121c" />
      <circle cx="4" cy="-18" r="3" fill="#18121c" />
      <circle cx="28" cy="-18" r="4" fill="#ff2a4b" />
      <!-- Christmas Wreath on cab -->
      <g transform="translate(0, 52)">
        <circle r="22" fill="none" stroke="#11693f" stroke-width="9" stroke-dasharray="10 4" />
        <circle r="22" fill="none" stroke="#1a8a55" stroke-width="5" stroke-dasharray="7 7" />
        <circle cx="-14" cy="-14" r="3.5" fill="#ff2a55" />
        <circle cx="15" cy="-12" r="3.5" fill="#f5c84c" />
        <circle cx="14" cy="14" r="3.5" fill="#ff2a55" />
        <circle cx="-15" cy="13" r="3.5" fill="#f5c84c" />
        <path d="M -8 -20 L 0 -13 L 8 -20 L 5 -27 L -5 -27 Z" fill="#d61c34" stroke="#42060e" stroke-width="1.4" />
      </g>
      ${
        showNoBikeSticker
          ? `
        <g transform="translate(36, 92) rotate(-10)">
          <circle r="16" fill="#fff6e0" stroke="#d91c34" stroke-width="4" />
          <circle cx="-6" cy="3" r="4.5" fill="none" stroke="#1b1420" stroke-width="1.8" />
          <circle cx="6" cy="3" r="4.5" fill="none" stroke="#1b1420" stroke-width="1.8" />
          <path d="M -6 3 L 0 -4 L 6 3 M 0 -4 L -4 -6" fill="none" stroke="#1b1420" stroke-width="1.8" />
          <line x1="-11" y1="-11" x2="11" y2="11" stroke="#d91c34" stroke-width="4" />
        </g>`
          : ''
      }
    </g>
  `;
}

function buildVelvetCurtain(side: 'left' | 'right'): string {
  const isLeft = side === 'left';
  const startX = isLeft ? 0 : 640;
  const pleats = 8;
  const pleatW = 640 / pleats;
  const folds: string[] = [];
  for (let i = 0; i < pleats; i++) {
    const x = startX + i * pleatW;
    folds.push(`
      <rect x="${x}" y="58" width="${pleatW + 1}" height="568" fill="url(#curtainPleatGrad)" />
      <rect x="${x + pleatW * 0.72}" y="58" width="${pleatW * 0.28}" height="568" fill="#3a040c" opacity="0.52" />
      <rect x="${x + pleatW * 0.2}" y="58" width="${pleatW * 0.16}" height="568" fill="#d92b46" opacity="0.28" />
    `);
  }
  // Golden tassel fringe along the bottom
  const fringeX = isLeft ? 0 : 640;
  return `
    <g id="curtain-${side}">
      ${folds.join('')}
      <!-- Bottom gold fringe trim -->
      <rect x="${fringeX}" y="612" width="640" height="10" fill="#d9a12b" stroke="#614006" stroke-width="1.5" />
      <rect x="${fringeX}" y="622" width="640" height="9" fill="url(#fringePattern)" />
      <!-- Center seam dark edge -->
      <rect x="${isLeft ? 632 : 640}" y="58" width="8" height="572" fill="#2a0308" opacity="0.7" />
    </g>
  `;
}

function buildCrowdSilhouettes(): string {
  const people = [
    { x: 95, h: 46, hat: true, horns: false },
    { x: 165, h: 52, hat: false, horns: true },
    { x: 245, h: 44, hat: true, horns: true },
    { x: 330, h: 49, hat: false, horns: false },
    { x: 425, h: 45, hat: true, horns: true },
    { x: 525, h: 42, hat: false, horns: true },
    { x: 755, h: 43, hat: true, horns: true },
    { x: 855, h: 48, hat: false, horns: false },
    { x: 945, h: 46, hat: true, horns: true },
    { x: 1035, h: 51, hat: false, horns: true },
    { x: 1118, h: 45, hat: true, horns: false },
    { x: 1188, h: 48, hat: true, horns: true },
  ];
  return people
    .map(
      (p, idx) => `
      <g class="crowd-member" data-idx="${idx}" transform="translate(${p.x}, ${720 - p.h})">
        <path d="M -34 62 Q -32 18 0 16 Q 32 18 34 62 Z" fill="#0d0815" />
        <circle cx="0" cy="4" r="18" fill="#0d0815" />
        ${
          p.hat
            ? `<path d="M -16 -5 Q -2 -34 17 -16 L 14 -4 Z" fill="#a8162a" />
               <ellipse cx="0" cy="-4" rx="18" ry="4.5" fill="#e8dfd2" />
               <circle cx="18" cy="-16" r="4.5" fill="#e8dfd2" />`
            : ''
        }
        ${
          p.horns
            ? `<g class="rock-hand" transform="translate(${idx % 2 === 0 ? 22 : -22}, -10)">
                 <rect x="-4" y="0" width="8" height="24" rx="4" fill="#0d0815" />
                 <path d="M -5 2 L -8 -11 M 5 2 L 8 -11" stroke="#0d0815" stroke-width="3.5" stroke-linecap="round" />
               </g>`
            : ''
        }
      </g>`,
    )
    .join('');
}

export function buildStageSVG(): string {
  const starPositions: Array<[number, number, number]> = [
    [130, 145, 2.2], [210, 128, 1.8], [295, 165, 2.4], [385, 132, 1.7],
    [465, 180, 2.1], [545, 135, 1.5], [735, 140, 2.2], [815, 175, 1.9],
    [895, 132, 2.5], [1085, 152, 2.0], [1155, 190, 1.6], [190, 225, 1.6],
    [340, 240, 2.0], [875, 225, 1.8], [1090, 245, 2.2], [510, 255, 1.5],
  ];

  const stars = starPositions
    .map(
      ([x, y, r], i) =>
        `<circle class="bg-star" data-idx="${i}" cx="${x}" cy="${y}" r="${r}" fill="#fff6d6" opacity="0.82" />`,
    )
    .join('');

  const trussLights = buildFairyLights(
    'stage-string-lights',
    [
      [140, 145], [220, 168], [300, 184], [380, 192], [460, 194],
      [820, 194], [900, 192], [980, 184], [1060, 168], [1140, 145],
    ],
    ['#ff3355', '#ffd23f', '#25e88a', '#35dcff', '#ff5cc8'],
    5.5,
  );

  const valanceLights = buildFairyLights(
    'valance-lights',
    [
      [75, 76], [150, 92], [225, 97], [300, 86], [375, 74],
      [455, 88], [535, 96], [640, 98], [745, 96], [825, 88],
      [905, 74], [980, 86], [1055, 97], [1130, 92], [1205, 76],
    ],
    ['#ffd23f', '#ff2e55', '#28e88c', '#3ae0ff'],
    5.2,
  );

  return `
  <svg class="stage-svg" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Christmas Punk Rock Pelican Stage Show">
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#070a1e" />
        <stop offset="55%" stop-color="#141338" />
        <stop offset="100%" stop-color="#2b1236" />
      </linearGradient>

      <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff8d6" stop-opacity="0.95" />
        <stop offset="45%" stop-color="#ffe799" stop-opacity="0.45" />
        <stop offset="100%" stop-color="#ffe799" stop-opacity="0" />
      </radialGradient>

      <linearGradient id="stageFloorGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#351b1a" />
        <stop offset="55%" stop-color="#4e261f" />
        <stop offset="100%" stop-color="#271211" />
      </linearGradient>

      <linearGradient id="apronGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5a2c22" />
        <stop offset="65%" stop-color="#3b1b17" />
        <stop offset="100%" stop-color="#1d0b0d" />
      </linearGradient>

      <linearGradient id="curtainPleatGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#5d0713" />
        <stop offset="32%" stop-color="#a81327" />
        <stop offset="58%" stop-color="#870d1e" />
        <stop offset="100%" stop-color="#47050d" />
      </linearGradient>

      <linearGradient id="prosceniumGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#21080f" />
        <stop offset="50%" stop-color="#41111e" />
        <stop offset="100%" stop-color="#1b060c" />
      </linearGradient>

      <pattern id="fringePattern" width="10" height="9" patternUnits="userSpaceOnUse">
        <line x1="2" y1="0" x2="2" y2="9" stroke="#f5c84c" stroke-width="2.2" />
        <line x1="7" y1="0" x2="7" y2="9" stroke="#c78b18" stroke-width="2.2" />
      </pattern>

      <pattern id="candyCane" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect width="12" height="12" fill="#fff7ee" />
        <rect width="6" height="12" fill="#dc1c34" />
      </pattern>

      <linearGradient id="pelicanBodyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fffdf8" />
        <stop offset="70%" stop-color="#f3ead9" />
        <stop offset="100%" stop-color="#d8ccb7" />
      </linearGradient>

      <linearGradient id="beakGrad" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stop-color="#ffba33" />
        <stop offset="65%" stop-color="#ff8c1a" />
        <stop offset="100%" stop-color="#e35d0e" />
      </linearGradient>

      <linearGradient id="pouchGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ff9924" />
        <stop offset="100%" stop-color="#d94916" />
      </linearGradient>

      <linearGradient id="sharkSkin" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7c98b3" />
        <stop offset="55%" stop-color="#53728f" />
        <stop offset="100%" stop-color="#364f69" />
      </linearGradient>

      <linearGradient id="octoGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c84cff" />
        <stop offset="60%" stop-color="#8b29cf" />
        <stop offset="100%" stop-color="#5b1494" />
      </linearGradient>

      <linearGradient id="crabGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ff5442" />
        <stop offset="65%" stop-color="#db2525" />
        <stop offset="100%" stop-color="#96131c" />
      </linearGradient>

      <filter id="neonGlow" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <clipPath id="stageInnerClip">
        <rect x="44" y="56" width="1192" height="585" />
      </clipPath>
    </defs>

    <!-- ===================================================== -->
    <!-- LAYER 1: BACKSTAGE / CONCERT STAGE (BEHIND CURTAINS)  -->
    <!-- ===================================================== -->
    <g id="concert-stage" clip-path="url(#stageInnerClip)">
      <!-- Midnight Winter Sky -->
      <rect x="40" y="50" width="1200" height="470" fill="url(#skyGrad)" />
      ${stars}

      <!-- Full Winter Moon (for the pelican fly-away!) -->
      <g id="winter-moon" transform="translate(1015, 175)">
        <circle r="92" fill="url(#moonGlow)" />
        <circle r="44" fill="#fff7d6" stroke="#f5d982" stroke-width="2" />
        <circle cx="-13" cy="-9" r="9" fill="#ebda9f" opacity="0.55" />
        <circle cx="14" cy="12" r="12" fill="#ebda9f" opacity="0.45" />
        <circle cx="8" cy="-16" r="5" fill="#ebda9f" opacity="0.5" />
      </g>

      <!-- Distant snowy bay & festive skyline silhouette -->
      <path d="M 40 460 L 120 420 L 210 442 L 320 405 L 440 438 L 570 412 L 690 435 L 820 402 L 950 436 L 1090 412 L 1240 445 L 1240 515 L 40 515 Z"
        fill="#131630" opacity="0.88" />
      <path d="M 40 478 Q 220 462 420 482 T 860 476 T 1240 480 L 1240 520 L 40 520 Z" fill="#1d2342" />

      <!-- Overhead Lighting Truss -->
      <g id="lighting-truss">
        <rect x="52" y="102" width="1176" height="16" fill="#181722" stroke="#3c3a4f" stroke-width="2" />
        <path d="M 60 118 L 85 102 L 110 118 L 135 102 L 160 118 L 185 102 L 210 118 L 235 102 L 260 118 L 285 102 L 310 118 L 335 102 L 360 118 L 385 102 L 410 118 L 435 102 L 460 118 L 485 102 L 510 118 L 535 102 L 560 118 L 585 102 L 610 118 L 635 102 L 660 118 L 685 102 L 710 118 L 735 102 L 760 118 L 785 102 L 810 118 L 835 102 L 860 118 L 885 102 L 910 118 L 935 102 L 960 118 L 985 102 L 1010 118 L 1035 102 L 1060 118 L 1085 102 L 1110 118 L 1135 102 L 1160 118 L 1185 102 L 1210 118"
          fill="none" stroke="#47445e" stroke-width="1.8" />
        <!-- 4 Stage Spotlight Cans -->
        <g transform="translate(245, 118)"><rect x="-12" y="0" width="24" height="16" rx="4" fill="#272536" stroke="#0d0c14" stroke-width="2" /><ellipse cx="0" cy="16" rx="9" ry="4" fill="#ff477e" /></g>
        <g transform="translate(475, 114)"><rect x="-12" y="0" width="24" height="16" rx="4" fill="#272536" stroke="#0d0c14" stroke-width="2" /><ellipse cx="0" cy="16" rx="9" ry="4" fill="#28e88c" /></g>
        <g transform="translate(805, 114)"><rect x="-12" y="0" width="24" height="16" rx="4" fill="#272536" stroke="#0d0c14" stroke-width="2" /><ellipse cx="0" cy="16" rx="9" ry="4" fill="#ffd23f" /></g>
        <g transform="translate(1035, 118)"><rect x="-12" y="0" width="24" height="16" rx="4" fill="#272536" stroke="#0d0c14" stroke-width="2" /><ellipse cx="0" cy="16" rx="9" ry="4" fill="#35dcff" /></g>
      </g>

      ${trussLights}

      <!-- Neon Holiday Punk Marquee Sign -->
      <g id="neon-marquee" transform="translate(640, 174)">
        <line x1="-145" y1="-56" x2="-145" y2="-28" stroke="#4a4663" stroke-width="3" />
        <line x1="145" y1="-56" x2="145" y2="-28" stroke="#4a4663" stroke-width="3" />
        <rect x="-185" y="-32" width="370" height="64" rx="12" fill="#180a1c" stroke="#f5c84c" stroke-width="4" />
        <rect x="-176" y="-24" width="352" height="48" rx="8" fill="#270a24" stroke="#ff2a6d" stroke-width="2.5" filter="url(#neonGlow)" />
        <text x="0" y="9" text-anchor="middle" font-family="'Impact', 'Arial Black', sans-serif" font-size="34" letter-spacing="3" fill="#fff5df" stroke="#ff2a6d" stroke-width="1.2" filter="url(#neonGlow)">★ NO MORE BIKES! ★</text>
        <!-- Holly corners on sign -->
        <g transform="translate(-178, -28)">
          <ellipse cx="-6" cy="0" rx="10" ry="5" transform="rotate(-25)" fill="#13854d" stroke="#072b19" stroke-width="1.5" />
          <ellipse cx="6" cy="-4" rx="10" ry="5" transform="rotate(20)" fill="#169959" stroke="#072b19" stroke-width="1.5" />
          <circle cx="0" cy="2" r="4" fill="#ff2442" />
          <circle cx="5" cy="5" r="3.5" fill="#ff2442" />
        </g>
        <g transform="translate(178, -28) scale(-1, 1)">
          <ellipse cx="-6" cy="0" rx="10" ry="5" transform="rotate(-25)" fill="#13854d" stroke="#072b19" stroke-width="1.5" />
          <ellipse cx="6" cy="-4" rx="10" ry="5" transform="rotate(20)" fill="#169959" stroke="#072b19" stroke-width="1.5" />
          <circle cx="0" cy="2" r="4" fill="#ff2442" />
          <circle cx="5" cy="5" r="3.5" fill="#ff2442" />
        </g>
      </g>

      <!-- Main Stage Timber Floor -->
      <polygon points="40,505 1240,505 1240,636 40,636" fill="url(#stageFloorGrad)" />
      <!-- Floorboard perspective lines -->
      <g stroke="#1b0b0b" stroke-width="2" opacity="0.55">
        <line x1="160" y1="505" x2="60" y2="636" />
        <line x1="300" y1="505" x2="225" y2="636" />
        <line x1="450" y1="505" x2="410" y2="636" />
        <line x1="640" y1="505" x2="640" y2="636" />
        <line x1="830" y1="505" x2="870" y2="636" />
        <line x1="980" y1="505" x2="1055" y2="636" />
        <line x1="1120" y1="505" x2="1220" y2="636" />
        <line x1="40" y1="548" x2="1240" y2="548" />
        <line x1="40" y1="590" x2="1240" y2="590" />
      </g>

      <!-- Stage Floor Spotlight Reflection Pools -->
      <ellipse id="pool-left" cx="340" cy="565" rx="135" ry="28" fill="#ff2a6d" opacity="0.22" />
      <ellipse id="pool-center" cx="640" cy="575" rx="165" ry="34" fill="#ffd23f" opacity="0.25" />
      <ellipse id="pool-right" cx="945" cy="565" rx="135" ry="28" fill="#22f3e6" opacity="0.22" />

      <!-- Christmas Trees & Amp Stacks -->
      ${buildChristmasTree(118, 365, 0.92)}
      ${buildChristmasTree(1162, 365, 0.92)}
      ${buildAmpStack('amp-l', 216, 412, true)}
      ${buildAmpStack('amp-r', 1064, 412, false)}

      <!-- Discarded Upside-Down Broken Bike leaned against left amp! -->
      <g id="smashed-bike" transform="translate(152, 505) rotate(168) scale(0.58)">
        <circle cx="-48" cy="0" r="32" fill="none" stroke="#18121c" stroke-width="7" />
        <circle cx="-48" cy="0" r="28" fill="none" stroke="#d9dce3" stroke-width="2" />
        <circle cx="48" cy="-8" r="30" fill="none" stroke="#18121c" stroke-width="7" />
        <path d="M -48 0 L -8 -26 L 38 -20 L 48 -8 M -8 -26 L 0 8 L -48 0 M 38 -20 L 46 -42"
          fill="none" stroke="#d91e36" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
      </g>

      <!-- ===================================================== -->
      <!-- BAND MEMBER 1: OCTOPUS ON DRUMS (CENTER-BACK RISER)   -->
      <!-- ===================================================== -->
      <g id="drum-riser" transform="translate(640, 428)">
        <rect x="-150" y="0" width="300" height="66" rx="6" fill="#25182e" stroke="#0d0812" stroke-width="3" />
        <rect x="-150" y="0" width="300" height="12" fill="#d9a12b" stroke="#0d0812" stroke-width="2" />
        <!-- Tinsel on riser -->
        <path d="M -144 16 Q -95 34 -48 16 T 48 16 T 144 16" fill="none" stroke="#28e88c" stroke-width="6" stroke-linecap="round" />
        <path d="M -144 16 Q -95 34 -48 16 T 48 16 T 144 16" fill="none" stroke="#ffe58c" stroke-width="2.5" stroke-dasharray="5 6" />
      </g>

      <g id="band-octopus" transform="translate(640, 338)">
        <!-- Back tentacles holding sticks -->
        <g id="octo-arm-1" transform="translate(-45, 22)">
          <path d="M 0 0 Q -48 -18 -78 -42" fill="none" stroke="#7c22bd" stroke-width="16" stroke-linecap="round" />
          <path d="M 0 0 Q -48 -18 -78 -42" fill="none" stroke="#24073b" stroke-width="19" stroke-linecap="round" opacity="0.25" />
          <line x1="-75" y1="-40" x2="-106" y2="-68" stroke="#f2cf8d" stroke-width="5" stroke-linecap="round" />
          <circle cx="-107" cy="-69" r="4" fill="#ffe799" />
        </g>
        <g id="octo-arm-2" transform="translate(45, 22)">
          <path d="M 0 0 Q 48 -18 78 -42" fill="none" stroke="#7c22bd" stroke-width="16" stroke-linecap="round" />
          <line x1="75" y1="-40" x2="106" y2="-68" stroke="#f2cf8d" stroke-width="5" stroke-linecap="round" />
          <circle cx="107" cy="-69" r="4" fill="#ffe799" />
        </g>
        <g id="octo-arm-3" transform="translate(-42, 42)">
          <path d="M 0 0 Q -46 12 -74 28" fill="none" stroke="#9932e0" stroke-width="16" stroke-linecap="round" />
          <line x1="-72" y1="26" x2="-96" y2="5" stroke="#f2cf8d" stroke-width="5" stroke-linecap="round" />
          <circle cx="-97" cy="4" r="3.8" fill="#ffe799" />
        </g>
        <g id="octo-arm-4" transform="translate(42, 42)">
          <path d="M 0 0 Q 46 12 74 28" fill="none" stroke="#9932e0" stroke-width="16" stroke-linecap="round" />
          <line x1="72" y1="26" x2="96" y2="5" stroke="#f2cf8d" stroke-width="5" stroke-linecap="round" />
          <circle cx="97" cy="4" r="3.8" fill="#ffe799" />
        </g>
        <g id="octo-arm-5" transform="translate(-26, 52)">
          <path d="M 0 0 Q -25 22 -42 36" fill="none" stroke="#ae47f5" stroke-width="15" stroke-linecap="round" />
          <line x1="-40" y1="34" x2="-22" y2="56" stroke="#f2cf8d" stroke-width="5" stroke-linecap="round" />
        </g>
        <g id="octo-arm-6" transform="translate(26, 52)">
          <path d="M 0 0 Q 25 22 42 36" fill="none" stroke="#ae47f5" stroke-width="15" stroke-linecap="round" />
          <line x1="40" y1="34" x2="22" y2="56" stroke="#f2cf8d" stroke-width="5" stroke-linecap="round" />
        </g>

        <!-- Octopus Head / Mantle -->
        <g id="octo-head">
          <path d="M -46 30 C -58 -25 -34 -68 0 -68 C 34 -68 58 -25 46 30 C 36 52 -36 52 -46 30 Z"
            fill="url(#octoGrad)" stroke="#1b062b" stroke-width="3.5" />
          <!-- Suction spots -->
          <circle cx="-26" cy="-22" r="6" fill="#df8aff" opacity="0.45" />
          <circle cx="24" cy="-32" r="5" fill="#df8aff" opacity="0.45" />
          <circle cx="31" cy="-12" r="4" fill="#df8aff" opacity="0.4" />
          <!-- Fierce Punk Eyes -->
          <ellipse cx="-18" cy="4" rx="11" ry="12" fill="#fff7dc" stroke="#1b062b" stroke-width="2.5" />
          <ellipse cx="18" cy="4" rx="11" ry="12" fill="#fff7dc" stroke="#1b062b" stroke-width="2.5" />
          <circle cx="-15" cy="5" r="4.5" fill="#13081c" />
          <circle cx="15" cy="5" r="4.5" fill="#13081c" />
          <circle cx="-17" cy="3" r="1.7" fill="#fff" />
          <circle cx="13" cy="3" r="1.7" fill="#fff" />
          <!-- Angry eyebrows -->
          <path d="M -31 -10 L -6 -2" stroke="#1b062b" stroke-width="5" stroke-linecap="round" />
          <path d="M 31 -10 L 6 -2" stroke="#1b062b" stroke-width="5" stroke-linecap="round" />
          <!-- Shouting punk grin -->
          <path d="M -14 24 Q 0 36 14 24 Q 0 28 -14 24 Z" fill="#2c0521" stroke="#1b062b" stroke-width="2.2" />
          <!-- Santa Hat -->
          <g transform="translate(2, -52) rotate(8)">
            <path d="M -34 8 C -26 -38 22 -48 44 -14 C 30 -18 22 -8 28 8 Z" fill="#d91c34" stroke="#24050b" stroke-width="3" />
            <ellipse cx="0" cy="10" rx="37" ry="10" fill="#fff9ef" stroke="#24050b" stroke-width="2.6" />
            <circle cx="46" cy="-12" r="9.5" fill="#fff9ef" stroke="#24050b" stroke-width="2.4" />
          </g>
        </g>

        <!-- Drum Kit in front of Octopus -->
        <g id="drum-kit" transform="translate(0, 68)">
          <!-- Cymbal Stands -->
          <line x1="-116" y1="-64" x2="-116" y2="42" stroke="#b8c4d4" stroke-width="4" />
          <line x1="116" y1="-64" x2="116" y2="42" stroke="#b8c4d4" stroke-width="4" />
          <line x1="-88" y1="-12" x2="-88" y2="42" stroke="#b8c4d4" stroke-width="3.5" />

          <!-- Left Crash Cymbal -->
          <g id="cymbal-left" transform="translate(-116, -64)">
            <ellipse cx="0" cy="0" rx="38" ry="9" fill="#f7cf54" stroke="#664807" stroke-width="2.4" />
            <ellipse cx="0" cy="-2" rx="11" ry="3.5" fill="#fff2a6" />
            <!-- Little red bow on stand -->
            <path d="M -9 14 L 0 9 L 9 14 L 7 20 L 0 15 L -7 20 Z" fill="#e61c34" stroke="#42060d" stroke-width="1.4" />
          </g>

          <!-- Right Crash Cymbal -->
          <g id="cymbal-right" transform="translate(116, -64)">
            <ellipse cx="0" cy="0" rx="38" ry="9" fill="#f7cf54" stroke="#664807" stroke-width="2.4" />
            <ellipse cx="0" cy="-2" rx="11" ry="3.5" fill="#fff2a6" />
            <path d="M -9 14 L 0 9 L 9 14 L 7 20 L 0 15 L -7 20 Z" fill="#e61c34" stroke="#42060d" stroke-width="1.4" />
          </g>

          <!-- Hi-hat -->
          <g id="cymbal-hihat" transform="translate(-88, -14)">
            <ellipse cx="0" cy="4" rx="26" ry="6.5" fill="#d9ad36" stroke="#5e4106" stroke-width="2" />
            <ellipse cx="0" cy="-2" rx="26" ry="6.5" fill="#fae078" stroke="#5e4106" stroke-width="2" />
          </g>

          <!-- Rack Toms & Snare -->
          <g id="tom-left" transform="translate(-44, -8)">
            <rect x="-22" y="-14" width="44" height="28" rx="6" fill="#c9182f" stroke="#1e070c" stroke-width="2.6" />
            <ellipse cx="0" cy="-14" rx="22" ry="6.5" fill="#f8f2e4" stroke="#1e070c" stroke-width="2.2" />
          </g>
          <g id="tom-right" transform="translate(44, -8)">
            <rect x="-22" y="-14" width="44" height="28" rx="6" fill="#c9182f" stroke="#1e070c" stroke-width="2.6" />
            <ellipse cx="0" cy="-14" rx="22" ry="6.5" fill="#f8f2e4" stroke="#1e070c" stroke-width="2.2" />
          </g>
          <g id="drum-snare" transform="translate(-76, 18)">
            <rect x="-22" y="-10" width="44" height="20" rx="4" fill="#d9dfe8" stroke="#1b1824" stroke-width="2.4" />
            <ellipse cx="0" cy="-10" rx="22" ry="6" fill="#ffffff" stroke="#1b1824" stroke-width="2" />
          </g>
          <g id="drum-floor" transform="translate(82, 18)">
            <rect x="-24" y="-16" width="48" height="36" rx="5" fill="#c9182f" stroke="#1e070c" stroke-width="2.6" />
            <ellipse cx="0" cy="-16" rx="24" ry="7" fill="#f8f2e4" stroke="#1e070c" stroke-width="2.2" />
          </g>

          <!-- Big Kick Drum -->
          <g id="kick-drum" transform="translate(0, 26)">
            <circle r="44" fill="#b8162b" stroke="#1a060a" stroke-width="3.5" />
            <circle r="37" fill="#fff7e6" stroke="#d9a12b" stroke-width="3.5" />
            <!-- Festive punk wreath emblem on drumhead -->
            <circle r="24" fill="none" stroke="#127545" stroke-width="6" stroke-dasharray="8 4" />
            <text x="0" y="-2" text-anchor="middle" font-family="'Impact', sans-serif" font-size="13" fill="#c9182f">XMAS</text>
            <text x="0" y="13" text-anchor="middle" font-family="'Impact', sans-serif" font-size="14" fill="#18121e">PUNK</text>
          </g>
        </g>
      </g>

      <!-- ===================================================== -->
      <!-- BAND MEMBER 2: SHARK ON LEAD GUITAR (STAGE LEFT)      -->
      <!-- ===================================================== -->
      <g id="band-shark" transform="translate(345, 495)">
        <!-- Ground shadow -->
        <ellipse cx="0" cy="72" rx="64" ry="15" fill="#0d050c" opacity="0.52" />
        <g id="shark-rig">
          <!-- Tail Fin Legs -->
          <path d="M -22 32 L -46 68 L -14 58 L 0 70 L 18 58 L 44 68 L 22 32 Z" fill="#46637f" stroke="#101824" stroke-width="3.2" stroke-linejoin="round" />

          <!-- Dorsal Fin behind shoulder with holly -->
          <path d="M -42 -42 Q -78 -62 -66 -12 L -36 -10 Z" fill="#4f6e8c" stroke="#101824" stroke-width="3.2" />
          <g transform="translate(-58, -32)">
            <ellipse cx="-4" cy="0" rx="8" ry="4" transform="rotate(-30)" fill="#13854d" stroke="#072b19" stroke-width="1.5" />
            <ellipse cx="4" cy="-3" rx="8" ry="4" transform="rotate(20)" fill="#169959" stroke="#072b19" stroke-width="1.5" />
            <circle cx="0" cy="2" r="3.5" fill="#ff2442" />
          </g>

          <!-- Muscular Shark Torso -->
          <path d="M -44 40 C -54 -15 -42 -82 0 -92 C 42 -82 54 -15 44 40 C 26 52 -26 52 -44 40 Z"
            fill="url(#sharkSkin)" stroke="#101824" stroke-width="3.5" />
          <!-- White Shark Belly -->
          <path d="M -26 38 C -30 -5 -22 -48 0 -52 C 22 -48 30 -5 26 38 C 14 46 -14 46 -26 38 Z" fill="#edf4fa" />
          <!-- Punk Leather/Holiday Vest lapels -->
          <path d="M -43 22 L -20 34 L -18 -24 L -38 -36 Z" fill="#1b1724" stroke="#0b0810" stroke-width="2.5" />
          <path d="M 43 22 L 20 34 L 18 -24 L 38 -36 Z" fill="#1b1724" stroke="#0b0810" stroke-width="2.5" />
          <circle cx="-28" cy="-14" r="3" fill="#f5c84c" />
          <circle cx="-29" cy="2" r="3" fill="#f5c84c" />
          <circle cx="28" cy="-14" r="3" fill="#f5c84c" />
          <circle cx="29" cy="2" r="3" fill="#f5c84c" />
          <!-- Gill slits -->
          <path d="M -38 -20 L -30 -16 M -39 -10 L -31 -6 M -38 0 L -30 4" stroke="#223447" stroke-width="2.4" stroke-linecap="round" />

          <!-- Shark Head -->
          <g id="shark-head" transform="translate(0, -68)">
            <path d="M -42 22 C -48 -28 -26 -58 6 -58 C 36 -58 58 -24 52 10 C 44 28 -28 36 -42 22 Z"
              fill="url(#sharkSkin)" stroke="#101824" stroke-width="3.5" />
            <!-- Fierce Shark Eyes -->
            <ellipse cx="-10" cy="-16" rx="9" ry="8" fill="#fff7dc" stroke="#101824" stroke-width="2.2" />
            <ellipse cx="22" cy="-16" rx="9" ry="8" fill="#fff7dc" stroke="#101824" stroke-width="2.2" />
            <circle cx="-7" cy="-15" r="3.6" fill="#0d0e14" />
            <circle cx="25" cy="-15" r="3.6" fill="#0d0e14" />
            <path d="M -24 -28 L 2 -20" stroke="#101824" stroke-width="4.5" stroke-linecap="round" />
            <path d="M 36 -28 L 12 -20" stroke="#101824" stroke-width="4.5" stroke-linecap="round" />
            <!-- Big Toothy Punk Grin -->
            <g id="shark-jaw">
              <path d="M -22 6 Q 10 26 44 6 Q 28 32 -12 24 Z" fill="#7a0d22" stroke="#101824" stroke-width="2.6" />
              <polygon points="-14,10 -8,20 -2,12 4,22 10,13 17,22 24,13 31,20 37,10" fill="#ffffff" stroke="#101824" stroke-width="1.3" />
            </g>
            <!-- Santa Hat on Shark -->
            <g transform="translate(-4, -46) rotate(-14)">
              <path d="M -30 8 C -20 -34 20 -42 42 -12 C 28 -16 20 -6 26 8 Z" fill="#d91c34" stroke="#24050b" stroke-width="3" />
              <ellipse cx="0" cy="10" rx="33" ry="9" fill="#fff9ef" stroke="#24050b" stroke-width="2.5" />
              <circle cx="44" cy="-10" r="9" fill="#fff9ef" stroke="#24050b" stroke-width="2.4" />
            </g>
          </g>

          <!-- Candy-Cane Punk Flying-V Electric Guitar -->
          <g id="shark-guitar" transform="translate(6, 4) rotate(-20)">
            <!-- Guitar Strap -->
            <line x1="-38" y1="-48" x2="18" y2="12" stroke="#14111c" stroke-width="8" />
            <!-- Neck & Headstock -->
            <rect x="28" y="-9" width="84" height="16" rx="2" fill="#3a231b" stroke="#120b09" stroke-width="2.6" />
            <polygon points="108,-14 134,-20 130,12 108,8" fill="#d91c34" stroke="#120b09" stroke-width="2.6" />
            <!-- Flying V Body -->
            <polygon points="-64,-44 42,-14 42,14 -64,44 -28,0" fill="url(#candyCane)" stroke="#120b09" stroke-width="3.5" stroke-linejoin="round" />
            <polygon points="-38,-22 24,-9 24,9 -38,22 -16,0" fill="#17141f" stroke="#f5c84c" stroke-width="2" />
            <!-- Pickups & Strings -->
            <rect x="0" y="-9" width="10" height="18" rx="2" fill="#d9e2ec" stroke="#120b09" stroke-width="1.5" />
            <rect x="-18" y="-9" width="10" height="18" rx="2" fill="#d9e2ec" stroke="#120b09" stroke-width="1.5" />
            <line x1="-24" y1="-4" x2="112" y2="-4" stroke="#ffe599" stroke-width="1.1" />
            <line x1="-24" y1="0" x2="112" y2="0" stroke="#ffe599" stroke-width="1.1" />
            <line x1="-24" y1="4" x2="112" y2="4" stroke="#ffe599" stroke-width="1.1" />
            <!-- Fretting Fin gripping the neck directly! -->
            <g id="shark-fret-fin" transform="translate(64, 4)">
              <path d="M -28 24 C -14 16 -4 10 4 4 C 14 -4 20 -12 8 -14 C -4 -14 -14 -4 -22 8 Z" fill="#5b7b99" stroke="#101824" stroke-width="3" stroke-linejoin="round" />
            </g>
          </g>

          <!-- Strumming Fin (connected cleanly from left shoulder over pickups) -->
          <g id="shark-strum-fin" transform="translate(-32, -8)">
            <path d="M -8 -6 C 10 -4 28 2 44 12 C 32 28 8 22 -10 10 Z" fill="#5b7b99" stroke="#101824" stroke-width="3" stroke-linejoin="round" />
            <!-- Punk pick -->
            <polygon points="41,10 51,15 40,21" fill="#ffe047" stroke="#101824" stroke-width="1.4" />
          </g>
        </g>
      </g>

      <!-- ===================================================== -->
      <!-- BAND MEMBER 3: CRAB ON BASS GUITAR (STAGE RIGHT)      -->
      <!-- ===================================================== -->
      <g id="band-crab" transform="translate(940, 512)">
        <ellipse cx="0" cy="60" rx="68" ry="15" fill="#0d050c" opacity="0.52" />
        <g id="crab-rig">
          <!-- Scuttling Crab Legs Left -->
          <g id="crab-legs-l" stroke="#1c070b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <path d="M -44 10 L -74 20 L -82 54" stroke="#c91f23" stroke-width="9" />
            <path d="M -44 10 L -74 20 L -82 54" stroke="#1c070b" stroke-width="2.5" />
            <path d="M -40 24 L -66 38 L -68 62" stroke="#c91f23" stroke-width="8.5" />
            <path d="M -32 34 L -52 48 L -50 66" stroke="#c91f23" stroke-width="8" />
          </g>
          <!-- Scuttling Crab Legs Right -->
          <g id="crab-legs-r" stroke="#1c070b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">
            <path d="M 44 10 L 74 20 L 82 54" stroke="#c91f23" stroke-width="9" />
            <path d="M 40 24 L 66 38 L 68 62" stroke="#c91f23" stroke-width="8.5" />
            <path d="M 32 34 L 52 48 L 50 66" stroke="#c91f23" stroke-width="8" />
          </g>

          <!-- Crab Eye Stalks -->
          <g id="crab-eyes">
            <path d="M -22 -34 L -32 -76" stroke="#d92626" stroke-width="10" stroke-linecap="round" />
            <path d="M 22 -34 L 32 -76" stroke="#d92626" stroke-width="10" stroke-linecap="round" />
            <circle cx="-33" cy="-82" r="14" fill="#fff7e2" stroke="#1c070b" stroke-width="3" />
            <circle cx="33" cy="-82" r="14" fill="#fff7e2" stroke="#1c070b" stroke-width="3" />
            <circle cx="-31" cy="-82" r="5.5" fill="#130916" />
            <circle cx="31" cy="-82" r="5.5" fill="#130916" />
            <circle cx="-33" cy="-85" r="2" fill="#fff" />
            <circle cx="29" cy="-85" r="2" fill="#fff" />
            <!-- Punk Angry Brows on Eye Stalks -->
            <path d="M -47 -94 L -18 -86" stroke="#1c070b" stroke-width="4.8" stroke-linecap="round" />
            <path d="M 47 -94 L 18 -86" stroke="#1c070b" stroke-width="4.8" stroke-linecap="round" />
          </g>

          <!-- Crab Main Carapace Shell -->
          <ellipse cx="0" cy="-2" rx="56" ry="44" fill="url(#crabGrad)" stroke="#1c070b" stroke-width="3.6" />
          <ellipse cx="-14" cy="-16" rx="18" ry="10" fill="#ff846e" opacity="0.45" />
          <!-- Punk smirk & fangs -->
          <path d="M -22 10 Q 0 22 22 10" fill="none" stroke="#1c070b" stroke-width="3.4" stroke-linecap="round" />
          <!-- Festive Holly Garland Sash -->
          <path d="M -46 -22 Q 0 6 48 -14" fill="none" stroke="#117847" stroke-width="10" stroke-dasharray="10 4" stroke-linecap="round" />
          <circle cx="-24" cy="-12" r="4" fill="#f5c84c" />
          <circle cx="4" cy="-3" r="4" fill="#ff2e55" />
          <circle cx="28" cy="-9" r="4" fill="#22f3e6" />

          <!-- Santa Hat perched between eye stalks -->
          <g transform="translate(0, -48) rotate(8)">
            <path d="M -24 6 C -16 -32 16 -36 32 -12 C 22 -14 14 -6 20 6 Z" fill="#d91c34" stroke="#24050b" stroke-width="2.8" />
            <ellipse cx="0" cy="8" rx="26" ry="7.5" fill="#fff9ef" stroke="#24050b" stroke-width="2.4" />
            <circle cx="34" cy="-10" r="8" fill="#fff9ef" stroke="#24050b" stroke-width="2.2" />
          </g>

          <!-- Emerald & Gold Punk Bass Guitar (angled right-to-left) -->
          <g id="crab-bass" transform="translate(-8, 6) rotate(18)">
            <!-- Long Bass Neck -->
            <rect x="-112" y="-8" width="90" height="15" rx="2" fill="#3a231b" stroke="#120b09" stroke-width="2.6" />
            <!-- Headstock + 4 big tuning pegs -->
            <path d="M -112 -11 L -138 -15 L -136 12 L -112 9 Z" fill="#138a52" stroke="#120b09" stroke-width="2.6" />
            <circle cx="-126" cy="-16" r="3.5" fill="#f5c84c" />
            <circle cx="-119" cy="-15" r="3.5" fill="#f5c84c" />
            <circle cx="-132" cy="-14" r="3.5" fill="#f5c84c" />
            <!-- Bass Body -->
            <path d="M -26 -24 C 6 -36 52 -28 56 0 C 58 28 16 38 -18 26 C -34 20 -36 -16 -26 -24 Z"
              fill="#11854f" stroke="#0c1c14" stroke-width="3.5" />
            <path d="M -16 -16 C 4 -24 32 -18 34 0 C 34 18 10 24 -12 16 Z" fill="#fff6df" stroke="#0c1c14" stroke-width="2" />
            <!-- Tinsel stripe & pickups -->
            <rect x="-4" y="-10" width="12" height="20" rx="2" fill="#18141f" />
            <line x1="-112" y1="-4" x2="32" y2="-4" stroke="#f5c84c" stroke-width="1.5" />
            <line x1="-112" y1="0" x2="32" y2="0" stroke="#f5c84c" stroke-width="1.5" />
            <line x1="-112" y1="4" x2="32" y2="4" stroke="#f5c84c" stroke-width="1.5" />
          </g>

          <!-- Big Fretting Claw (Left) -->
          <g id="crab-claw-fret" transform="translate(-82, -26)">
            <path d="M 28 24 C 14 14 4 8 -2 0" stroke="#d92626" stroke-width="12" stroke-linecap="round" />
            <path d="M 4 6 C -22 10 -32 -12 -14 -24 C -6 -16 -6 -6 0 -4 C -8 -14 2 -26 14 -16 C 24 -6 18 8 4 6 Z"
              fill="#f2352c" stroke="#1c070b" stroke-width="3" />
          </g>

          <!-- Big Slapping Claw (Right) -->
          <g id="crab-claw-strum" transform="translate(26, 6)">
            <path d="M 24 -10 C 16 2 8 6 0 4" stroke="#d92626" stroke-width="12" stroke-linecap="round" />
            <path d="M 4 -8 C -18 -18 -30 4 -12 18 C -4 10 -4 0 2 0 C -6 10 4 22 16 12 C 24 2 18 -12 4 -8 Z"
              fill="#f2352c" stroke="#1c070b" stroke-width="3" />
          </g>
        </g>
      </g>

      <!-- ===================================================== -->
      <!-- BAND MEMBER 4: PELICAN LEAD SINGER (CENTER STAGE!)    -->
      <!-- ===================================================== -->
      <g id="band-pelican" transform="translate(640, 538)">
        <ellipse id="peli-shadow" cx="0" cy="64" rx="58" ry="15" fill="#0b040a" opacity="0.58" />

        <!-- Standing Singer Rig -->
        <g id="peli-singer-rig">
          <!-- Webbed Orange Feet -->
          <g id="peli-feet">
            <path d="M -20 28 L -26 56 L -48 64 L -24 66 L -12 62 L -14 28 Z" fill="#ff8c1a" stroke="#1e0c06" stroke-width="3" stroke-linejoin="round" />
            <path d="M 20 28 L 26 56 L 48 64 L 24 66 L 12 62 L 14 28 Z" fill="#ff8c1a" stroke="#1e0c06" stroke-width="3" stroke-linejoin="round" />
          </g>

          <!-- Left Wing (gripping mic stand) -->
          <g id="peli-wing-l" transform="translate(-38, -22)">
            <path d="M 6 0 C -26 10 -42 36 -26 56 C -10 54 4 36 12 16 Z" fill="#ebe1ce" stroke="#1d141b" stroke-width="3.2" />
            <path d="M -20 42 L -28 54 M -12 40 L -18 52" stroke="#8f887d" stroke-width="2.2" stroke-linecap="round" />
          </g>

          <!-- Right Wing (rock gesture / pumping air) -->
          <g id="peli-wing-r" transform="translate(38, -24)">
            <path d="M -6 0 C 28 -18 52 -36 58 -10 C 56 12 28 24 -4 16 Z" fill="#ebe1ce" stroke="#1d141b" stroke-width="3.2" />
            <path d="M 38 -14 L 54 -14 M 36 -4 L 52 -2 M 30 6 L 44 10" stroke="#8f887d" stroke-width="2.2" stroke-linecap="round" />
          </g>

          <!-- Plump Heroic Pelican Body -->
          <ellipse cx="0" cy="-4" rx="44" ry="50" fill="url(#pelicanBodyGrad)" stroke="#1d141b" stroke-width="3.6" />
          <!-- Punk Studded Red Collar + Holiday Scarf -->
          <path d="M -28 -44 Q 0 -32 28 -44 L 32 -30 Q 0 -18 -32 -30 Z" fill="#d91c34" stroke="#1d141b" stroke-width="2.6" />
          <polygon points="-16,-35 -12,-41 -8,-35" fill="#ffe266" />
          <polygon points="0,-32 4,-38 8,-32" fill="#ffe266" />
          <polygon points="14,-35 18,-41 22,-35" fill="#ffe266" />
          <!-- Trailing festive green scarf tail -->
          <path d="M 20 -32 Q 42 -16 36 12 L 22 8 Q 26 -14 10 -28 Z" fill="#13854d" stroke="#082e1b" stroke-width="2.4" />

          <!-- Pelican Neck & Head -->
          <g id="peli-head" transform="translate(0, -68)">
            <path d="M -18 32 C -22 6 -24 -18 -14 -34 C -2 -48 22 -44 26 -24 C 30 -6 24 14 18 32 Z"
              fill="url(#pelicanBodyGrad)" stroke="#1d141b" stroke-width="3.4" />
            <!-- Spiky punk tuft feathers -->
            <path d="M -14 -32 L -28 -44 L -10 -38 L -20 -52 L -2 -42" fill="#fffdf8" stroke="#1d141b" stroke-width="2.6" stroke-linejoin="round" />

            <!-- LOWER BEAK & STRETCHY THROAT POUCH (animated open/closed!) -->
            <g id="peli-beak-lower" transform="translate(14, -8)">
              <path d="M -4 0 L 74 4 C 66 28 38 42 10 34 C -4 30 -10 14 -4 0 Z"
                fill="url(#pouchGrad)" stroke="#1d141b" stroke-width="3" stroke-linejoin="round" />
              <!-- Inside dark shouting mouth -->
              <path d="M 0 2 L 62 5 C 50 18 20 20 0 12 Z" fill="#5e0d1d" />
            </g>

            <!-- UPPER BEAK -->
            <g id="peli-beak-upper" transform="translate(14, -12)">
              <path d="M -4 -8 L 78 -2 C 84 -1 84 6 76 8 L -4 6 Z"
                fill="url(#beakGrad)" stroke="#1d141b" stroke-width="3" stroke-linejoin="round" />
              <circle cx="14" cy="-2" r="2.2" fill="#9e3d08" />
            </g>

            <!-- Expressive Fierce Punk Eye -->
            <circle cx="8" cy="-22" r="10.5" fill="#fff9e8" stroke="#1d141b" stroke-width="2.5" />
            <circle cx="11" cy="-22" r="4.5" fill="#130916" />
            <circle cx="9.5" cy="-24" r="1.8" fill="#ffffff" />
            <!-- Angry Eyebrow -->
            <path d="M -6 -35 L 22 -27" stroke="#1d141b" stroke-width="4.8" stroke-linecap="round" />

            <!-- Askew Punk Santa Hat -->
            <g id="peli-hat" transform="translate(-4, -38) rotate(-14)">
              <path d="M -26 6 C -18 -34 18 -40 38 -12 C 26 -14 18 -4 22 6 Z" fill="#d91c34" stroke="#24050b" stroke-width="2.8" />
              <ellipse cx="0" cy="8" rx="28" ry="8" fill="#fff9ef" stroke="#24050b" stroke-width="2.5" />
              <circle cx="40" cy="-10" r="8.5" fill="#fff9ef" stroke="#24050b" stroke-width="2.3" />
            </g>
          </g>
        </g>

        <!-- Candy-Cane Microphone Stand -->
        <g id="mic-stand" transform="translate(62, 62)">
          <!-- Tripod base -->
          <ellipse cx="0" cy="4" rx="28" ry="7" fill="#1d1a26" stroke="#08060d" stroke-width="2.4" />
          <!-- Candy-cane pole -->
          <rect x="-4" y="-138" width="8" height="140" rx="3" fill="url(#candyCane)" stroke="#1d141b" stroke-width="2.2" />
          <!-- Retro Chrome Mic angled toward beak -->
          <g id="mic-head" transform="translate(-2, -142) rotate(-28)">
            <rect x="-12" y="-14" width="24" height="20" rx="9" fill="#d8e1ec" stroke="#191624" stroke-width="2.5" />
            <line x1="-10" y1="-6" x2="10" y2="-6" stroke="#536073" stroke-width="2" />
            <line x1="-10" y1="0" x2="10" y2="0" stroke="#536073" stroke-width="2" />
            <!-- Little mistletoe/holly on mic -->
            <ellipse cx="12" cy="8" rx="7" ry="3.5" transform="rotate(25 12 8)" fill="#158f54" stroke="#082e1b" stroke-width="1.3" />
            <circle cx="7" cy="11" r="3" fill="#ff2442" />
          </g>
        </g>
      </g>

      <!-- ===================================================== -->
      <!-- FLYING PELICAN RIG (ACT 4 GRAND FINALE — SOARS FREE!) -->
      <!-- ===================================================== -->
      <g id="pelican-flying" transform="translate(640, 480)" opacity="0">
        <!-- Back Sweeping Wing -->
        <g id="fly-wing-back" transform="translate(6, -12)">
          <path d="M 0 0 C -26 -58 -86 -82 -124 -52 C -96 -26 -56 -12 -14 8 Z"
            fill="#e3d8c5" stroke="#1d141b" stroke-width="3.2" stroke-linejoin="round" />
          <path d="M -98 -44 L -124 -52 M -84 -32 L -112 -36 M -68 -20 L -94 -22" stroke="#5e6573" stroke-width="3" stroke-linecap="round" />
        </g>
        <!-- Streamlined Flying Body -->
        <ellipse cx="0" cy="0" rx="46" ry="26" transform="rotate(-12)" fill="url(#pelicanBodyGrad)" stroke="#1d141b" stroke-width="3.4" />
        <!-- Tucked Webbed Feet -->
        <path d="M -38 14 L -68 24 L -58 30 L -34 20 Z" fill="#ff8c1a" stroke="#1e0c06" stroke-width="2.5" />
        <!-- Scarf streaming in the wind -->
        <path d="M 16 -10 Q -26 -24 -64 -8" fill="none" stroke="#13854d" stroke-width="9" stroke-linecap="round" />
        <path d="M 16 -10 Q -26 -24 -64 -8" fill="none" stroke="#d91c34" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round" />
        <!-- Happy Soaring Head & Huge Grinning Beak -->
        <g transform="translate(46, -18) rotate(-10)">
          <circle cx="0" cy="0" r="20" fill="url(#pelicanBodyGrad)" stroke="#1d141b" stroke-width="3.2" />
          <path d="M 12 -6 L 86 2 C 88 8 76 16 42 22 C 18 24 8 14 12 -6 Z" fill="url(#beakGrad)" stroke="#1d141b" stroke-width="3" />
          <path d="M 16 4 L 74 6" stroke="#853008" stroke-width="2.4" stroke-linecap="round" />
          <!-- Happy squinting joy eye -->
          <path d="M 0 -5 Q 6 -12 12 -5" fill="none" stroke="#1d141b" stroke-width="3.4" stroke-linecap="round" />
          <!-- Santa Hat blowing back -->
          <g transform="translate(-6, -16) rotate(-25)">
            <path d="M -20 6 C -16 -24 14 -26 28 -8 C 18 -8 12 -2 16 6 Z" fill="#d91c34" stroke="#24050b" stroke-width="2.5" />
            <ellipse cx="0" cy="8" rx="22" ry="6.5" fill="#fff9ef" stroke="#24050b" stroke-width="2.2" />
            <circle cx="-24" cy="-14" r="7" fill="#fff9ef" stroke="#24050b" stroke-width="2" />
          </g>
        </g>
        <!-- Front Glorious Sweeping Wing -->
        <g id="fly-wing-front" transform="translate(-4, 2)">
          <path d="M 0 0 C -14 -64 -76 -98 -134 -64 C -98 -28 -52 -4 -8 14 Z"
            fill="#fffdf8" stroke="#1d141b" stroke-width="3.4" stroke-linejoin="round" />
          <path d="M -102 -52 L -134 -64 M -88 -38 L -120 -44 M -72 -24 L -102 -26" stroke="#6c7585" stroke-width="3.2" stroke-linecap="round" />
        </g>
      </g>
    </g>

    <!-- ===================================================== -->
    <!-- LAYER 2: VELVET THEATER CURTAINS (PART IN ACT 3!)     -->
    <!-- ===================================================== -->
    <g id="curtains-layer" clip-path="url(#stageInnerClip)">
      ${buildVelvetCurtain('left')}
      ${buildVelvetCurtain('right')}
    </g>

    <!-- ===================================================== -->
    <!-- LAYER 3: STAGE APRON & FOOTLIGHTS (IN FRONT OF CURTAIN)-->
    <!-- ===================================================== -->
    <g id="stage-apron">
      <rect x="0" y="624" width="1280" height="46" fill="url(#apronGrad)" stroke="#160708" stroke-width="2.5" />
      <rect x="0" y="624" width="1280" height="6" fill="#d9a12b" opacity="0.85" />
      <!-- Brass Stage Footlights -->
      <g id="footlights">
        ${[160, 320, 480, 640, 800, 960, 1120]
          .map(
            (fx) => `
          <g transform="translate(${fx}, 650)">
            <ellipse cx="0" cy="-6" rx="22" ry="9" fill="#ffe58c" opacity="0.28" />
            <path d="M -15 8 C -15 -8 15 -8 15 8 Z" fill="#c7922c" stroke="#241606" stroke-width="2.2" />
            <ellipse cx="0" cy="4" rx="8" ry="3.5" fill="#fff2b2" />
          </g>`,
          )
          .join('')}
      </g>
    </g>

    <!-- ===================================================== -->
    <!-- LAYER 4: ACT 1 & ACT 2 PRE-CURTAIN PERFORMERS         -->
    <!-- ===================================================== -->
    <!-- Stray Rolling Wheel (after offstage bike crash!) -->
    <g id="stray-wheel" transform="translate(1420, 586)" opacity="0">
      <circle r="36" fill="none" stroke="#18121c" stroke-width="9" />
      <circle r="31" fill="none" stroke="#e2e6ee" stroke-width="3" />
      <g stroke="#cbd2df" stroke-width="2">
        <line x1="-30" y1="0" x2="30" y2="0" />
        <line x1="0" y1="-30" x2="0" y2="30" />
        <line x1="-21" y1="-21" x2="21" y2="21" />
        <line x1="-21" y1="21" x2="21" y2="-21" />
      </g>
      <circle r="7" fill="#d91e36" stroke="#18121c" stroke-width="2" />
    </g>

    <!-- ACT 1: PELICAN ON A BIKE (RIDES LEFT TO RIGHT IN FRONT OF CURTAIN!) -->
    <g id="bike-rider" transform="translate(-260, 585)">
      <!-- Ground Shadow -->
      <ellipse cx="0" cy="44" rx="92" ry="12" fill="#090308" opacity="0.52" />

      <!-- Rear Wheel -->
      <g id="bike-wheel-rear" transform="translate(-62, 2)">
        <circle r="38" fill="none" stroke="#18121c" stroke-width="9" />
        <circle r="33" fill="none" stroke="#dce2ed" stroke-width="3" />
        <g stroke="#c2cbd9" stroke-width="2">
          <line x1="-32" y1="0" x2="32" y2="0" />
          <line x1="0" y1="-32" x2="0" y2="32" />
          <line x1="-23" y1="-23" x2="23" y2="23" />
          <line x1="-23" y1="23" x2="23" y2="-23" />
        </g>
        <circle r="7.5" fill="#f5c84c" stroke="#18121c" stroke-width="2" />
      </g>

      <!-- Front Wheel -->
      <g id="bike-wheel-front" transform="translate(66, 2)">
        <circle r="38" fill="none" stroke="#18121c" stroke-width="9" />
        <circle r="33" fill="none" stroke="#dce2ed" stroke-width="3" />
        <g stroke="#c2cbd9" stroke-width="2">
          <line x1="-32" y1="0" x2="32" y2="0" />
          <line x1="0" y1="-32" x2="0" y2="32" />
          <line x1="-23" y1="-23" x2="23" y2="23" />
          <line x1="-23" y1="23" x2="23" y2="-23" />
        </g>
        <circle r="7.5" fill="#f5c84c" stroke="#18121c" stroke-width="2" />
      </g>

      <!-- Bicycle Frame (festive candy-cane / red punk cruiser!) -->
      <path d="M -62 2 L -14 -44 L 46 -44 L -6 4 Z" fill="none" stroke="#e01e37" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" />
      <path d="M -62 2 L -6 4" fill="none" stroke="#e01e37" stroke-width="7" stroke-linecap="round" />
      <path d="M -14 -44 L -24 -66" fill="none" stroke="#b8c4d4" stroke-width="6" stroke-linecap="round" />
      <path d="M 66 2 L 42 -66" fill="none" stroke="#e01e37" stroke-width="7.5" stroke-linecap="round" />
      <!-- Handlebars + Tinsel Streamers + Bell -->
      <path d="M 42 -66 L 26 -78 L 48 -76" fill="none" stroke="#d5deeb" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 26 -78 Q 4 -72 -12 -82" fill="none" stroke="#28e88c" stroke-width="3" stroke-dasharray="4 3" />
      <path d="M 26 -78 Q 6 -66 -10 -70" fill="none" stroke="#ffd23f" stroke-width="3" stroke-dasharray="4 3" />
      <!-- Little silver bike bell -->
      <circle cx="48" cy="-82" r="6" fill="#ffd966" stroke="#18121c" stroke-width="2" />
      <g id="bike-bell-ring" opacity="0" transform="translate(56, -92)">
        <path d="M 0 0 Q 10 -8 14 4" fill="none" stroke="#ffe58c" stroke-width="2.8" stroke-linecap="round" />
        <path d="M 6 -6 Q 19 -14 23 2" fill="none" stroke="#ffe58c" stroke-width="2.5" stroke-linecap="round" />
      </g>
      <!-- Tiny Saddle -->
      <ellipse cx="-26" cy="-68" rx="18" ry="6" fill="#1c1824" stroke="#08060d" stroke-width="2.2" />

      <!-- Chain & Rotating Crankset -->
      <ellipse cx="-34" cy="3" rx="32" ry="9" fill="none" stroke="#221e2b" stroke-width="3" stroke-dasharray="5 3" />
      <circle cx="-6" cy="4" r="11" fill="#c8d2e0" stroke="#18121c" stroke-width="2.5" />
      <g id="bike-crank" transform="translate(-6, 4)">
        <line x1="0" y1="-18" x2="0" y2="18" stroke="#9aa6b8" stroke-width="4.5" stroke-linecap="round" />
        <rect x="-8" y="-21" width="16" height="6" rx="2" fill="#1c1824" />
        <rect x="-8" y="15" width="16" height="6" rx="2" fill="#1c1824" />
      </g>

      <!-- Grumpy Pelican Rider Body -->
      <g id="bike-pelican-body" transform="translate(-16, -78)">
        <!-- Back Pumping Leg -->
        <g id="bike-leg-back">
          <path d="M -4 20 L 6 54 L 18 68" fill="none" stroke="#e87a10" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
          <ellipse cx="20" cy="70" rx="12" ry="5" fill="#e87a10" stroke="#1c0d06" stroke-width="2" />
        </g>

        <!-- Pelican Plump Torso hunched forward -->
        <ellipse cx="-8" cy="-18" rx="34" ry="40" transform="rotate(14)" fill="url(#pelicanBodyGrad)" stroke="#1d141b" stroke-width="3.5" />
        <!-- Studded collar -->
        <path d="M -8 -54 Q 10 -46 24 -54 L 26 -42 Q 10 -34 -10 -42 Z" fill="#d91c34" stroke="#1d141b" stroke-width="2.4" />
        <!-- Green festive scarf trailing behind -->
        <path d="M -14 -44 Q -46 -40 -68 -52" fill="none" stroke="#13854d" stroke-width="9" stroke-linecap="round" />
        <path d="M -14 -44 Q -46 -40 -68 -52" fill="none" stroke="#ffe266" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round" />

        <!-- Front Pumping Leg -->
        <g id="bike-leg-front">
          <path d="M 4 22 L 18 52 L 10 82" fill="none" stroke="#ff911f" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" />
          <ellipse cx="14" cy="84" rx="13" ry="5.5" fill="#ff911f" stroke="#1c0d06" stroke-width="2.2" />
        </g>

        <!-- Wing gripping handlebars -->
        <path d="M 4 -24 C 24 -16 42 -8 52 4 C 38 14 14 8 -6 -6 Z" fill="#ece2cf" stroke="#1d141b" stroke-width="3.2" />

        <!-- Grumpy Head & Big Beak -->
        <g transform="translate(12, -74)">
          <circle cx="0" cy="0" r="22" fill="url(#pelicanBodyGrad)" stroke="#1d141b" stroke-width="3.3" />
          <!-- Grumpy closed beak & heavy pouch -->
          <path d="M 14 -10 L 84 -2 C 88 2 84 10 74 10 L 14 8 Z" fill="url(#beakGrad)" stroke="#1d141b" stroke-width="3" />
          <path d="M 14 6 L 74 8 C 66 28 36 36 12 24 Z" fill="url(#pouchGrad)" stroke="#1d141b" stroke-width="2.8" />
          <!-- Grumpy eye & furious brow -->
          <circle cx="8" cy="-6" r="8.5" fill="#fff9e8" stroke="#1d141b" stroke-width="2.3" />
          <circle cx="11" cy="-5" r="3.6" fill="#130916" />
          <path d="M -5 -17 L 20 -11" stroke="#1d141b" stroke-width="4.6" stroke-linecap="round" />
          <!-- Santa Hat -->
          <g transform="translate(-4, -20) rotate(-14)">
            <path d="M -22 6 C -16 -28 16 -34 32 -10 C 22 -12 14 -4 18 6 Z" fill="#d91c34" stroke="#24050b" stroke-width="2.6" />
            <ellipse cx="0" cy="8" rx="24" ry="7" fill="#fff9ef" stroke="#24050b" stroke-width="2.3" />
            <circle cx="34" cy="-8" r="7.5" fill="#fff9ef" stroke="#24050b" stroke-width="2.1" />
          </g>
        </g>

        <!-- Comic Grumble Speech Bubble -->
        <g id="bike-speech" transform="translate(88, -148)" opacity="0">
          <rect x="-66" y="-24" width="132" height="40" rx="18" fill="#fff8e6" stroke="#1a0d12" stroke-width="3" />
          <polygon points="-22,16 -32,30 -6,16" fill="#fff8e6" stroke="#1a0d12" stroke-width="3" stroke-linejoin="round" />
          <rect x="-25" y="10" width="22" height="9" fill="#fff8e6" />
          <text id="bike-speech-text" x="0" y="3" text-anchor="middle" font-family="'Impact', 'Arial Black', sans-serif" font-size="19" fill="#b8162b">AGAIN?!</text>
        </g>
      </g>
    </g>

    <!-- ACT 2: FRANTIC RUNNING PELICAN (SPRINTS RIGHT TO CENTER CURTAIN GAP!) -->
    <g id="pelican-runner" transform="translate(1390, 560)" opacity="0">
      <ellipse cx="0" cy="68" rx="48" ry="11" fill="#090308" opacity="0.5" />
      <!-- Flipped left-facing sprint rig -->
      <g id="runner-body" transform="scale(-1, 1)">
        <!-- Back sprinting leg -->
        <g id="run-leg-l" transform="translate(-4, 24)">
          <path d="M 0 0 L -20 24 L -38 28" fill="none" stroke="#e87a10" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
          <ellipse cx="-42" cy="30" rx="14" ry="5.5" fill="#e87a10" stroke="#1c0d06" stroke-width="2.2" />
        </g>
        <!-- Back flapping wing -->
        <g id="run-wing-l" transform="translate(-14, -22)">
          <path d="M 0 0 C -34 -34 -56 -12 -36 16 C -18 14 -6 8 0 0 Z" fill="#dfd5c3" stroke="#1d141b" stroke-width="3" />
        </g>
        <!-- Leaning Torso -->
        <ellipse cx="0" cy="-12" rx="34" ry="42" transform="rotate(22)" fill="url(#pelicanBodyGrad)" stroke="#1d141b" stroke-width="3.5" />
        <path d="M -8 -48 Q 10 -40 24 -48 L 26 -36 Q 10 -28 -10 -36 Z" fill="#d91c34" stroke="#1d141b" stroke-width="2.4" />
        <!-- Front sprinting leg -->
        <g id="run-leg-r" transform="translate(8, 24)">
          <path d="M 0 0 L 24 22 L 16 44" fill="none" stroke="#ff911f" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" />
          <ellipse cx="22" cy="46" rx="15" ry="5.5" fill="#ff911f" stroke="#1c0d06" stroke-width="2.2" />
        </g>
        <!-- Front flapping wing -->
        <g id="run-wing-r" transform="translate(10, -18)">
          <path d="M 0 0 C 28 -36 56 -22 44 10 C 26 16 10 10 0 0 Z" fill="#fffdf8" stroke="#1d141b" stroke-width="3.2" />
        </g>
        <!-- Frantic Head -->
        <g transform="translate(22, -68) rotate(10)">
          <circle cx="0" cy="0" r="21" fill="url(#pelicanBodyGrad)" stroke="#1d141b" stroke-width="3.3" />
          <path d="M 12 -10 L 82 -4 L 74 8 L 12 8 Z" fill="url(#beakGrad)" stroke="#1d141b" stroke-width="3" />
          <path d="M 12 6 L 70 12 C 60 32 32 36 10 24 Z" fill="url(#pouchGrad)" stroke="#1d141b" stroke-width="2.8" />
          <!-- Wide panicked eyes -->
          <circle cx="8" cy="-6" r="9.5" fill="#fff" stroke="#1d141b" stroke-width="2.3" />
          <circle cx="11" cy="-6" r="3.5" fill="#130916" />
          <!-- Sweat drops -->
          <circle cx="-18" cy="-16" r="4" fill="#63e5ff" />
          <circle cx="-28" cy="-6" r="3" fill="#63e5ff" />
          <!-- Santa Hat -->
          <g transform="translate(-6, -20) rotate(-22)">
            <path d="M -22 6 C -16 -28 16 -34 30 -10 C 20 -12 12 -4 18 6 Z" fill="#d91c34" stroke="#24050b" stroke-width="2.6" />
            <ellipse cx="0" cy="8" rx="24" ry="7" fill="#fff9ef" stroke="#24050b" stroke-width="2.3" />
            <circle cx="-26" cy="-12" r="7.5" fill="#fff9ef" stroke="#24050b" stroke-width="2.1" />
          </g>
        </g>
      </g>
    </g>

    <!-- ===================================================== -->
    <!-- LAYER 5: PROSCENIUM ARCH, CHRISTMAS GARLANDS & CROWD  -->
    <!-- ===================================================== -->
    <g id="proscenium-arch" pointer-events="none">
      <!-- Left & Right Theater Pillars -->
      <rect x="0" y="0" width="50" height="670" fill="url(#prosceniumGrad)" stroke="#120408" stroke-width="3" />
      <rect x="1230" y="0" width="50" height="670" fill="url(#prosceniumGrad)" stroke="#120408" stroke-width="3" />
      <rect x="46" y="0" width="6" height="632" fill="#d9a12b" opacity="0.7" />
      <rect x="1228" y="0" width="6" height="632" fill="#d9a12b" opacity="0.7" />

      <!-- Top Velvet Valance Header -->
      <path d="M 0 0 L 1280 0 L 1280 76 Q 1120 104 960 74 Q 800 104 640 78 Q 480 104 320 74 Q 160 104 0 76 Z"
        fill="#6e0b18" stroke="#240308" stroke-width="3.5" />
      <path d="M 0 76 Q 160 104 320 74 Q 480 104 640 78 Q 800 104 960 74 Q 1120 104 1280 76"
        fill="none" stroke="#f5c84c" stroke-width="4.5" />

      <!-- Lush Pine Christmas Garlands Draped Along Proscenium -->
      <g id="proscenium-garlands">
        ${buildGarlandArc(30, 56, 175, 114, 325, 58, 13)}
        ${buildGarlandArc(325, 58, 480, 116, 640, 62, 13)}
        ${buildGarlandArc(640, 62, 800, 116, 955, 58, 13)}
        ${buildGarlandArc(955, 58, 1105, 114, 1250, 56, 13)}
        <!-- Big Red Velvet Bows at Garland Joins -->
        ${[325, 640, 955]
          .map(
            (bx) => `
          <g transform="translate(${bx}, 62)">
            <path d="M -22 -12 C -30 4 -12 16 0 4 C 12 16 30 4 22 -12 C 12 -18 4 -8 0 -4 C -4 -8 -12 -18 -22 -12 Z"
              fill="#dc1c34" stroke="#3b050d" stroke-width="2.2" />
            <path d="M -4 4 L -16 28 L -6 24 L -1 8 M 4 4 L 16 28 L 6 24 L 1 8"
              fill="#b81428" stroke="#3b050d" stroke-width="2" />
            <circle cx="0" cy="0" r="6" fill="#ff3b56" stroke="#3b050d" stroke-width="2" />
          </g>`,
          )
          .join('')}
      </g>

      <!-- Twinkling Valance Fairy Lights -->
      ${valanceLights}

      <!-- Foreground Cheering Punk Crowd Silhouettes -->
      <g id="crowd-layer" opacity="0">
        ${buildCrowdSilhouettes()}
      </g>
    </g>
  </svg>
  `;
}
