import './styles.css';
import { buildStageSVG } from './stage-svg';
import { ShowAudio, type AudioLevels } from './sfx';
import { StageFX } from './fx-canvas';
import { getLyricCueAt, SONG_FINALE_TRIGGER_TIME, type SongSection } from './lyrics';

type ShowPhase = 'ready' | 'act1-bike' | 'act2-run' | 'act3-concert' | 'act4-finale';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Missing #app in index.html');

app.innerHTML = `
  <div class="theater-shell">
    <div class="stage-viewport" id="stage-viewport">
      ${buildStageSVG()}
      <canvas class="fx-canvas" id="fx-canvas"></canvas>

      <div class="phase-badge" id="phase-badge">Act I · The Benchmark Bike</div>

      <div class="lyrics-bar" id="lyrics-bar">
        <div class="lyrics-tag" id="lyrics-tag">COUNT-IN</div>
        <div class="lyrics-line" id="lyrics-line">ONE! TWO! THREE! FOUR!</div>
      </div>

      <div class="controls-dock" id="controls-dock">
        <button class="ctrl-btn" id="btn-replay" type="button">↻ Replay</button>
        <button class="ctrl-btn" id="btn-action" type="button">⏭ Skip to Band</button>
        <div class="progress-wrap" id="progress-wrap" title="Song progress">
          <div class="progress-fill" id="progress-fill"></div>
        </div>
        <button class="ctrl-btn active" id="btn-lyrics" type="button">Lyrics</button>
        <button class="ctrl-btn" id="btn-mute" type="button">Sound: On</button>
      </div>

      <div class="overlay-card" id="start-overlay">
        <div class="playbill">
          <div class="playbill-kicker">🎄 Holiday Punk Special · Day 5 🎄</div>
          <h1>Pelican on a Bike</h1>
          <p class="playbill-sub">
            One fed-up benchmark bird. One wonky bicycle. One festive reef-punk band ready to tear the roof off the stage.
          </p>
          <div class="playbill-cast">
            <span class="cast-pill">🎤 Pelican · Vocals</span>
            <span class="cast-pill">🥁 Octopus · Drums</span>
            <span class="cast-pill">🎸 Shark · Guitar</span>
            <span class="cast-pill">🎸 Crab · Bass</span>
          </div>
          <div class="btn-row">
            <button class="btn-primary" id="btn-start-show" type="button">▶ Start the Show</button>
            <button class="btn-secondary" id="btn-jump-band" type="button">🎸 Jump to Band</button>
          </div>
          <div class="audio-note">Turn your volume up — original punk track generated with ACE-Step 1.5 XL</div>
        </div>
      </div>

      <div class="finale-card" id="finale-card">
        <h2>🎄 Merry Christmas! 🎄</h2>
        <p>
          He dropped the mic, ditched the bicycle forever, and finally flew away!
          No more square wheels or crooked Bezier curves this holiday season.
        </p>
        <div class="btn-row">
          <button class="btn-primary" id="btn-encore" type="button">↻ Encore! Full Show</button>
          <button class="btn-secondary" id="btn-replay-song" type="button">🎸 Replay Song</button>
        </div>
      </div>
    </div>
  </div>
`;

const q = <T extends Element>(sel: string): T => {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`Missing element ${sel}`);
  return el;
};

// DOM references
const stageViewport = q<HTMLElement>('#stage-viewport');
const fxCanvas = q<HTMLCanvasElement>('#fx-canvas');
const startOverlay = q<HTMLElement>('#start-overlay');
const finaleCard = q<HTMLElement>('#finale-card');
const phaseBadge = q<HTMLElement>('#phase-badge');
const lyricsBar = q<HTMLElement>('#lyrics-bar');
const lyricsTag = q<HTMLElement>('#lyrics-tag');
const lyricsLine = q<HTMLElement>('#lyrics-line');
const controlsDock = q<HTMLElement>('#controls-dock');
const progressWrap = q<HTMLElement>('#progress-wrap');
const progressFill = q<HTMLElement>('#progress-fill');

const btnStartShow = q<HTMLButtonElement>('#btn-start-show');
const btnJumpBand = q<HTMLButtonElement>('#btn-jump-band');
const btnReplay = q<HTMLButtonElement>('#btn-replay');
const btnAction = q<HTMLButtonElement>('#btn-action');
const btnLyrics = q<HTMLButtonElement>('#btn-lyrics');
const btnMute = q<HTMLButtonElement>('#btn-mute');
const btnEncore = q<HTMLButtonElement>('#btn-encore');
const btnReplaySong = q<HTMLButtonElement>('#btn-replay-song');

// SVG animated nodes
const curtainLeft = q<SVGGElement>('#curtain-left');
const curtainRight = q<SVGGElement>('#curtain-right');
const crowdLayer = q<SVGGElement>('#crowd-layer');
const neonMarquee = q<SVGGElement>('#neon-marquee');

