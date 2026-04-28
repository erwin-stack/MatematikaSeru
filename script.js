/* ====================================================
   MatematikaSeru! - script.js
   Perkalian, Pembagian, Baca Jam, Statistik Dasar
   ==================================================== */

// ─── STATE ───────────────────────────────────────────
const state = {
  mode: null,
  questions: [],
  current: 0,
  correct: 0,
  lives: 3,
  streak: 0,
  totalScore: 0,
  badges: JSON.parse(localStorage.getItem('ms_badges') || '[]'),
};

// ─── AUDIO (Web Audio API) ────────────────────────────
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getAudio() {
  if (!audioCtx) audioCtx = new AudioCtx();
  return audioCtx;
}

function playCorrect() {
  try {
    const ctx = getAudio();
    const notes = [523.25, 659.25, 783.99]; // C5 E5 G5
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.35);
    });
  } catch(e) {}
}

function playWrong() {
  try {
    const ctx = getAudio();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  } catch(e) {}
}

function playComplete() {
  try {
    const ctx = getAudio();
    const melody = [523,587,659,698,784,880,988,1047];
    melody.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.25);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.3);
    });
  } catch(e) {}
}

function playTick() {
  try {
    const ctx = getAudio();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.1);
  } catch(e) {}
}

// ─── STARS BACKGROUND ─────────────────────────────────
function initStars() {
  const bg = document.getElementById('starsBg');
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 3 + 1;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%; top:${Math.random()*100}%;
      --dur:${(Math.random()*3+2).toFixed(1)}s;
      --delay:${(Math.random()*4).toFixed(1)}s;
    `;
    bg.appendChild(s);
  }
}

// ─── SCREENS ──────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  el.classList.add('active');
}

function goHome() {
  showScreen('homeScreen');
  renderBadges();
}

// ─── QUESTION GENERATORS ──────────────────────────────

function genPerkalian() {
  const qs = [];
  const pairs = [];
  while (pairs.length < 10) {
    const a = Math.floor(Math.random() * 9) + 2;
    const b = Math.floor(Math.random() * 9) + 2;
    if (!pairs.some(p => p[0]===a && p[1]===b)) pairs.push([a, b]);
  }
  pairs.forEach(([a, b]) => {
    const ans = a * b;
    qs.push({ text: `${a} × ${b} = ?`, answer: ans, choices: genChoices(ans, 1, 100) });
  });
  return qs;
}

function genPembagian() {
  const qs = [];
  while (qs.length < 10) {
    const b = Math.floor(Math.random() * 9) + 2;
    const ans = Math.floor(Math.random() * 9) + 2;
    const a = b * ans;
    qs.push({ text: `${a} ÷ ${b} = ?`, answer: ans, choices: genChoices(ans, 1, 50) });
  }
  return qs;
}

function genChoices(correct, min, max) {
  const set = new Set([correct]);
  const offsets = [-3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  shuffle(offsets);
  for (const o of offsets) {
    const c = correct + o;
    if (c >= min && c <= max && c !== correct) set.add(c);
    if (set.size === 4) break;
  }
  while (set.size < 4) {
    const r = Math.floor(Math.random() * (max - min + 1)) + min;
    set.add(r);
  }
  return shuffle([...set]);
}

function genJam() {
  const qs = [];
  const types = [];
  for (let i = 0; i < 10; i++) {
    const hour = Math.floor(Math.random() * 12) + 1;
    const minuteOptions = [0, 15, 30, 45];
    const min = minuteOptions[Math.floor(Math.random() * minuteOptions.length)];
    const label = formatTime(hour, min);
    const wrongTimes = genWrongTimes(hour, min);
    qs.push({ hour, min, answer: label, choices: shuffle([label, ...wrongTimes]) });
  }
  return qs;
}

function formatTime(h, m) {
  const hh = h;
  const mm = m === 0 ? '00' : m;
  return `${hh}.${mm}`;
}

function genWrongTimes(h, m) {
  const wrongs = [];
  const offsets = [-2, -1, 1, 2, 3, -3];
  for (const o of offsets) {
    let nh = ((h - 1 + o + 24) % 12) + 1;
    wrongs.push(formatTime(nh, m));
    if (wrongs.length === 3) break;
  }
  return wrongs;
}

function genStatistik() {
  const qs = [];
  const statTypes = ['mean', 'modus', 'median'];
  for (let i = 0; i < 10; i++) {
    const type = statTypes[i % 3];
    let data, answer;
    if (type === 'mean') {
      data = Array.from({length: 5}, () => Math.floor(Math.random() * 8) + 1);
      answer = Math.round(data.reduce((a, b) => a + b, 0) / data.length);
      qs.push({
        type,
        data,
        answer,
        choices: genChoices(answer, 1, 15),
        question: `Berapa RATA-RATA (mean) dari data ini?`
      });
    } else if (type === 'modus') {
      data = [2, 3, 4, 3, 5, 3, 6];
      const nums = [2,3,4,5,6,7,8];
      const modus = nums[Math.floor(Math.random() * (nums.length - 1))];
      data = shuffle([modus, modus, modus, ...Array.from({length: 4}, () => {
        let v; do { v = Math.floor(Math.random()*8)+1; } while (v === modus); return v;
      })]);
      answer = modus;
      qs.push({
        type,
        data,
        answer,
        choices: genChoices(answer, 1, 10),
        question: `Berapa MODUS (nilai paling sering) dari data ini?`
      });
    } else {
      data = Array.from({length: 5}, () => Math.floor(Math.random() * 10) + 1);
      const sorted = [...data].sort((a, b) => a - b);
      answer = sorted[2];
      qs.push({
        type,
        data,
        answer,
        choices: genChoices(answer, 1, 15),
        question: `Berapa MEDIAN (nilai tengah) dari data ini?`
      });
    }
  }
  return qs;
}

// ─── GAME FLOW ────────────────────────────────────────
function startGame(mode) {
  playTick();
  state.mode = mode;
  state.current = 0;
  state.correct = 0;
  state.lives = 3;
  state.streak = 0;

  if (mode === 'perkalian') state.questions = genPerkalian();
  else if (mode === 'pembagian') state.questions = genPembagian();
  else if (mode === 'jam') state.questions = genJam();
  else if (mode === 'statistik') state.questions = genStatistik();

  // Update UI
  const titles = { perkalian:'✖️ Perkalian', pembagian:'➗ Pembagian', jam:'🕐 Baca Jam', statistik:'📊 Statistik' };
  document.getElementById('gameTitle').textContent = titles[mode];
  updateLives();

  // Show correct panel
  document.getElementById('mathPanel').style.display = 'none';
  document.getElementById('clockPanel').style.display = 'none';
  document.getElementById('statsPanel').style.display = 'none';
  if (mode === 'perkalian' || mode === 'pembagian') document.getElementById('mathPanel').style.display = 'flex';
  else if (mode === 'jam') document.getElementById('clockPanel').style.display = 'flex';
  else if (mode === 'statistik') document.getElementById('statsPanel').style.display = 'flex';

  // Fix panel flex display
  document.querySelectorAll('.panel').forEach(p => {
    if (p.style.display === 'flex') p.style.display = 'flex';
  });

  showScreen('gameScreen');
  loadQuestion();
}

function loadQuestion() {
  const q = state.questions[state.current];
  const pct = ((state.current) / 10 * 100);
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('questionNum').textContent = `${state.current + 1}/10`;

  if (state.mode === 'perkalian' || state.mode === 'pembagian') {
    loadMathQuestion(q);
  } else if (state.mode === 'jam') {
    loadClockQuestion(q);
  } else {
    loadStatsQuestion(q);
  }
}

// ── Math ──
function loadMathQuestion(q) {
  const card = document.getElementById('questionCard');
  card.classList.remove('pop');
  void card.offsetWidth;
  card.classList.add('pop');
  document.getElementById('questionText').textContent = q.text;
  document.getElementById('feedbackMsg').textContent = '';
  document.getElementById('feedbackMsg').className = 'feedback-msg';

  const grid = document.getElementById('answerGrid');
  grid.innerHTML = '';
  q.choices.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.textContent = c;
    btn.onclick = () => handleAnswer(c, q.answer, btn, grid, 'feedbackMsg');
    grid.appendChild(btn);
  });
}

// ── Clock ──
function loadClockQuestion(q) {
  drawClock(q.hour, q.min);
  document.getElementById('clockFeedbackMsg').textContent = '';
  document.getElementById('clockFeedbackMsg').className = 'feedback-msg';

  const grid = document.getElementById('clockAnswerGrid');
  grid.innerHTML = '';
  q.choices.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.style.fontSize = '1.3rem';
    btn.textContent = `Pukul ${c}`;
    btn.onclick = () => handleAnswer(c, q.answer, btn, grid, 'clockFeedbackMsg');
    grid.appendChild(btn);
  });
}

function drawClock(hour, minute) {
  const svg = document.getElementById('clockSvg');

  // Hour marks
  const marksG = document.getElementById('hourMarks');
  marksG.innerHTML = '';
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * 360;
    const rad = (angle - 90) * Math.PI / 180;
    const x1 = 100 + 80 * Math.cos(rad);
    const y1 = 100 + 80 * Math.sin(rad);
    const x2 = 100 + 90 * Math.cos(rad);
    const y2 = 100 + 90 * Math.sin(rad);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', x2); line.setAttribute('y2', y2);
    line.setAttribute('stroke', '#ccc'); line.setAttribute('stroke-width', i % 3 === 0 ? '3' : '1.5');
    marksG.appendChild(line);
  }

  // Hour numbers
  const numsG = document.getElementById('hourNums');
  numsG.innerHTML = '';
  for (let i = 1; i <= 12; i++) {
    const angle = ((i / 12) * 360 - 90) * Math.PI / 180;
    const x = 100 + 66 * Math.cos(angle);
    const y = 100 + 66 * Math.sin(angle);
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', x); text.setAttribute('y', y);
    text.setAttribute('text-anchor', 'middle'); text.setAttribute('dominant-baseline', 'central');
    text.setAttribute('font-size', '14'); text.setAttribute('font-weight', 'bold');
    text.setAttribute('font-family', 'Fredoka One, cursive');
    text.setAttribute('fill', '#2d3436');
    text.textContent = i;
    numsG.appendChild(text);
  }

  // Hands
  const hourAngle = ((hour % 12) / 12 * 360 + minute / 60 * 30 - 90) * Math.PI / 180;
  const minAngle = (minute / 60 * 360 - 90) * Math.PI / 180;

  const hLen = 38;
  const mLen = 55;

  const hx = 100 + hLen * Math.cos(hourAngle);
  const hy = 100 + hLen * Math.sin(hourAngle);
  const mx = 100 + mLen * Math.cos(minAngle);
  const my = 100 + mLen * Math.sin(minAngle);

  document.getElementById('hourHand').setAttribute('x2', hx);
  document.getElementById('hourHand').setAttribute('y2', hy);
  document.getElementById('minHand').setAttribute('x2', mx);
  document.getElementById('minHand').setAttribute('y2', my);
}

// ── Stats ──
function loadStatsQuestion(q) {
  document.getElementById('statsQuestion').textContent = q.question;
  document.getElementById('statsFeedbackMsg').textContent = '';
  document.getElementById('statsFeedbackMsg').className = 'feedback-msg';

  const ds = document.getElementById('dataSet');
  ds.innerHTML = '';
  q.data.forEach((n, i) => {
    const chip = document.createElement('div');
    chip.className = 'data-chip';
    chip.style.animationDelay = `${i * 0.07}s`;
    chip.textContent = n;
    ds.appendChild(chip);
  });

  const grid = document.getElementById('statsAnswerGrid');
  grid.innerHTML = '';
  q.choices.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'answer-btn';
    btn.textContent = c;
    btn.onclick = () => handleAnswer(c, q.answer, btn, grid, 'statsFeedbackMsg');
    grid.appendChild(btn);
  });
}

// ─── ANSWER HANDLER ───────────────────────────────────
function handleAnswer(chosen, correct, btn, grid, feedbackId) {
  // Disable all buttons
  grid.querySelectorAll('.answer-btn').forEach(b => b.disabled = true);

  const isCorrect = String(chosen) === String(correct);
  const feedback = document.getElementById(feedbackId);

  if (isCorrect) {
    btn.classList.add('correct');
    state.correct++;
    state.streak++;
    state.totalScore += state.streak >= 3 ? 15 : 10;
    document.getElementById('totalScore').textContent = state.totalScore;
    document.getElementById('streakCount').textContent = state.streak;

    feedback.textContent = getCorrectMsg();
    feedback.className = 'feedback-msg feedback-correct';
    playCorrect();
    if (state.correct % 5 === 0) spawnConfetti();
  } else {
    btn.classList.add('wrong');
    state.streak = 0;
    document.getElementById('streakCount').textContent = 0;
    state.lives--;
    updateLives();

    // Highlight correct answer
    grid.querySelectorAll('.answer-btn').forEach(b => {
      if (String(b.textContent) === String(correct) ||
          b.textContent === `Pukul ${correct}`) {
        b.classList.add('correct');
      }
    });

    const wrongMsgs = ['Hampir! Yang benar adalah ' + correct, 'Ups! Jawaban: ' + correct, 'Coba lagi! Jawaban: ' + correct];
    feedback.textContent = wrongMsgs[Math.floor(Math.random() * wrongMsgs.length)];
    feedback.className = 'feedback-msg feedback-wrong';
    playWrong();
  }

  // Next question delay
  setTimeout(() => {
    state.current++;
    if (state.current >= 10 || state.lives <= 0) {
      showResult();
    } else {
      loadQuestion();
    }
  }, 1400);
}

function getCorrectMsg() {
  const msgs = ['🎉 Hebat!', '✨ Benar!', '🌟 Bagus!', '💪 Top!', '🥳 Luar biasa!', '🔥 Keren!', '⭐ Tepat!'];
  return msgs[Math.floor(Math.random() * msgs.length)];
}

// ─── LIVES ────────────────────────────────────────────
function updateLives() {
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`life${i}`);
    el.classList.toggle('life-lost', i > state.lives);
  }
}

// ─── RESULT ───────────────────────────────────────────
function showResult() {
  playComplete();
  const score = state.correct;

  let emoji, title, msg;
  if (score === 10) { emoji = '🏆'; title = 'Sempurna!'; msg = 'Wah, kamu luar biasa! Semua benar! 🌟'; }
  else if (score >= 8) { emoji = '🥇'; title = 'Keren Banget!'; msg = 'Hampir sempurna! Terus berlatih ya! 💪'; }
  else if (score >= 6) { emoji = '😊'; title = 'Bagus!'; msg = 'Kerja keras yang baik! Latihan lagi untuk lebih jago!'; }
  else if (score >= 4) { emoji = '🙂'; title = 'Lumayan!'; msg = 'Kamu bisa lebih baik! Ayo coba lagi! 📚'; }
  else { emoji = '💪'; title = 'Terus Coba!'; msg = 'Jangan menyerah! Latihan bikin sempurna! 🌈'; }

  document.getElementById('resultEmoji').textContent = emoji;
  document.getElementById('resultTitle').textContent = title;
  document.getElementById('resultCorrect').textContent = score;
  document.getElementById('resultMsg').textContent = msg;

  const stars = score >= 9 ? '⭐⭐⭐' : score >= 6 ? '⭐⭐' : '⭐';
  document.getElementById('scoreStars').textContent = stars;

  // Badge check
  const badge = checkBadge(state.mode, score);
  document.getElementById('resultBadge').textContent = badge ? `🏅 Lencana baru: ${badge}!` : '';

  // Progress fill
  document.getElementById('progressFill').style.width = '100%';
  showScreen('resultScreen');

  if (score >= 8) spawnConfetti(80);
}

function retryGame() { startGame(state.mode); }

// ─── BADGES ───────────────────────────────────────────
const BADGE_DEFS = {
  perkalian: [
    { score: 10, id: 'kali_sempurna', label: '🌟 Master Kali' },
    { score: 8, id: 'kali_hebat', label: '✖️ Jago Kali' },
  ],
  pembagian: [
    { score: 10, id: 'bagi_sempurna', label: '💎 Master Bagi' },
    { score: 8, id: 'bagi_hebat', label: '➗ Jago Bagi' },
  ],
  jam: [
    { score: 10, id: 'jam_sempurna', label: '🕐 Ahli Jam' },
    { score: 8, id: 'jam_hebat', label: '⏰ Bisa Baca Jam' },
  ],
  statistik: [
    { score: 10, id: 'stat_sempurna', label: '📊 Ahli Statistik' },
    { score: 8, id: 'stat_hebat', label: '📈 Jago Statistik' },
  ],
};

function checkBadge(mode, score) {
  const defs = BADGE_DEFS[mode] || [];
  for (const def of defs) {
    if (score >= def.score && !state.badges.includes(def.id)) {
      state.badges.push(def.id);
      localStorage.setItem('ms_badges', JSON.stringify(state.badges));
      return def.label;
    }
  }
  return null;
}

function renderBadges() {
  const allBadges = Object.values(BADGE_DEFS).flat();
  const container = document.getElementById('badgeDisplay');
  container.innerHTML = '';
  if (state.badges.length === 0) {
    container.innerHTML = '<span style="color:rgba(255,255,255,0.4);font-size:0.9rem;">Selesaikan kuis untuk dapatkan lencana!</span>';
    return;
  }
  state.badges.forEach(id => {
    const def = allBadges.find(d => d.id === id);
    if (def) {
      const el = document.createElement('div');
      el.className = 'badge-item';
      el.textContent = def.label;
      container.appendChild(el);
    }
  });
}

// ─── CONFETTI ─────────────────────────────────────────
function spawnConfetti(count = 40) {
  const container = document.getElementById('confettiContainer');
  const colors = ['#FF6B6B','#4ECDC4','#FFE66D','#A29BFE','#55efc4','#fd9644','#ff7675','#74b9ff'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${Math.random() * 10 + 6}px;
      height: ${Math.random() * 10 + 6}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation-duration: ${(Math.random() * 2 + 1.5).toFixed(2)}s;
      animation-delay: ${(Math.random() * 0.5).toFixed(2)}s;
      transform: rotate(${Math.random() * 360}deg);
    `;
    container.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

// ─── UTILS ────────────────────────────────────────────
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── INIT ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initStars();
  renderBadges();

  // Resume audio context on interaction (browser policy)
  document.addEventListener('click', () => {
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }, { once: true });
});
