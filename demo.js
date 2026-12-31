/* The demo on the home page and the Try page: TuneLayer's Home, studio and song screens, with sound that is mixed live.
   Every sample is two files, voice and background, that play in sync, as in the app. Bars and pauses are measured (samples.js). */
(() => {
  const phone = document.getElementById('demo'), hint = document.getElementById('hint');
  const $ = (q, root = phone) => root.querySelector(q), $$ = (q, root = phone) => [...root.querySelectorAll(q)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const percent = v => `${Math.round(v * 100)}%`;

  const VIDEOS = ['sea', 'city', 'hills'];
  const NAMES = { sea: ['Seaside', 'Wind'], city: ['City night', 'Street rumble'], hills: ['Hills', 'Loud hiss'], song: ['Voice over music', 'Demo'] };
  const ICONS = {
    wave: '<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>', split: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 5v14"/>',
    note: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
    play: '<path class="full" d="M7.5 4.8v14.4a.9.9 0 0 0 1.4.75l10.6-7.2a.9.9 0 0 0 0-1.5L8.900 4.050A.9.9 0 0 0 7.500 4.800z"/>',
    pause: '<rect class="full" x="6" y="4.500" width="4.200" height="15" rx="1.300"/><rect class="full" x="13.800" y="4.500" width="4.200" height="15" rx="1.300"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  /* ---- drawn pictures, in place of someone's videos ---- */
  function draw(kind) {
    const W = 360, H = 600, canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const x = canvas.getContext('2d');
    let seed = kind.length * 977 + 31;
    const r = () => { seed = Math.imul(seed ^ seed >>> 15, seed | 1); seed ^= seed + Math.imul(seed ^ seed >>> 7, seed | 61); return ((seed ^ seed >>> 14) >>> 0) / 4294967296; };
    const sky = (...stops) => { const g = x.createLinearGradient(0, 0, 0, H); stops.forEach(([at, c]) => g.addColorStop(at, c)); x.fillStyle = g; x.fillRect(0, 0, W, H); };
    const glow = (X, Y, R, rgb, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, W, H); };
    if (kind === 'hills') {
      sky([0, '#31415F'], [.3, '#B46E60'], [.46, '#F4B36A'], [.55, '#FBD79A']);
      glow(238, 268, 210, '255,236,180', .95);
      x.fillStyle = '#FFF6DA'; x.beginPath(); x.arc(238, 268, 25, 0, 7); x.fill();
      [['#C98A72', 318, 46], ['#9A6263', 352, 56], ['#6C4654', 396, 60], ['#43303F', 452, 62], ['#211923', 520, 54]].forEach(([c, y, a], n) => {
        const s = n * 1.9 + .6; x.fillStyle = c; x.beginPath(); x.moveTo(0, H);
        for (let i = 0; i <= W; i += 2) x.lineTo(i, y - a * (Math.sin(i * .011 + s) * .6 + Math.sin(i * .027 + s * 2.3) * .3 + Math.sin(i * .071 + s * 4) * .09));
        x.lineTo(W, H); x.fill();
      });
    }
    if (kind === 'city') {
      sky([0, '#0D1530'], [.55, '#2A2546'], [.8, '#4A2B3A'], [1, '#150F17']);
      for (let i = 0; i < 13; i++) {
        const w = 24 + r() * 40, h = 150 + r() * 270, X = i * 30 - 20;
        x.fillStyle = `rgba(${12 + i},${15 + i},${32 + i},.8)`; x.fillRect(X, 450 - h, w, h + 200);
        for (let a = X + 6; a < X + w - 6; a += 9) for (let b = 460 - h; b < 440; b += 13) if (r() > .62) {
          x.fillStyle = `rgba(255,${190 + r() * 50 | 0},${110 + r() * 70 | 0},${.25 + r() * .55})`; x.fillRect(a, b, 4, 6);
        }
      }
      x.globalCompositeOperation = 'screen';
      for (let i = 0; i < 46; i++) { x.fillStyle = ['rgba(255,176,60,.34)', 'rgba(230,74,48,.34)', 'rgba(255,226,160,.3)', 'rgba(80,130,220,.26)'][r() * 4 | 0]; x.beginPath(); x.arc(r() * W, 410 + r() * r() * 180, 8 + r() * 25, 0, 7); x.fill(); }
    }
    if (kind === 'sea') {
      sky([0, '#5F9DB8'], [.34, '#BFD9D6'], [.47, '#F6E5C4']);
      glow(110, 270, 170, '255,248,220', .9);
      const g = x.createLinearGradient(0, 284, 0, 470); g.addColorStop(0, '#7FB2B4'); g.addColorStop(1, '#1F6675'); x.fillStyle = g; x.fillRect(0, 284, W, 316);
      for (let i = 0; i < 260; i++) { const y = 288 + Math.pow(r(), 1.6) * 175, w = 6 + (y - 280) * .24 * r() + 4; x.fillStyle = `rgba(255,250,230,${.12 + r() * .4})`; x.fillRect(110 + (r() - .5) * (60 + (y - 280) * 1.7) - w / 2, y, w, 1 + (y - 284) * .012); }
      const shore = i => 476 - i * .05 + Math.sin(i * .02) * 9;
      x.fillStyle = '#E9D3A6'; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 4) x.lineTo(i, shore(i)); x.lineTo(W, H); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 7; x.beginPath(); for (let i = 0; i <= W; i += 4) x.lineTo(i, shore(i)); x.stroke();
    }
    return `url(${canvas.toDataURL('image/jpeg', .86)})`;
  }
  const pictures = Object.fromEntries(VIDEOS.map(k => [k, draw(k)]));

  /* ---- the sound as bars, drawn as the app's SoundBars does ---- */
  function fit(canvas) {
    const scale = Math.min(3, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
    const W = Math.round(w * scale), H = Math.round(h * scale);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const x = canvas.getContext('2d'); x.setTransform(scale, 0, 0, scale, 0, 0); x.clearRect(0, 0, w, h);
    return [x, w, h];
  }
  function pill(x, X, Y, w, h) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, w / 2); else x.rect(X, Y, w, h); x.fill(); }
  function bars(canvas, id, { voice = 1, rest = 1, restAt, done = 1, head = false, removed = [], pitch = 5.5, quiet = '#8F877A' } = {}) {
    const [x, w, h] = fit(canvas), s = SAMPLES[id];
    if (!w || !h) return;
    const slices = s.voice.length, count = clamp(Math.floor(w / pitch), 12, slices), step = w / count, width = step * .62;
    const loudest = (part, i) => Math.max(...part.slice(Math.floor(i * slices / count), Math.floor((i + 1) * slices / count)));
    for (let i = 0; i < count; i++) {
      const at = (i + .5) / count, gone = removed.some(([a, b]) => at * s.length >= a && at * s.length < b);
      const v = loudest(s.voice, i) * voice, all = v + loudest(s.rest, i) * (restAt ? restAt(at) : rest);
      x.globalAlpha = gone ? .3 : at <= done ? 1 : .45;
      const bar = (level, color) => { const tall = gone ? 3 : Math.max(3, Math.min(1, level) * h); x.fillStyle = color; pill(x, i * step + (step - width) / 2, (h - tall) / 2, width, tall); };
      bar(all, quiet);
      if (v > 0 && !gone) bar(v, '#FFCF33');
    }
    x.globalAlpha = 1;
    if (head) { x.fillStyle = '#FFFDF8'; pill(x, clamp(w * done - 1.5, 0, w - 3), 0, 3, h); }
  }

  /* ---- sound ---- */
  let context, voiceGain, restGain;
  const buffers = {};
  function wake() {
    if (!context) {
      // Plays on an iPhone in silent mode too, like a video does.
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not offered here */ }
      context = new (window.AudioContext || window.webkitAudioContext)();
      voiceGain = context.createGain(); restGain = context.createGain();
      voiceGain.connect(context.destination); restGain.connect(context.destination);
    }
    if (context.state !== 'running') return context.resume();
  }
  /* Loads both parts. `progress` gets the real share that has arrived, or null when the size isn't known. */
  function load(id, progress = () => {}) {
    const known = buffers[id];
    if (known) { known.listeners.push(progress); progress(known.share); return known.promise; }
    const entry = buffers[id] = { share: 0, listeners: [progress] };
    const report = share => { entry.share = share; entry.listeners.forEach(tell => tell(share)); };
    const got = [0, 0], size = [0, 0];
    const part = async (name, n) => {
      const answer = await fetch(`samples/${id}-${name}.mp3`);
      if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
      size[n] = Number(answer.headers.get('content-length')) || 0;
      let data;
      if (answer.body && answer.body.getReader) {
        const reader = answer.body.getReader(), chunks = [];
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value); got[n] += value.length;
          report(size[0] && size[1] ? Math.min(1, (got[0] + got[1]) / (size[0] + size[1])) : null);
        }
        data = await new Blob(chunks).arrayBuffer();
      } else data = await answer.arrayBuffer();
      return new Promise((yes, no) => context.decodeAudioData(data, yes, no));
    };
    const both = Promise.all([part('voice', 0), part('rest', 1)]);
    entry.promise = both;
    both.then(() => report(1), () => { delete buffers[id]; });
    return both;
  }

  /* Plays what is kept. All pieces are scheduled ahead on the audio clock, so both parts and every cut are exact. */
  const player = {
    parts: null, id: null, at: 0, playing: false, plan: [], nodes: [], run: 0,
    get length() { return SAMPLES[this.id].length; },
    get removed() {
      const least = { off: Infinity, long: 1.2, all: 0 }[state.cut];
      return SAMPLES[this.id].pauses.filter(([a, b]) => b - a >= least);
    },
    get kept() {
      const pieces = []; let from = 0;
      for (const [a, b] of this.removed) { if (a > from) pieces.push([from, a]); from = b; }
      if (this.length - from > .01) pieces.push([from, this.length]);
      return pieces;
    },
    /* Time as it is heard, without what is cut. */
    heard(t) { return this.kept.reduce((sum, [a, b]) => sum + clamp(t - a, 0, b - a), 0); },
    now() {
      if (!this.playing) return this.at;
      const t = context.currentTime, piece = this.plan.find(p => t < p.end);
      return piece ? piece.from + Math.max(0, t - piece.start) : this.length;
    },
    levels(quick = false) {
      if (!context) return;
      const { voice, rest } = heardLevels();
      [[voiceGain, voice], [restGain, rest]].forEach(([node, v]) => {
        node.gain.cancelScheduledValues(context.currentTime);
        if (quick) node.gain.setValueAtTime(v, context.currentTime); else node.gain.setTargetAtTime(v, context.currentTime, .025);
      });
    },
    start(from) {
      this.stop();
      if (!this.kept.some(([, b]) => b > from + .02)) from = 0;
      let when = context.currentTime + .05;
      const fade = .012;
      for (const [a, b] of this.kept) {
        if (b <= from + .02) continue;
        const begin = Math.max(a, from), length = b - begin;
        this.parts.forEach((buffer, n) => {
          const source = context.createBufferSource(), edge = context.createGain();
          source.buffer = buffer; source.connect(edge); edge.connect(n ? restGain : voiceGain);
          edge.gain.setValueAtTime(0, when); edge.gain.linearRampToValueAtTime(1, when + fade);
          edge.gain.setValueAtTime(1, when + length - fade); edge.gain.linearRampToValueAtTime(0, when + length);
          source.start(when, begin, length);
          this.nodes.push(source, edge);
        });
        this.plan.push({ start: when, end: when + length, from: begin });
        when += length;
      }
      this.playing = true;
      this.levels(true);
    },
    stop() {
      if (this.playing) this.at = this.now();
      this.nodes.forEach(n => { if (n.stop) { try { n.stop(); } catch { /* already over */ } } n.disconnect(); });
      this.nodes = []; this.plan = []; this.playing = false; this.run++;
    },
    async toggle() {
      if (this.playing) { this.stop(); return; }
      const run = ++this.run;
      await wake();
      // Closed, or pressed again, while the sound woke up.
      if (run === this.run && this.parts) this.start(this.at);
    },
    seek(t) { const on = this.playing; this.stop(); this.at = clamp(t, 0, this.length); if (on && this.kept.some(([, b]) => b > this.at + .02)) this.start(this.at); },
    /* The cuts changed: go on from the same place with the new list. */
    replan() { if (this.playing) this.start(this.now()); },
    open(id, parts) { this.stop(); this.id = id; this.parts = parts; this.at = 0; },
    close() { this.stop(); this.parts = null; }
  };

  /* ---- what is on the screen ---- */
  const state = { screen: 'home', tab: 'videos', picked: [], recent: [], id: null, job: 'clean', before: false, voice: 1, rest: .1, cut: 'off', list: null };
  let visit = 0;   // changes with every screen, so a slow download can't open one that was left
  const heardLevels = () => state.before ? { voice: 1, rest: 1 } : { voice: state.voice, rest: state.rest };
  const HINTS = {
    videos: 'Pick a sample, or several, then clean.', audio: 'Open the sample to set the voice and the music apart.', recent: 'What you clean here shows up under Recent.',
    loading: 'The app works on the sound at this point. This sample was done beforehand.',
    clean: 'Press play, then tap Before to hear the noise. All the controls work.', split: 'Press play, then try Voice only and No voice.',
    song: 'Press play, then drag a level or try Voice only.', batch: 'The app cleans them one after another. These were cleaned beforehand.'
  };

  function show(html, name) {
    const had = phone.contains(document.activeElement);
    visit++;
    phone.innerHTML = `<div class="scr">${html}<div class="toast" role="status"></div></div>`;
    hint.textContent = HINTS[name];
    // The button that was pressed is gone, so keep the place for keyboard and VoiceOver.
    if (had) { const first = $('[data-first]'); if (first) first.focus({ preventScroll: true }); }
    return visit;
  }
  let toastTimer;
  function say(text) { const t = $('.toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3600); }

  /* Home */
  const tile = (id, extra = '') => `<i style="background-image:${pictures[id]}"><em>${clock(SAMPLES[id].length)}</em></i>${extra}${NAMES[id][0]}<small>${NAMES[id][1]}</small>`;
  function home(tab = state.tab) {
    player.close(); state.screen = 'home'; state.tab = tab;
    const n = state.picked.length;
    const content = {
      videos: () => `<div class="tiles">${VIDEOS.map(id => `<button type="button" class="tile" data-pick="${id}">${tile(id, '<u aria-hidden="true"></u>')}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn dim" data-say="In the app this opens Photos. Here you have three samples.">Photos</button><button type="button" class="btn dim" data-say="In the app this opens Files. Here you have three samples.">Files</button></div>
        <div class="row"><button type="button" class="btn main" data-go>${icon('wave')}<span></span></button><button type="button" class="btn dim split" data-split>${icon('split')}Split</button></div>`,
      audio: () => `<div class="note"><h4>Songs and recordings</h4><p class="quiet">Split one into the voice and everything else, then set how loud each part is.</p></div>
        <button type="button" class="btn main" data-song>${icon('note')}Open the sample</button>`,
      recent: () => state.recent.length ? `<div class="tiles">${state.recent.map(id => `<button type="button" class="tile" data-open="${id}">${tile(id)}</button>`).join('')}</div>`
        : '<div class="note"><p class="quiet">Nothing here yet. What you clean shows up here.</p></div>'
    }[tab]();
    show(`<div class="bar"><img src="logo.svg" alt=""><b>TuneLayer</b></div><div class="stagearea"></div>
      <div class="panel"><div class="tabs">${['videos', 'audio', 'recent'].map(t => `<button type="button" data-tab="${t}" aria-pressed="${t === tab}"${t === tab ? ' data-first' : ''}>${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>${content}
      <p class="quiet">Works on your iPhone. Nothing is uploaded.</p></div>`, tab);
    $$('[data-tab]').forEach(b => b.onclick = () => home(b.dataset.tab));
    $$('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say));
    $$('[data-open]').forEach(b => b.onclick = () => open(b.dataset.open));
    if (tab === 'videos') {
      $$('[data-pick]').forEach(b => b.onclick = () => { const id = b.dataset.pick; state.picked = state.picked.includes(id) ? state.picked.filter(p => p !== id) : [...state.picked, id]; picks(); });
      $('[data-go]').onclick = () => { if (!state.picked.length) say('Tap one of the samples first.'); else if (state.picked.length > 1) several([...state.picked]); else open(state.picked[0]); };
      $('[data-split]').onclick = () => state.picked.length ? open(state.picked[0], 'split') : home('audio');
    }
    if (tab === 'audio') $('[data-song]').onclick = () => open('song', 'song');
    picks(n);
  }
  function picks() {
    const n = state.tab === 'videos' ? state.picked.length : 0;
    $$('[data-pick]').forEach(b => { const k = state.picked.indexOf(b.dataset.pick); b.setAttribute('aria-pressed', k >= 0); $('u', b).textContent = k >= 0 ? k + 1 : ''; });
    if (state.tab === 'videos') { $('[data-go] span').textContent = n > 1 ? `Clean ${n} videos` : n ? 'Clean this video' : 'Clean a video'; $('[data-split]').disabled = n > 1; }
    const area = $('.stagearea');
    if (!n) { if (!$('.lens')) lens(area); return; }
    let fan = $('.fan', area);
    if (!fan) { area.innerHTML = '<div class="fan" aria-hidden="true"></div>'; fan = $('.fan', area); }
    fan.innerHTML = state.picked.map((id, i) => { const o = i - (n - 1) / 2; return `<i style="background-image:${pictures[id]};transform:translate(-50%,-50%) translate(${o * 62}px,${Math.abs(o) * 8}px) rotate(${o * 7}deg)"></i>`; }).join('');
  }

  /* A piece of glass that clears the noise from the sound behind it. An illustration, as on the app's Home. */
  function lens(area) {
    area.innerHTML = '<canvas aria-hidden="true"></canvas><div class="lens" aria-hidden="true"></div>';
    const canvas = $('canvas', area), glass = $('.lens', area);
    let at = .5, to = .5, held = false, free = !still.matches, seed = 7;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const dust = Array.from({ length: 900 }, () => ({ x: random(), y: random() + random() + random() - 1.5, s: .5 + random() * random() * 1.5, a: .25 + random() * .6, p: random() * 7 }));
    // Words with short pauses between them.
    const speech = t => { const open = Math.sin(t * 5.2 + 1.4) + .6 * Math.sin(t * 11.3 + 2.9) + .62; return open <= 0 ? 0 : Math.min(1, open * 1.25) * (.42 + .58 * Math.abs(Math.sin(t * 37 + 1.4) * .6 + Math.sin(t * 61 + 4.2) * .4)); };
    const move = e => { const box = area.getBoundingClientRect(); to = clamp((e.clientX - box.left) / box.width, .2, .8); };
    glass.onpointerdown = e => { held = true; free = false; glass.setPointerCapture(e.pointerId); };
    glass.onpointermove = e => { if (held) move(e); };
    glass.onpointerup = glass.onpointercancel = () => { held = false; };
    frames.home = time => {
      const t = time / 1000;
      if (free) to = .5 + Math.sin(t * .42) * .26;
      at += (to - at) * (still.matches ? 1 : free ? .05 : .25);
      const [x, w, h] = fit(canvas), middle = h / 2, half = Math.min(h * .4, 86), cx = at * w, n = Math.floor(w / 8), step = w / n;
      glass.style.transform = `translate(${(at - .5) * w}px,-50%)`;
      const gh = glass.clientHeight / 2;
      x.fillStyle = 'rgba(20,16,10,.82)'; pill(x, cx - 60, middle - gh, 120, gh * 2);
      for (let i = 0; i < n; i++) {
        const X = (i + .5) * step, inside = Math.abs(X - cx) < 54, level = speech(i / n * 1.55 + .07);
        x.globalAlpha = inside ? 1 : .22; x.fillStyle = '#FFCF33';
        const tall = Math.max(4.6, level * half * 2 * (inside ? 1.05 : .9)); pill(x, X - 2.3, middle - tall / 2, 4.6, tall);
      }
      x.fillStyle = '#D6C8AA';
      for (const d of dust) {
        const X = (d.x * w + (still.matches ? 0 : t * 5 * d.a)) % w, Y = middle + d.y * half * 1.3 + (still.matches ? 0 : Math.sin(t * 2 + d.p) * 2);
        const u = Math.abs(X - cx), v = Math.max(0, Math.abs(Y - middle) - (gh - 60));
        if (u * u + v * v < 3600) continue;
        x.globalAlpha = d.a * .8; x.beginPath(); x.arc(X, Y, d.s, 0, 7); x.fill();
      }
      x.globalAlpha = 1;
    };
  }

  /* From picking to the studio */
  async function open(id, job = 'clean') {
    wake(); player.close();
    state.screen = 'loading'; state.id = id;
    const back = job === 'song' ? 'audio' : 'videos';
    if (!state.picked.includes(id) && job !== 'song' && state.list === null) state.picked = [id];
    const mine = show(`${id === 'song' ? '' : `<div class="photo" style="background-image:${pictures[id]}"></div>`}<div class="bar"><button type="button" class="round" data-close data-first aria-label="Close">${icon('close')}</button></div><div class="space"></div>
      <div class="panel" data-status><div class="big num"></div><h4>Loading the sample</h4><p class="quiet">On your iPhone, TuneLayer works on the sound at this point.</p></div>`, 'loading');
    $('[data-close]').onclick = () => home(back);
    try {
      const parts = await load(id, share => { if (mine === visit) $('.big').textContent = share === null ? '' : percent(share); });
      if (mine !== visit) return;
      Object.assign(state, { job, before: false, voice: 1, rest: job === 'clean' ? .1 : 1, cut: 'off' });
      if (job !== 'song' && !state.recent.includes(id)) state.recent.unshift(id);
      player.open(id, parts);
      if (job === 'song') song(); else studio();
    } catch {
      if (mine !== visit) return;
      $('[data-status]').innerHTML = '<h4>The sample didn’t load</h4><p class="quiet">Check your connection and try again.</p><button type="button" class="btn main">Try again</button>';
      hint.textContent = 'The sample didn’t load. Check your connection and try again.';
      const again = $('[data-status] .btn'); again.onclick = () => open(id, job);
      if (phone.contains(document.activeElement)) again.focus({ preventScroll: true });
    }
  }

  /* Pieces both playing screens share */
  const level = (key, name, amber) => `<label class="level"><span>${name}</span><output class="num"></output><input type="range" min="0" max="100" step="1" data-level="${key}"${amber ? ' class="amber"' : ''}></label>`;
  const presets = '<div class="chips mixes">' + [['Everything', 1, 1], ['Voice only', 1, 0], ['No voice', 0, 1]].map(([t, v, r]) => `<button type="button" class="chip" data-mix="${v},${r}">${t}</button>`).join('') + '</div>';
  const seekBar = '<input class="seek" type="range" min="0" max="1000" step="1" aria-label="Place in the sound">';
  const playButton = `<button type="button" class="play" data-play data-first aria-label="Play">${icon('play')}</button>`;

  function wire() {
    $('[data-play]').onclick = () => player.toggle();
    $$('.seek').forEach(s => {
      s.oninput = () => player.seek(s.value / 1000 * player.length);
      s.onkeydown = e => { const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (by) { e.preventDefault(); player.seek(player.now() + by); } };
      // An iPhone only moves a slider that is dragged by its thumb, so the whole sound listens for itself.
      const box = s.parentNode, to = e => { const b = box.getBoundingClientRect(); player.seek((e.clientX - b.left) / b.width * player.length); };
      let held = false;
      box.onpointerdown = e => { held = true; box.setPointerCapture(e.pointerId); to(e); };
      box.onpointermove = e => { if (held) to(e); };
      box.onpointerup = box.onpointercancel = () => { held = false; };
    });
    $$('[data-level]').forEach(s => s.oninput = () => { state.before = false; state[s.dataset.level] = s.value / 100; player.levels(); controls(); });
    $$('[data-mix]').forEach(b => b.onclick = () => { const [v, r] = b.dataset.mix.split(',').map(Number); Object.assign(state, { voice: v, rest: r, before: false }); player.levels(); controls(); });
    $$('[data-before]').forEach(b => b.onclick = () => { state.before = b.dataset.before === '1'; player.levels(); controls(); });
    $$('[data-cut]').forEach(b => b.onclick = () => { state.cut = b.dataset.cut; player.replan(); controls(); });
    $$('[data-say]').forEach(b => b.onclick = () => say(b.dataset.say));
    controls();
  }
  /* The words the app uses for a mix, see StudioSound.swift. */
  function title() {
    if (state.before) return 'Before';
    const { voice, rest } = state;
    if (state.job !== 'clean') return voice === 1 && rest === 1 ? 'Everything' : voice === 1 && !rest ? 'Voice only' : !voice && rest === 1 ? 'No voice' : 'Your mix';
    if (voice !== 1) return 'Your mix';
    return !rest ? 'Voice only' : rest <= .18 ? 'A little noise left' : rest <= .5 ? 'Some noise left' : rest < .95 ? 'Most of the noise' : 'All the noise';
  }
  function controls() {
    $$('[data-level]').forEach(s => { const v = state[s.dataset.level]; s.value = Math.round(v * 100); s.style.setProperty('--at', v); $('output', s.parentNode).textContent = percent(v); });
    $$('[data-mix]').forEach(b => b.setAttribute('aria-pressed', !state.before && b.dataset.mix === `${state.voice},${state.rest}`));
    $$('[data-before]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.before === '1') === state.before));
    $$('[data-cut]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cut === state.cut));
    const heading = $('[data-title]'); if (heading) heading.textContent = title();
    const cut = $('[data-cutnote]');
    if (cut) { const saved = player.removed.reduce((sum, [a, b]) => sum + b - a, 0); cut.textContent = saved ? `${saved.toFixed(1)} s shorter` : 'Nothing cut yet'; }
  }
  function tick() {
    if (player.playing && context.currentTime >= player.plan[player.plan.length - 1].end) { player.stop(); player.at = 0; }
    const now = player.now(), button = $('[data-play]'), mode = player.playing ? 'pause' : 'play';
    if (button.dataset.mode !== mode) { button.dataset.mode = mode; button.innerHTML = icon(mode); button.setAttribute('aria-label', mode === 'play' ? 'Play' : 'Pause'); }
    const total = player.kept.reduce((sum, [a, b]) => sum + b - a, 0), text = `${clock(player.heard(now))} of ${clock(total)}`, time = $('[data-time]');
    if (time.textContent !== text) time.textContent = text;
    $$('.seek').forEach(s => { s.value = now / player.length * 1000; s.setAttribute('aria-valuetext', text); });
    return now / player.length;
  }

  /* Studio: a video, cleaned or split */
  function studio() {
    state.screen = 'studio';
    const clean = state.job === 'clean', compare = '<div class="switch"><button type="button" data-before="1">Before</button><button type="button" data-before="0">After</button></div>';
    show(`<div class="photo" style="background-image:${pictures[state.id]}"></div>
      <div class="bar"><button type="button" class="round" data-close aria-label="Close">${icon('close')}</button><button type="button" class="btn main" data-say="In the app this saves the video to Photos with its new sound.">Save</button></div><div class="space"></div>
      <div class="panel"><div class="top"><h4 data-title></h4><span class="num" data-time></span></div>
        <div class="sound">${playButton}<div class="wave"><canvas aria-hidden="true"></canvas>${seekBar}</div></div>
        ${clean ? compare + level('rest', 'Background noise') : presets + level('voice', 'Voice', true) + level('rest', 'Background')}
        <div><p style="font-size:15px;font-weight:600;margin-bottom:8px">Cut pauses</p><div class="chips">${['off', 'long', 'all'].map(c => `<button type="button" class="chip" data-cut="${c}" aria-label="Cut pauses: ${c}">${c[0].toUpperCase() + c.slice(1)}</button>`).join('')}<span class="quiet num" data-cutnote></span></div></div>
        ${clean ? level('voice', 'Your voice', true) : compare}</div>`, state.job);
    $('[data-close]').onclick = () => state.list ? batch() : home('videos');
    wire();
    const canvas = $('.wave canvas');
    frames.studio = () => { const { voice, rest } = heardLevels(), done = tick(); bars(canvas, state.id, { voice, rest, done, head: true, removed: player.removed }); };
  }

  /* Songs: the sound is the picture */
  function song() {
    state.screen = 'song';
    show(`<div class="bar"><button type="button" class="round" data-close aria-label="Back">${icon('back')}</button><button type="button" class="btn main" data-say="In the app you export one part or your mix as M4A, or WAV with Pro.">Export</button></div>
      <div class="lanesview">${[['voice', 'Voice', true], ['rest', 'Background', false]].map(([k, n, a]) => `<div class="lane" data-lane="${k}"><canvas aria-hidden="true"></canvas>${seekBar}</div>${level(k, n, a)}`).join('')}</div>
      <div class="panel"><div class="sound" style="justify-content:space-between"><div><h4>${NAMES.song[0]}</h4><p class="quiet num" data-time></p></div>${playButton}</div>${presets}</div>`, 'song');
    $('[data-close]').onclick = () => home('audio');
    wire();
    const lanes = $$('[data-lane]').map(l => [l.dataset.lane, $('canvas', l)]);
    frames.song = () => { const now = heardLevels(), done = tick(); lanes.forEach(([k, c]) => bars(c, 'song', { voice: k === 'voice' ? now.voice : 0, rest: k === 'rest' ? now.rest : 0, done, head: true, pitch: 9, quiet: k === 'voice' ? '#FFCF33' : undefined })); };
  }

  /* Several videos, one after another */
  function batch() {
    player.close(); state.screen = 'batch';
    const { ids, status } = state.list, ready = ids.filter(id => status[id] === 'Ready').length, over = !state.list.busy;
    const mine = show(`<div class="bar"><button type="button" class="round" data-close data-first aria-label="Close">${icon('close')}</button></div><div class="stagearea"><div class="fan" aria-hidden="true"><i style="transform:translate(-50%,-50%);background-image:${pictures[ids[0]]}"></i></div></div>
      <div class="panel"><div><h4 data-title>${over ? ready === ids.length ? `${ready} videos are ready` : `${ready} of ${ids.length} videos are ready` : 'Loading the samples'}</h4><p class="quiet">${over ? ready ? 'Tap one to hear it.' : 'Check your connection and try again.' : 'You can open them once all are here.'}</p></div>
      <ul class="list">${ids.map(id => `<li><button type="button" data-item="${id}"${over && status[id] === 'Ready' ? '' : ' disabled'}><i style="background-image:${pictures[id]}"></i><span>${NAMES[id][0]}<small class="num" data-state="${id}">${status[id]}</small></span>${over && status[id] === 'Ready' ? icon('next') : ''}</button></li>`).join('')}</ul>
      ${over ? `<button type="button" class="btn main" data-done>${ready < ids.length ? 'Try again' : 'Done'}</button>` : ''}</div>`, 'batch');
    const leave = () => { state.list = null; state.picked = []; home('videos'); };
    $('[data-close]').onclick = leave;
    if (over) $('[data-done]').onclick = () => ready < ids.length ? several(ids) : leave();
    $$('[data-item]').forEach(b => b.onclick = () => open(b.dataset.item));
    return mine;
  }
  async function several(ids) {
    wake();
    const list = state.list = { ids, status: Object.fromEntries(ids.map(id => [id, 'Waiting'])), busy: true };
    const mine = batch();
    for (const id of ids) {
      const write = text => { list.status[id] = text; if (mine === visit) $(`[data-state="${id}"]`).textContent = text; };
      write('Loading');
      try { await load(id, share => { if (share !== null) write(percent(share)); }); write('Ready'); if (!state.recent.includes(id)) state.recent.unshift(id); } catch { write('Didn’t load'); }
      if (mine !== visit) return;
    }
    list.busy = false;
    batch();
  }

  /* ---- one drawing loop, only while the phone is in view ---- */
  const frames = {};
  let seen = true;
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }).observe(phone);
  const loop = time => {
    if (seen || player.playing) {
      if (state.screen === 'home' && $('.lens')) frames.home(time);
      if (state.screen === 'studio') frames.studio();
      if (state.screen === 'song') frames.song();
    }
    requestAnimationFrame(loop);
  };
  // A hidden page draws nothing, so the end would go unnoticed.
  document.addEventListener('visibilitychange', () => { if (document.hidden && player.parts) player.stop(); });

  /* ---- the page around the phone ---- */
  const strip = document.querySelector('[data-bars="clean"]');
  if (strip) {
    const draw = () => bars(strip, 'sea', { restAt: at => at < .5 ? 1 : .1, pitch: 9 });
    draw(); addEventListener('resize', draw);
  }

  const jobs = {
    clean: () => open('sea'), song: () => open('song', 'song'), several: () => { state.picked = [...VIDEOS]; several([...VIDEOS]); },
    cut: async () => { await open('hills'); if (state.screen === 'studio' && state.id === 'hills') { state.cut = 'all'; controls(); } }
  };
  function start(name, glide = !still.matches) {
    state.list = null;
    jobs[name]();
    phone.scrollIntoView({ block: 'center', behavior: glide ? 'smooth' : 'instant' });
  }
  document.querySelectorAll('[data-demo]').forEach(b => b.onclick = () => {
    start(b.dataset.demo);
    const first = $('[data-first]'); if (first) first.focus({ preventScroll: true });
  });

  home();
  requestAnimationFrame(loop);
  // try.html#cut opens that sample. It stays silent until Play is pressed. The home page's own links are left alone.
  const linked = () => { const name = location.hash.slice(1); if (Object.hasOwn(jobs, name)) start(name, false); };
  linked(); addEventListener('hashchange', linked);
})();