const bikeRider = q<SVGGElement>('#bike-rider');
const bikeWheelRear = q<SVGGElement>('#bike-wheel-rear');
const bikeWheelFront = q<SVGGElement>('#bike-wheel-front');
const bikeCrank = q<SVGGElement>('#bike-crank');
const bikeLegFront = q<SVGGElement>('#bike-leg-front');
const bikeLegBack = q<SVGGElement>('#bike-leg-back');
const bikePelicanBody = q<SVGGElement>('#bike-pelican-body');
const bikeBellRing = q<SVGGElement>('#bike-bell-ring');
const bikeSpeech = q<SVGGElement>('#bike-speech');
const bikeSpeechText = q<SVGTextElement>('#bike-speech-text');
const strayWheel = q<SVGGElement>('#stray-wheel');

const pelicanRunner = q<SVGGElement>('#pelican-runner');
const runnerBody = q<SVGGElement>('#runner-body');
const runLegL = q<SVGGElement>('#run-leg-l');
const runLegR = q<SVGGElement>('#run-leg-r');
const runWingL = q<SVGGElement>('#run-wing-l');
const runWingR = q<SVGGElement>('#run-wing-r');

const peliSingerRig = q<SVGGElement>('#peli-singer-rig');
const peliShadow = q<SVGEllipseElement>('#peli-shadow');
const peliHead = q<SVGGElement>('#peli-head');
const peliBeakUpper = q<SVGGElement>('#peli-beak-upper');
const peliBeakLower = q<SVGGElement>('#peli-beak-lower');
const peliWingL = q<SVGGElement>('#peli-wing-l');
const peliWingR = q<SVGGElement>('#peli-wing-r');
const peliHat = q<SVGGElement>('#peli-hat');
const micStand = q<SVGGElement>('#mic-stand');

const pelicanFlying = q<SVGGElement>('#pelican-flying');
const flyWingFront = q<SVGGElement>('#fly-wing-front');
const flyWingBack = q<SVGGElement>('#fly-wing-back');

const octoHead = q<SVGGElement>('#octo-head');
const octoArms = [1, 2, 3, 4, 5, 6].map((n) => q<SVGGElement>(`#octo-arm-${n}`));
const kickDrum = q<SVGGElement>('#kick-drum');
const cymbalLeft = q<SVGGElement>('#cymbal-left');
const cymbalRight = q<SVGGElement>('#cymbal-right');
const cymbalHihat = q<SVGGElement>('#cymbal-hihat');

const sharkRig = q<SVGGElement>('#shark-rig');
const sharkHead = q<SVGGElement>('#shark-head');
const sharkJaw = q<SVGGElement>('#shark-jaw');
const sharkGuitar = q<SVGGElement>('#shark-guitar');
const sharkStrumFin = q<SVGGElement>('#shark-strum-fin');
const sharkFretFin = q<SVGGElement>('#shark-fret-fin');

const crabRig = q<SVGGElement>('#crab-rig');
const crabEyes = q<SVGGElement>('#crab-eyes');
const crabBass = q<SVGGElement>('#crab-bass');
const crabClawStrum = q<SVGGElement>('#crab-claw-strum');
const crabClawFret = q<SVGGElement>('#crab-claw-fret');
const crabLegsL = q<SVGGElement>('#crab-legs-l');
const crabLegsR = q<SVGGElement>('#crab-legs-r');

const ampCones = [
  q<SVGGElement>('#amp-l-cone-1'),
  q<SVGGElement>('#amp-l-cone-2'),
  q<SVGGElement>('#amp-l-cone-3'),
  q<SVGGElement>('#amp-l-cone-4'),
  q<SVGGElement>('#amp-r-cone-1'),
  q<SVGGElement>('#amp-r-cone-2'),
  q<SVGGElement>('#amp-r-cone-3'),
  q<SVGGElement>('#amp-r-cone-4'),
];

const fairyBulbs = Array.from(document.querySelectorAll<SVGGElement>('.fairy-bulb'));
const crowdMembers = Array.from(document.querySelectorAll<SVGGElement>('.crowd-member'));
const bgStars = Array.from(document.querySelectorAll<SVGCircleElement>('.bg-star'));

// Audio & FX engines
const audio = new ShowAudio('./no-more-bikes.mp3');
const fx = new StageFX(fxCanvas);

// Show State
let phase: ShowPhase = 'ready';
let phaseTime = 0;
let globalTime = 0;
let showLyrics = true;
let isPaused = false;
let curtainOpenAmount = 0; // 0 = closed, 1 = fully open

// One-shot cues per act
let bell1Played = false;
let bell2Played = false;
let crashPlayed = false;
let lastSqueakTime = 0;
let lastDustTime = 0;
let lastStepTime = 0;
let curtainGapWhoosh = false;
let flySfxPlayed = false;
let lastFeatherTime = 0;
let lastBeatBurstTime = 0;

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function setCurtains(openAmount: number, gapPart = 0, sway = 0): void {
  const open = Math.max(0, Math.min(1, openAmount));
  // Left curtain anchors at x = 44; right curtain anchors at x = 1236
  const scaleX = 1 - open * 0.87;
  const leftOffset = -gapPart + sway * 7;
  const rightOffset = gapPart + sway * 7;

  curtainLeft.setAttribute(
    'transform',
    `translate(${(44 + leftOffset).toFixed(2)}, 0) scale(${scaleX.toFixed(4)}, 1) translate(-44, 0)`,
  );
  curtainRight.setAttribute(
    'transform',
    `translate(${(1236 + rightOffset).toFixed(2)}, 0) scale(${scaleX.toFixed(4)}, 1) translate(-1236, 0)`,
  );
}

function resetStageVisuals(): void {
  curtainOpenAmount = 0;
  setCurtains(0);
  crowdLayer.setAttribute('opacity', '0');

  bikeRider.setAttribute('transform', 'translate(-260, 585)');
  bikeRider.setAttribute('opacity', '1');
  bikeSpeech.setAttribute('opacity', '0');
  bikeBellRing.setAttribute('opacity', '0');
  strayWheel.setAttribute('opacity', '0');

  pelicanRunner.setAttribute('opacity', '0');
  pelicanRunner.setAttribute('transform', 'translate(1390, 560)');
  runnerBody.setAttribute('transform', 'scale(-1, 1)');

  peliSingerRig.setAttribute('opacity', '0');
  peliSingerRig.setAttribute('transform', '');
  peliShadow.setAttribute('opacity', '0');
  micStand.setAttribute('transform', 'translate(62, 62)');

  pelicanFlying.setAttribute('opacity', '0');
  pelicanFlying.setAttribute('transform', 'translate(640, 480)');

  finaleCard.classList.remove('visible');
  lyricsBar.classList.remove('visible', 'chorus');
  progressFill.style.width = '0%';
}

function startFullShow(): void {
  audio.unlock();
  audio.stopSong();
  resetStageVisuals();

  phase = 'act1-bike';
  phaseTime = 0;
  isPaused = false;
  bell1Played = false;
  bell2Played = false;
  crashPlayed = false;
  lastSqueakTime = 0;
  lastDustTime = 0;
  lastStepTime = 0;
  curtainGapWhoosh = false;
  flySfxPlayed = false;

  startOverlay.classList.add('hidden');
  controlsDock.classList.add('visible');
  phaseBadge.classList.add('visible');
  phaseBadge.textContent = 'Act I · The Benchmark Bike';
  btnAction.textContent = '⏭ Skip to Band';
}

function startConcertDirectly(): void {
  audio.unlock();
  audio.stopSong();
  resetStageVisuals();

  bikeRider.setAttribute('opacity', '0');
  pelicanRunner.setAttribute('opacity', '0');
  strayWheel.setAttribute('opacity', '0');

  startOverlay.classList.add('hidden');
  controlsDock.classList.add('visible');
  enterConcert();
}

function enterAct2Run(): void {
  phase = 'act2-run';
  phaseTime = 0;
  lastStepTime = 0;
  lastDustTime = 0;
  curtainGapWhoosh = false;
  bikeRider.setAttribute('opacity', '0');
  pelicanRunner.setAttribute('opacity', '1');
  phaseBadge.textContent = 'Act II · Backstage Scramble!';
}

function enterConcert(): void {
  phase = 'act3-concert';
  phaseTime = 0;
  isPaused = false;
  flySfxPlayed = false;
  lastBeatBurstTime = 0;

  bikeRider.setAttribute('opacity', '0');
  pelicanRunner.setAttribute('opacity', '0');
  strayWheel.setAttribute('opacity', '0');
  peliSingerRig.setAttribute('opacity', '1');
  peliShadow.setAttribute('opacity', '0.58');
  micStand.setAttribute('transform', 'translate(62, 62)');
  pelicanFlying.setAttribute('opacity', '0');
  finaleCard.classList.remove('visible');

  phaseBadge.classList.add('visible');
  phaseBadge.textContent = 'Act III · Live Holiday Punk!';
  btnAction.textContent = '⏸ Pause';

  audio.playCurtainWhoosh();
  void audio.playSong();
  fx.spawnBurst(640, 290, 34, true);
}

function enterFinale(): void {
  if (phase === 'act4-finale') return;
  phase = 'act4-finale';
  phaseTime = 0;
  flySfxPlayed = false;
  lastFeatherTime = 0;
  lyricsBar.classList.remove('visible');
  phaseBadge.textContent = 'Finale · Flying Free!';
  btnAction.textContent = '↻ Replay Song';
  audio.playMicDropAndFly();
  fx.spawnBurst(640, 440, 40, true);
}

audio.element.addEventListener('ended', () => {
  if (phase === 'act3-concert') {
    enterFinale();
  }
});

// UI Buttons
btnStartShow.addEventListener('click', (e) => {
  e.stopPropagation();
  startFullShow();
});

btnJumpBand.addEventListener('click', (e) => {
  e.stopPropagation();
  startConcertDirectly();
});

btnReplay.addEventListener('click', (e) => {
  e.stopPropagation();
  startFullShow();
});

btnEncore.addEventListener('click', (e) => {
  e.stopPropagation();
  startFullShow();
});

btnReplaySong.addEventListener('click', (e) => {
  e.stopPropagation();
  startConcertDirectly();
});

btnAction.addEventListener('click', (e) => {
  e.stopPropagation();
  if (phase === 'act1-bike' || phase === 'act2-run') {
    enterConcert();
  } else if (phase === 'act3-concert') {
    isPaused = audio.togglePause();
    btnAction.textContent = isPaused ? '▶ Resume' : '⏸ Pause';
  } else if (phase === 'act4-finale') {
    startConcertDirectly();
  }
});

btnLyrics.addEventListener('click', (e) => {
  e.stopPropagation();
  showLyrics = !showLyrics;
  btnLyrics.classList.toggle('active', showLyrics);
  if (!showLyrics) lyricsBar.classList.remove('visible');
});

btnMute.addEventListener('click', (e) => {
  e.stopPropagation();
  const next = !audio.isMuted();
  audio.setMuted(next);
  btnMute.textContent = next ? 'Sound: Off' : 'Sound: On';
});

progressWrap.addEventListener('click', (e) => {
  e.stopPropagation();
  if (phase !== 'act3-concert') return;
  const rect = progressWrap.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(0.99, (e.clientX - rect.left) / rect.width));
  audio.element.currentTime = ratio * audio.duration;
});

// Interactive Stage Click -> Festive confetti & rock sparks!
stageViewport.addEventListener('click', (e) => {
  if (phase === 'ready') return;
  const rect = stageViewport.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * 1280;
  const sy = ((e.clientY - rect.top) / rect.height) * 720;
  fx.spawnBurst(sx, sy, 22, true);
});

// Animate twinkling fairy lights & starry sky
function animateAmbientDecor(t: number, levels: AudioLevels, isHype: boolean): void {
  const pulse = isHype ? 0.55 + levels.energy * 0.45 : 0.45 + levels.energy * 0.35;
  for (let i = 0; i < fairyBulbs.length; i++) {
    const bulb = fairyBulbs[i];
    if (!bulb) continue;
    const wave = 0.5 + 0.5 * Math.sin(t * (isHype ? 9 : 4.2) + i * 1.15);
    const glow = bulb.firstElementChild as SVGCircleElement | null;
    if (glow) {
      glow.setAttribute('opacity', (0.18 + wave * 0.55 * pulse).toFixed(2));
    }
  }
  for (let i = 0; i < bgStars.length; i++) {
    const star = bgStars[i];
    if (!star) continue;
    const twinkle = 0.45 + 0.55 * Math.sin(t * 2.4 + i * 1.7);
    star.setAttribute('opacity', twinkle.toFixed(2));
  }
}

function updateAct1Bike(t: number): void {
  // Rides all the way across left -> right from t=0..5.8s, then offstage crash!
  const rideDuration = 5.85;
  const p = Math.min(1, t / rideDuration);
  const x = -230 + p * 1740; // -230 -> 1510 (completely off right frame!)
  const pedalAngle = t * 440;
  const bob = Math.sin(t * 14) * 3.5;

  bikeRider.setAttribute('transform', `translate(${x.toFixed(1)}, ${(585 + bob).toFixed(1)})`);
  bikeWheelRear.setAttribute('transform', `translate(-62, 2) rotate(${(pedalAngle * 1.15).toFixed(1)})`);
  bikeWheelFront.setAttribute('transform', `translate(66, 2) rotate(${(pedalAngle * 1.15).toFixed(1)})`);
  bikeCrank.setAttribute('transform', `translate(-6, 4) rotate(${pedalAngle.toFixed(1)})`);

  // Pump legs roughly in sync with crank
  const rad = (pedalAngle * Math.PI) / 180;
  const lfY = Math.sin(rad) * 14;
  const lbY = -lfY;
  bikeLegFront.setAttribute('transform', `translate(${(Math.cos(rad) * 8).toFixed(1)}, ${lfY.toFixed(1)})`);
  bikeLegBack.setAttribute('transform', `translate(${(-Math.cos(rad) * 8).toFixed(1)}, ${lbY.toFixed(1)})`);
  bikePelicanBody.setAttribute('transform', `translate(-16, ${(-78 + Math.sin(rad * 2) * 2.5).toFixed(1)})`);

  // Bike dust puffs
  if (p < 0.92 && t - lastDustTime > 0.2) {
    lastDustTime = t;
    fx.spawnDust(x - 84, 622, 2);
  }

  // Squeaky pedals
  if (p > 0.12 && p < 0.85 && t - lastSqueakTime > 1.15) {
    lastSqueakTime = t;
    audio.playPedalSqueak();
  }

  // Bike bell rings + visual ring arcs
  if (!bell1Played && t > 1.55) {
    bell1Played = true;
    audio.playBikeBell();
  }
  if (!bell2Played && t > 3.75) {
    bell2Played = true;
    audio.playBikeBell();
  }
  const ringing = (t > 1.55 && t < 2.05) || (t > 3.75 && t < 4.25);
  bikeBellRing.setAttribute('opacity', ringing ? (0.65 + Math.sin(t * 45) * 0.35).toFixed(2) : '0');

  // Comic grumble bubbles
  if (t > 0.7 && t < 2.15) {
    bikeSpeech.setAttribute('opacity', '1');
    bikeSpeechText.textContent = 'AGAIN?!';
  } else if (t > 2.4 && t < 3.75) {
    bikeSpeech.setAttribute('opacity', '1');
    bikeSpeechText.textContent = 'MY KNEES!';
  } else if (t > 4.0 && t < 5.3) {
    bikeSpeech.setAttribute('opacity', '1');
    bikeSpeechText.textContent = 'NO MORE BIKES!';
  } else {
    bikeSpeech.setAttribute('opacity', '0');
  }

  // Offstage bike crash + stray rolling wheel!
  if (t >= 5.95) {
    if (!crashPlayed) {
      crashPlayed = true;
      audio.playBikeCrash();
      fx.spawnBurst(1250, 565, 16, false);
    }
    const ct = t - 5.95;
    const wheelProgress = easeOutCubic(ct / 1.35);
    const wx = 1340 - wheelProgress * 285;
    const wrot = -wheelProgress * 520;
    strayWheel.setAttribute('opacity', '1');
    strayWheel.setAttribute('transform', `translate(${wx.toFixed(1)}, 586) rotate(${wrot.toFixed(1)})`);
  }

  if (t >= 7.25) {
    enterAct2Run();
  }
}

function updateAct2Run(t: number): void {
  // Stray wheel sits quietly on right apron
  const runEnd = 1.65;
  const slipEnd = 2.35;
  const actEnd = 2.85;

  if (t <= runEnd) {
    const p = t / runEnd;
    const x = 1380 - p * 732; // sprints right -> center gap (648)
    const hop = Math.abs(Math.sin(t * 22)) * -14;
    pelicanRunner.setAttribute('opacity', '1');
    pelicanRunner.setAttribute('transform', `translate(${x.toFixed(1)}, ${(560 + hop).toFixed(1)})`);

    const stride = Math.sin(t * 28);
    runLegL.setAttribute('transform', `translate(-4, 24) rotate(${(stride * 52).toFixed(1)})`);
    runLegR.setAttribute('transform', `translate(8, 24) rotate(${(-stride * 52).toFixed(1)})`);
    runWingL.setAttribute('transform', `translate(-14, -22) rotate(${(stride * 38).toFixed(1)})`);
    runWingR.setAttribute('transform', `translate(10, -18) rotate(${(-stride * 42).toFixed(1)})`);

    if (t - lastStepTime > 0.13) {
      lastStepTime = t;
      audio.playFootstep();
    }
    if (t - lastDustTime > 0.14) {
      lastDustTime = t;
      fx.spawnDust(x + 42, 622, 2);
    }
    setCurtains(0, 0, 0);
  } else if (t <= slipEnd) {
    // Slipping between the center gap of the curtains!
    if (!curtainGapWhoosh) {
      curtainGapWhoosh = true;
      audio.playCurtainWhoosh();
    }
    const sp = (t - runEnd) / (slipEnd - runEnd);
    const gap = Math.sin(sp * Math.PI) * 58;
    const sway = Math.sin(sp * Math.PI * 3) * (1 - sp);
    setCurtains(0, gap, sway);

    // Squeeze and vanish through the curtain gap
    const x = 648 - sp * 10;
    const sx = Math.max(0.15, 1 - sp * 0.85);
    const op = Math.max(0, 1 - sp * 1.45);
    pelicanRunner.setAttribute('opacity', op.toFixed(2));
    pelicanRunner.setAttribute('transform', `translate(${x.toFixed(1)}, 558) scale(${sx.toFixed(2)}, 1)`);
  } else {
    // Curtains wiggle mischievously as pelican takes his spot backstage!
    pelicanRunner.setAttribute('opacity', '0');
    peliSingerRig.setAttribute('opacity', '1');
    peliShadow.setAttribute('opacity', '0.58');
    const wp = (t - slipEnd) / (actEnd - slipEnd);
    const wiggle = Math.sin(wp * Math.PI * 4) * (1 - wp) * 1.4;
    setCurtains(0, Math.abs(wiggle) * 8, wiggle);
    strayWheel.setAttribute('opacity', Math.max(0, 1 - wp * 1.8).toFixed(2));
  }

  if (t >= actEnd) {
    enterConcert();
  }
}

function updateBandAnimation(
  t: number,
  levels: AudioLevels,
  section: SongSection,
  isSinging: boolean,
  isCheeringFinale = false,
): void {
  const bpmRad = t * ((178 / 60) * Math.PI); // 178 BPM beat oscillator!
  const hype = section === 'chorus' || section === 'outro' || section === 'bridge' ? 1.35 : 1.0;

  // Neon sign glow pulse
  const neonScale = 1 + levels.bass * 0.045 * hype;
  neonMarquee.setAttribute('transform', `translate(640, 174) scale(${neonScale.toFixed(3)})`);

  // Amp speaker cones thump on bass!
  const coneScale = 1 + levels.bass * 0.14;
  for (let i = 0; i < ampCones.length; i++) {
    const cone = ampCones[i];
    if (!cone) continue;
    const cx = i % 2 === 0 ? -23 : 23;
    const cy = i % 4 < 2 ? 32 : 74;
    cone.setAttribute('transform', `translate(${cx}, ${cy}) scale(${coneScale.toFixed(3)})`);
  }

  // 1. OCTOPUS ON DRUMS (8-armed punk fury!)
  const octoBob = Math.sin(bpmRad * 2) * (4 + levels.energy * 9 * hype);
  const octoTilt = Math.sin(bpmRad) * (4 + levels.energy * 7);
  octoHead.setAttribute('transform', `translate(0, ${octoBob.toFixed(1)}) rotate(${octoTilt.toFixed(1)})`);

  const drumSpeed = isCheeringFinale ? 6 : 22 + levels.energy * 14;
  const armOffsets: Array<[number, number]> = [
    [-45, 22], [45, 22], [-42, 42], [42, 42], [-26, 52], [26, 52],
  ];
  for (let i = 0; i < octoArms.length; i++) {
    const arm = octoArms[i];
    const offset = armOffsets[i];
    if (!arm || !offset) continue;
    const [ax, ay] = offset;
    const hit = isCheeringFinale
      ? Math.sin(t * 7 + i) * 18 - 28
      : Math.sin(t * drumSpeed + i * 1.9) * (16 + levels.highs * 24 + levels.bass * 12);
    arm.setAttribute('transform', `translate(${ax}, ${ay}) rotate(${hit.toFixed(1)})`);
  }

  const kickScale = isCheeringFinale ? 1 : 1 + levels.bass * 0.16;
  kickDrum.setAttribute('transform', `translate(0, 26) scale(${kickScale.toFixed(3)})`);

  const cymWobbleL = isCheeringFinale ? 0 : Math.sin(t * 36) * (levels.highs * 14 + (levels.beat ? 9 : 0));
  const cymWobbleR = isCheeringFinale ? 0 : Math.cos(t * 34) * (levels.highs * 14 + (levels.beat ? 9 : 0));
  cymbalLeft.setAttribute('transform', `translate(-116, -64) rotate(${cymWobbleL.toFixed(1)})`);
  cymbalRight.setAttribute('transform', `translate(116, -64) rotate(${cymWobbleR.toFixed(1)})`);
  cymbalHihat.setAttribute(
    'transform',
    `translate(-88, ${(-14 - levels.highs * 5).toFixed(1)})`,
  );

  // 2. SHARK ON LEAD GUITAR
  const sharkBounce = Math.abs(Math.sin(bpmRad)) * -(6 + levels.energy * 14 * hype);
  const sharkRock = Math.sin(bpmRad * 0.5) * (isCheeringFinale ? 8 : 5 + levels.energy * 7);
  sharkRig.setAttribute('transform', `translate(0, ${sharkBounce.toFixed(1)}) rotate(${sharkRock.toFixed(1)})`);
  sharkHead.setAttribute(
    'transform',
    `translate(0, -68) rotate(${(Math.sin(bpmRad * 2) * (6 + levels.mids * 10)).toFixed(1)})`,
  );
  const jawOpen = isCheeringFinale ? 4 : section === 'chorus' ? 2 + levels.mids * 7 : levels.mids * 3;
  sharkJaw.setAttribute('transform', `translate(0, ${jawOpen.toFixed(1)})`);

  const guitarTilt = isCheeringFinale ? -38 + Math.sin(t * 8) * 8 : -20 - levels.highs * 15 - (section === 'riff' ? 12 : 0);
  sharkGuitar.setAttribute('transform', `translate(6, 4) rotate(${guitarTilt.toFixed(1)})`);

  const strumY = isCheeringFinale ? -14 + Math.sin(t * 10) * 6 : Math.sin(t * 38) * (7 + levels.mids * 12 + levels.highs * 8);
  sharkStrumFin.setAttribute('transform', `translate(-32, ${(-8 + strumY * 0.45).toFixed(1)}) rotate(${(strumY * 1.3).toFixed(1)})`);
  const fretSlide = isCheeringFinale ? 0 : Math.sin(t * 7.5) * 16;
  sharkFretFin.setAttribute('transform', `translate(${(64 + fretSlide).toFixed(1)}, 4)`);

  // 3. CRAB ON BASS
  const crabScuttleX = Math.sin(bpmRad) * (isCheeringFinale ? 10 : 8 + levels.bass * 16);
  const crabBounceY = Math.abs(Math.cos(bpmRad)) * -(4 + levels.bass * 12 * hype);
  crabRig.setAttribute('transform', `translate(${crabScuttleX.toFixed(1)}, ${crabBounceY.toFixed(1)})`);

  const eyeWobble = Math.sin(bpmRad * 2) * (4 + levels.bass * 7);
  crabEyes.setAttribute('transform', `rotate(${eyeWobble.toFixed(1)})`);

  const legCycle = Math.sin(bpmRad * 2) * 8;
  crabLegsL.setAttribute('transform', `rotate(${legCycle.toFixed(1)})`);
  crabLegsR.setAttribute('transform', `rotate(${(-legCycle).toFixed(1)})`);

  const bassRock = isCheeringFinale ? 8 + Math.sin(t * 8) * 8 : 18 + levels.bass * 10;
  crabBass.setAttribute('transform', `translate(-8, 6) rotate(${bassRock.toFixed(1)})`);

  const slapRot = isCheeringFinale ? -25 + Math.sin(t * 9) * 16 : Math.sin(bpmRad * 2) * (12 + levels.bass * 24);
  crabClawStrum.setAttribute('transform', `translate(26, 6) rotate(${slapRot.toFixed(1)})`);
  const bassFretX = isCheeringFinale ? 0 : Math.sin(t * 5.2) * 12;
  crabClawFret.setAttribute('transform', `translate(${(-82 + bassFretX).toFixed(1)}, ${(-26 + bassFretX * 0.3).toFixed(1)})`);

  // 4. PELICAN LEAD SINGER (during concert!)
  if (!isCheeringFinale) {
    const peliJump = Math.abs(Math.sin(bpmRad)) * -(7 + levels.energy * 18 * hype);
    const peliLean = Math.sin(bpmRad * 0.5) * (4 + levels.mids * 8);
    peliSingerRig.setAttribute('transform', `translate(0, ${peliJump.toFixed(1)}) rotate(${peliLean.toFixed(1)})`);
    peliShadow.setAttribute('rx', (58 - Math.abs(peliJump) * 0.6).toFixed(1));

    const headBang = Math.sin(bpmRad * 2) * (5 + levels.mids * 11 * hype);
    peliHead.setAttribute('transform', `translate(0, -68) rotate(${headBang.toFixed(1)})`);
    peliHat.setAttribute('transform', `translate(-4, -38) rotate(${(-14 + headBang * 0.7).toFixed(1)})`);

    // Singing Beak & Throat Pouch synced to vocals!
    const syllable = 0.5 + 0.5 * Math.sin(t * 26) * Math.cos(t * 11.5);
    const vocalOpen = isSinging ? (0.35 + levels.mids * 0.95) * (0.45 + syllable * 0.75) * hype : levels.mids * 0.2;
    const upperAngle = -Math.min(26, vocalOpen * 16);
    const lowerAngle = Math.min(38, vocalOpen * 26);
    const pouchScaleY = 1 + Math.min(0.42, vocalOpen * 0.32);

    peliBeakUpper.setAttribute('transform', `translate(14, -12) rotate(${upperAngle.toFixed(1)})`);
    peliBeakLower.setAttribute(
      'transform',
      `translate(14, -8) rotate(${lowerAngle.toFixed(1)}) scale(1, ${pouchScaleY.toFixed(3)})`,
    );

    const wingPump = Math.sin(bpmRad * 2) * (10 + levels.energy * 24 * hype) - (section === 'chorus' ? 18 : 0);
    peliWingR.setAttribute('transform', `translate(38, -24) rotate(${wingPump.toFixed(1)})`);
    peliWingL.setAttribute('transform', `translate(-38, -22) rotate(${(-wingPump * 0.3).toFixed(1)})`);
  }

  // 5. Cheering Punk Crowd Silhouettes
  const crowdXs = [95, 165, 245, 330, 425, 525, 755, 855, 945, 1035, 1118, 1188];
  for (let i = 0; i < crowdMembers.length; i++) {
    const el = crowdMembers[i];
    const bx = crowdXs[i];
    if (!el || bx === undefined) continue;
    const baseY = 720 - (44 + (i % 3) * 4);
    const bounce = Math.abs(Math.sin(bpmRad + i * 0.7)) * -(4 + levels.energy * 14 * hype);
    el.setAttribute('transform', `translate(${bx}, ${(baseY + bounce).toFixed(1)})`);
  }
}

function updateAct3Concert(t: number, levels: AudioLevels): { section: SongSection } {
  // Smoothly sweep the heavy velvet curtains open over the first 1.15s!
  curtainOpenAmount = easeInOutCubic(t / 1.15);
  setCurtains(curtainOpenAmount);
  crowdLayer.setAttribute('opacity', Math.min(1, t / 0.9).toFixed(2));

  const songTime = audio.currentTime;
  const dur = audio.duration;
  progressFill.style.width = `${Math.min(100, (songTime / dur) * 100).toFixed(1)}%`;

  const cue = getLyricCueAt(songTime);
  if (showLyrics) {
    lyricsBar.classList.add('visible');
    lyricsBar.classList.toggle('chorus', cue.section === 'chorus' || cue.section === 'outro' || cue.section === 'bridge');
    lyricsTag.textContent = cue.label;
    lyricsLine.textContent = cue.text;
  } else {
    lyricsBar.classList.remove('visible');
  }

  updateBandAnimation(globalTime, levels, cue.section, cue.singing, false);

  // Beat confetti/sparks on big chorus hits
  if (
    (cue.section === 'chorus' || cue.section === 'outro') &&
    levels.beat &&
    globalTime - lastBeatBurstTime > 1.35
  ) {
    lastBeatBurstTime = globalTime;
    const bx = 260 + Math.random() * 760;
    const by = 220 + Math.random() * 190;
    fx.spawnBurst(bx, by, 14, true);
  }

  // Trigger grand fly-away finale right as final chord rings out!
  if (songTime >= SONG_FINALE_TRIGGER_TIME && !isPaused) {
    enterFinale();
  }

  return { section: cue.section };
}

function updateAct4Finale(t: number, levels: AudioLevels): void {
  setCurtains(1);
  crowdLayer.setAttribute('opacity', '1');
  progressFill.style.width = '100%';

  // Keep shark, octopus, and crab cheering joyfully below!
  updateBandAnimation(globalTime, levels, 'outro', false, true);

  // 0.0 -> 0.55s: Mic drop + launch crouch
  if (t < 0.55) {
    const p = t / 0.55;
    const micFall = easeInOutCubic(p) * 82;
    micStand.setAttribute('transform', `translate(${(62 + p * 18).toFixed(1)}, 62) rotate(${micFall.toFixed(1)})`);
    peliSingerRig.setAttribute('transform', `translate(0, ${(Math.sin(p * Math.PI) * 18).toFixed(1)}) scale(${(1 + p * 0.08).toFixed(2)}, ${(1 - p * 0.1).toFixed(2)})`);
    peliSingerRig.setAttribute('opacity', '1');
    pelicanFlying.setAttribute('opacity', '0');
  } else {
    // Mic stays dropped on stage floor
    micStand.setAttribute('transform', 'translate(80, 62) rotate(84)');
    peliSingerRig.setAttribute('opacity', '0');
    peliShadow.setAttribute('opacity', Math.max(0, 0.58 - (t - 0.55) * 0.9).toFixed(2));

    // Pelican spreads giant wings & flies heroically across the starry moonlit sky!!
    const ft = t - 0.55;
    const flightDur = 4.6;
    const p = Math.min(1, ft / flightDur);

    // Sweeping parabolic flight arc: (640, 485) -> sweeps left-up -> arcs across full moon (1015, 175) -> exits upper right (1350, 55)!
    const inv = 1 - p;
    const p0x = 640, p0y = 485;
    const p1x = 520, p1y = 210;
    const p2x = 1005, p2y = 178;
    const p3x = 1365, p3y = 58;

    const fxPos =
      inv * inv * inv * p0x +
      3 * inv * inv * p * p1x +
      3 * inv * p * p * p2x +
      p * p * p * p3x;
    const fyPos =
      inv * inv * inv * p0y +
      3 * inv * inv * p * p1y +
      3 * inv * p * p * p2y +
      p * p * p * p3y;

    const scale = Math.max(0.22, 1.05 - p * 0.78);
    const flap = Math.sin(ft * 12.5);
    const tilt = -18 + Math.sin(ft * 4) * 5 + p * 8;
    const flyOp = p > 0.92 ? Math.max(0, 1 - (p - 0.92) / 0.08) : 1;

    pelicanFlying.setAttribute('opacity', flyOp.toFixed(2));
    pelicanFlying.setAttribute(
      'transform',
      `translate(${fxPos.toFixed(1)}, ${fyPos.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${scale.toFixed(3)})`,
    );

    // Deep majestic wingbeats!
    const frontWingScaleY = 0.25 + flap * 0.95;
    const backWingScaleY = 0.25 + Math.sin(ft * 12.5 - 0.4) * 0.95;
    flyWingFront.setAttribute('transform', `translate(-4, 2) scale(1, ${frontWingScaleY.toFixed(3)})`);
    flyWingBack.setAttribute('transform', `translate(6, -12) scale(1, ${backWingScaleY.toFixed(3)})`);

    if (p < 0.95 && t - lastFeatherTime > 0.14) {
      lastFeatherTime = t;
      fx.spawnFeatherTrail(fxPos, fyPos);
    }

    if (!flySfxPlayed && ft > 1.8) {
      flySfxPlayed = true;
      fx.spawnBurst(1015, 175, 30, true);
    }
  }

  if (t >= 4.25) {
    finaleCard.classList.add('visible');
  }
}

// Main 60fps animation loop
let lastFrame = performance.now();

function tick(now: number): void {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;

  if (!isPaused) {
    globalTime += dt;
    phaseTime += dt;
  }

  const levels: AudioLevels = audio.sample();
  let fxMode: 'closed' | 'concert' | 'finale' = 'closed';
  let currentSection: SongSection = 'intro';

  if (phase === 'ready') {
    setCurtains(0);
    fxMode = 'closed';
  } else if (phase === 'act1-bike') {
    updateAct1Bike(phaseTime);
    fxMode = 'closed';
  } else if (phase === 'act2-run') {
    updateAct2Run(phaseTime);
    fxMode = 'closed';
  } else if (phase === 'act3-concert') {
    const res = updateAct3Concert(phaseTime, levels);
    currentSection = res.section;
    fxMode = 'concert';
  } else if (phase === 'act4-finale') {
    updateAct4Finale(phaseTime, levels);
    currentSection = 'outro';
    fxMode = 'finale';
  }

  animateAmbientDecor(
    globalTime,
    levels,
    phase === 'act3-concert' && (currentSection === 'chorus' || currentSection === 'outro'),
  );
  fx.render(dt, fxMode, levels, currentSection);

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
