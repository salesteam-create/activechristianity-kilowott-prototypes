/* Practical features: Thought for the day, AI search by problem, voice-first reels,
   multiple formats + reading plan, sharing, and the AI assistant.
   AI and voice use the claude.ai artifact runtime when present (sample, tts, dictation, downloads)
   and fall back to local behaviour everywhere else, so the page always works. */
{
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = window.AC_CONTENT, V = window.AC_VERSES, BASE = window.AC_BASE;
  const byId = id => C.find(c => c.id === id);
  const verse = ref => V.find(v => v.ref === ref);
  const url = item => item.href || BASE + item.path;
  const src = item => (item.site ? item.site + ' · ' : '') + item.type;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const ICON_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------- runtime capabilities (null when not inside a claude.ai viewer) ---------- */
  const use = name => (window.claude && typeof window.claude.use === 'function') ? window.claude.use(name).catch(() => null) : Promise.resolve(null);
  const cap = { sample: null, tts: null, dictation: null, downloads: null };
  const ready = Promise.all(Object.keys(cap).map(async k => { cap[k] = await use(k); })).then(() => document.dispatchEvent(new Event('ac:caps')));

  const corpus = C.map(c => `${c.id} | ${c.site || 'ActiveChristianity'} | ${c.type} | ${c.theme} | ${c.title} | ${c.excerpt}`).join('\n');
  const verseList = V.map(v => `${v.ref} (${v.theme}): ${v.text}`).join('\n');

  /* ---------- voice: Claude voice when available, browser speech otherwise ---------- */
  // pick the most natural browser voice: neural/online voices first, then known good English voices
  let bestV;
  const bestVoice = () => {
    if (bestV !== undefined) return bestV;
    const vs = (window.speechSynthesis?.getVoices() || []).filter(v => /^en/i.test(v.lang));
    if (!vs.length) return null;
    const score = v => { const n = v.name; let s = 0;
      if (/natural|neural|online/i.test(n)) s += 50;
      if (/premium|enhanced|siri/i.test(n)) s += 40;
      if (/^Google (US|UK) English/i.test(n)) s += 30;
      if (/aria|jenny|ava|emma|sonia|libby|samantha|serena|karen|daniel/i.test(n)) s += 15;
      if (/en-(US|GB)/i.test(v.lang)) s += 5;
      if (/compact|espeak|fred|albert|zarvox|trinoids|whisper|bad news|bells|boing|bubbles|cellos|jester|organ|superstar/i.test(n)) s -= 60;
      return s; };
    bestV = vs.sort((a, b) => score(b) - score(a))[0];
    return bestV;
  };
  try { window.speechSynthesis?.addEventListener?.('voiceschanged', () => { bestV = undefined; }); } catch (e) {}
  const Voice = {
    active: false,
    async speak(lines, onLine, clips) {
      this.active = true;
      try {
        // recorded natural voice for fixed scripts when the Claude voice is not available
        if (!cap.tts && clips && clips.length === lines.length) {
          const a = this.audio || (this.audio = new Audio());
          for (let i = 0; i < clips.length; i++) {
            if (!this.active) throw { code: 'stopped' };
            await new Promise((res, rej) => {
              a.onended = res; a.onerror = () => rej({ code: 'unavailable' });
              a.src = clips[i]; onLine && onLine(i);
              a.play().catch(() => rej({ code: 'unavailable' }));
            });
          }
          return;
        }
        if (cap.tts) {
          const off = cap.tts.onLine?.(e => onLine && onLine(e.line));
          try { await cap.tts.speak(lines.map((text, i) => ({ text, id: String(i), voice: 'airy' }))); }
          finally { if (typeof off === 'function') off(); }
          return;
        }
        if ('speechSynthesis' in window) {
          speechSynthesis.cancel();
          for (let i = 0; i < lines.length; i++) {
            if (!this.active) throw { code: 'stopped' };
            await new Promise((res, rej) => {
              const u = new SpeechSynthesisUtterance(lines[i]);
              // some browsers never start speaking (no voices installed): give up after 2.5s
              const guard = setTimeout(() => { speechSynthesis.cancel(); rej({ code: 'unavailable' }); }, 2500);
              const bv = bestVoice(); if (bv) { u.voice = bv; u.lang = bv.lang; }
              u.rate = 0.95; u.onstart = () => { clearTimeout(guard); onLine && onLine(i); };
              u.onend = () => { clearTimeout(guard); res(); }; u.onerror = e => { clearTimeout(guard); rej({ code: e.error === 'interrupted' || e.error === 'canceled' ? 'stopped' : 'unavailable' }); };
              speechSynthesis.speak(u);
            });
          }
          return;
        }
        throw { code: 'unavailable' };
      } finally { this.active = false; }
    },
    stop() {
      this.active = false;
      try { if (this.audio) { this.audio.pause(); this.audio.onended = null; } } catch (e) {}
      try { cap.tts?.stop?.().catch(() => {}); } catch (e) {}
      try { window.speechSynthesis?.cancel(); } catch (e) {}
    },
    get available() { return !!cap.tts || 'speechSynthesis' in window; }
  };

  /* =====================================================================
     1. THOUGHT FOR THE DAY
     ===================================================================== */
  const T = window.AC_THOUGHTS;
  const day = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  let tIndex = day % T.length, current = T[tIndex];
  $('#th-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

  const renderThought = (t, note) => {
    const v = verse(t.verse);
    current = t;
    $('#th-theme').textContent = t.theme;
    $('#th-verse').textContent = `"${v.text}"`;
    $('#th-ref').textContent = v.ref;
    $('#th-reflection').textContent = t.reflection;
    const ul = $('#th-excerpts'); ul.textContent = '';
    t.excerpts.map(byId).filter(Boolean).forEach(c => {
      const li = el('li');
      li.append(el('q', '', c.excerpt.replace(/^"|"$/g, '')));
      const a = el('a', '', c.title); a.href = url(c);
      li.append(el('span', 'th-src', src(c) + ': '), a);
      ul.append(li);
    });
    if (note) $('#th-note').textContent = note;
  };
  renderThought(current);

  const listenBtn = $('#th-listen');
  listenBtn.addEventListener('click', async () => {
    if (listenBtn.classList.contains('on')) { Voice.stop(); return; }
    const v = verse(current.verse);
    listenBtn.classList.add('on'); listenBtn.lastChild.textContent = 'Stop';
    try { await Voice.speak([`Thought for the day. ${current.theme}.`, `${v.text} ${v.ref}.`, current.reflection]); }
    catch (e) { if (e?.code === 'not_granted' || e?.code === 'unavailable') listenBtn.hidden = true; }
    finally { listenBtn.classList.remove('on'); listenBtn.lastChild.textContent = 'Listen'; }
  });
  $('#th-share').addEventListener('click', () => {
    const v = verse(current.verse);
    openShare({ text: v.text, ref: v.ref, label: 'Thought for the day', link: BASE });
  });

  const newBtn = $('#th-new');
  newBtn.addEventListener('click', async () => {
    const box = $('#thought');
    newBtn.disabled = true; box.setAttribute('aria-busy', 'true'); $('#th-note').textContent = 'Choosing a new thought from our articles...';
    try {
      if (!cap.sample) throw { code: 'unavailable' };
      const res = await cap.sample.json(
        `You curate the "Thought for the day" for ActiveChristianity, a Christian website about living God's Word and getting victory over sin.
Pick ONE theme different from "${current.theme}". Choose one Bible verse reference from VERSES and three excerpt ids from CONTENT that fit that theme: two from ActiveChristianity and one from a sister site (Sanctification.org or Hidden Treasures).
Write a warm reflection of at most 28 words that connects the verse with the excerpts. Do not quote Scripture in the reflection and do not add teaching that is not in the excerpts.
Return JSON only: {"theme": string, "verse": exact reference from VERSES, "excerpts": [id, id, id], "reflection": string}

VERSES:
${verseList}

CONTENT (id | site | type | theme | title | excerpt):
${corpus}`, { modelTier: 'quick', cache: false });
      const ok = res && verse(res.verse) && Array.isArray(res.excerpts) && res.excerpts.filter(byId).length >= 1 && typeof res.reflection === 'string';
      if (!ok) throw { code: 'bad_output' };
      renderThought({ theme: String(res.theme).slice(0, 40), verse: res.verse, excerpts: res.excerpts.filter(byId).slice(0, 3), reflection: res.reflection.slice(0, 220) }, 'AI-curated just now from ActiveChristianity, Sanctification.org and Hidden Treasures');
    } catch (e) {
      if (e?.code === 'not_granted') newBtn.hidden = true;
      tIndex = (tIndex + 1) % T.length;
      renderThought(T[tIndex], 'Curated from ActiveChristianity and sister sites');
    } finally { newBtn.disabled = false; box.setAttribute('aria-busy', 'false'); }
  });
  document.addEventListener('ac:caps', () => { newBtn.hidden = false; if (cap.sample) newBtn.lastChild.textContent = 'New thought'; });

  /* =====================================================================
     2. AI SEARCH BY PROBLEM
     ===================================================================== */
  const SYN = {
    'Anxiety and worry': ['anx', 'worr', 'fear', 'stress', 'panic', 'future', 'sleep', 'afraid', 'nervous', 'peace'],
    'Temptation and sin': ['sin', 'tempt', 'fall', 'addict', 'porn', 'lust', 'habit', 'again', 'guilt', 'victory', 'overcome'],
    'Loneliness': ['lonel', 'alone', 'friend', 'isolat', 'nobody'],
    'Self-image': ['enough', 'worth', 'ugly', 'self', 'esteem', 'compar', 'failure', 'value'],
    'Discouragement': ['give up', 'giving up', 'discourag', 'tired', 'hopeless', 'quit', 'failure'],
    'Disciple life': ['temper', 'angry', 'anger', 'patien', 'follow', 'obey', 'disciple'],
    'Being a parent': ['kid', 'child', 'parent', 'son', 'daughter', 'family'],
    'Questions of faith': ['why', 'suffer', 'pain', 'allow', 'doubt', 'evil'],
    'Relationship with Jesus': ['jesus', 'close', 'distant', 'pray', 'relationship'],
    'For young people': ['young', 'school', 'teen', 'student', 'youth']
  };
  const THEME_VERSE = { 'Anxiety and worry': 'Philippians 4:6', 'Temptation and sin': '1 Corinthians 10:13', 'Loneliness': 'Hebrews 13:5', 'Self-image': 'Psalm 139:14', 'Discouragement': 'Psalm 46:1', 'Disciple life': 'Luke 9:23', 'Being a parent': 'James 4:7', 'Questions of faith': 'Psalm 46:1', 'Relationship with Jesus': 'Matthew 11:28', 'For young people': 'Luke 9:23' };
  const localMatch = q => {
    const t = q.toLowerCase();
    const themeScore = {};
    Object.entries(SYN).forEach(([th, keys]) => { themeScore[th] = keys.filter(k => t.includes(k)).length; });
    const words = t.split(/\W+/).filter(w => w.length > 3);
    const scored = C.filter(c => c.type !== 'Theme').map(c => {
      const hay = (c.title + ' ' + c.excerpt + ' ' + c.theme).toLowerCase();
      return { c, s: (themeScore[c.theme] || 0) * 3 + words.filter(w => hay.includes(w)).length };
    }).sort((a, b) => b.s - a.s).filter(x => x.s > 0).slice(0, 4);
    const top = Object.entries(themeScore).sort((a, b) => b[1] - a[1])[0];
    return {
      intro: scored.length ? 'Here are some places to start.' : 'We could not find a close match. Try describing it another way, or ask the assistant.',
      verse: top && top[1] ? THEME_VERSE[top[0]] : 'Matthew 11:28',
      picks: scored.map(x => ({ id: x.c.id, why: '' }))
    };
  };

  /* =====================================================================
     3. VOICE-FIRST REELS
     ===================================================================== */
  const reelDlg = $('#reel'), rv = $('#reel-video'), cap1 = $('#reel-caption'), bars = $('#reel-bars'), endCard = $('#reel-end'), sndBtn = $('#reel-sound');
  let reel = null, timer = null, voiceOn = true, reelRun = 0;
  const wordsMs = s => Math.max(2600, s.split(/\s+/).length * 380);
  const showLine = i => {
    reel.i = i;
    cap1.classList.remove('in'); void cap1.offsetWidth;
    cap1.textContent = reel.lines[i]; cap1.classList.add('in');
    $$('.rb', bars).forEach((b, j) => {
      b.classList.toggle('done', j < i);
      b.classList.toggle('now', j === i);
      if (j === i) b.style.setProperty('--d', wordsMs(reel.lines[i]) + 'ms');
    });
  };
  const finish = () => {
    clearTimeout(timer);
    $$('.rb', bars).forEach(b => { b.classList.add('done'); b.classList.remove('now'); });
    cap1.textContent = ''; endCard.hidden = false;
    endCard.querySelector('a')?.focus();
  };
  const runTimed = from => {
    clearTimeout(timer);
    const step = i => { if (i >= reel.lines.length) return finish(); showLine(i); timer = setTimeout(() => step(i + 1), wordsMs(reel.lines[i])); };
    step(from);
  };
  const runVoice = async from => {
    const run = ++reelRun;
    showLine(from);
    try {
      const slug = reel.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const clips = reel.lines.map((_, i) => `assets/voice/${slug}-${i}.mp3`).slice(from);
      await Voice.speak(reel.lines.slice(from), i => { if (run === reelRun) showLine(from + i); }, clips);
      if (run === reelRun && reelDlg.open) finish();
    } catch (e) {
      if (run !== reelRun || !reelDlg.open) return;
      if (e?.code === 'not_granted' || e?.code === 'unavailable') { voiceOn = false; setSnd(); }
      if (e?.code !== 'stopped') runTimed(reel.i);
    }
  };
  const setSnd = () => { sndBtn.setAttribute('aria-pressed', String(voiceOn)); sndBtn.setAttribute('aria-label', voiceOn ? 'Turn voice off' : 'Turn voice on'); };
  const play = from => { endCard.hidden = true; if (voiceOn && Voice.available) runVoice(from); else runTimed(from); };
  const openReel = name => {
    const r = window.AC_REELS[name]; if (!r) return;
    reel = { name, lines: r.lines, i: 0 };
    $('#reel-title').textContent = name;
    bars.textContent = '';
    r.lines.forEach(() => { const b = el('span', 'rb'); b.append(el('i')); bars.append(b); });
    rv.src = `assets/video/${r.video}.mp4`;
    rv.poster = `assets/img/${r.video === 'light' ? 'light' : 'clouds'}-poster.jpg`;
    reelDlg.showModal();
    if (!reduce) rv.play().catch(() => {});
    voiceOn = Voice.available; setSnd();
    play(0);
  };
  const closeReel = () => { reelRun++; clearTimeout(timer); Voice.stop(); rv.pause(); if (reelDlg.open) reelDlg.close(); };
  $$('[data-reel]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openReel(a.dataset.reel); }));
  $('#reel-close').addEventListener('click', closeReel);
  reelDlg.addEventListener('cancel', e => { e.preventDefault(); closeReel(); });
  reelDlg.addEventListener('close', () => { reelRun++; clearTimeout(timer); Voice.stop(); rv.pause(); });
  $('#reel-replay').addEventListener('click', () => play(0));
  $('#reel-next').addEventListener('click', () => { if (!reel || !endCard.hidden) return; reelRun++; Voice.stop(); voiceOn = false; setSnd(); reel.i + 1 >= reel.lines.length ? finish() : runTimed(reel.i + 1); });
  $('#reel-prev').addEventListener('click', () => { if (!reel) return; reelRun++; Voice.stop(); voiceOn = false; setSnd(); runTimed(Math.max(0, reel.i - 1)); });
  sndBtn.addEventListener('click', () => {
    if (!reel) return;
    voiceOn = !voiceOn; setSnd(); reelRun++; Voice.stop(); clearTimeout(timer);
    if (!endCard.hidden) return;
    voiceOn ? runVoice(reel.i) : runTimed(reel.i);
  });
  $$('.reel-opt').forEach(a => a.addEventListener('click', () => closeReel()));

  /* =====================================================================
     4. ONE MESSAGE, FOUR WAYS + READING PLAN
     ===================================================================== */
  const PLAN = [
    { verse: 'Philippians 4:6', read: 'be-anxious' },
    { verse: '1 Peter 5:7', read: 'cast-care' },
    { verse: 'Matthew 6:34', read: 'in-gods-hands' },
    { verse: 'Isaiah 41:10', read: 'bomb-threat' },
    { verse: 'Psalm 46:1', read: 'verses-anxiety' }
  ];
  const KEY = 'ac-plan-peace';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  let plan = load() || { started: false, done: [] };
  const daysEl = $('#plan-days');
  const renderPlan = () => {
    daysEl.textContent = '';
    const nextDay = PLAN.findIndex((_, i) => !plan.done.includes(i));
    PLAN.forEach((d, i) => {
      const v = verse(d.verse), c = byId(d.read), done = plan.done.includes(i);
      const li = el('li', (done ? 'done' : '') + (i === nextDay ? ' next' : ''));
      const chk = el('button', 'day-check'); chk.type = 'button';
      chk.setAttribute('aria-pressed', String(done)); chk.setAttribute('aria-label', `Mark day ${i + 1} as ${done ? 'not done' : 'done'}`);
      chk.addEventListener('click', () => {
        plan.started = true;
        plan.done = done ? plan.done.filter(x => x !== i) : [...plan.done, i];
        save(plan); renderPlan();
        daysEl.children[i]?.querySelector('.day-check')?.focus();
      });
      const body = el('div', 'day-body');
      body.append(el('span', 'day-n', `Day ${i + 1}`), el('p', 'day-verse', `"${v.text}" ${v.ref}`));
      const a = el('a', 'day-read'); a.href = url(c); a.innerHTML = ICON_ARROW; a.prepend(document.createTextNode(c.type + ': ' + c.title + ' '));
      body.append(a);
      li.append(chk, body); daysEl.append(li);
    });
    const pct = Math.round(plan.done.length / PLAN.length * 100);
    $('#plan-pct').textContent = pct + '%';
    $('#plan-ring').style.strokeDashoffset = String(119.4 * (1 - pct / 100));
    const next = PLAN.findIndex((_, i) => !plan.done.includes(i));
    $('#plan-status').textContent = !plan.started ? '5 days, about 5 minutes a day'
      : pct === 100 ? 'Plan complete. Well done!' : `Following · ${plan.done.length} of 5 days done · next: day ${next + 1}`;
    $('#plan-follow').textContent = plan.started ? 'Following' : 'Start this plan';
    $('#plan-follow').classList.toggle('following', plan.started);
  };
  renderPlan();
  $('#plan-follow').addEventListener('click', () => {
    plan.started = !plan.started; if (!plan.started) plan.done = [];
    save(plan); renderPlan();
  });
  $('#plan-invite').addEventListener('click', () => openShare({
    text: 'Join me in a 5-day reading plan: Peace instead of worry.', ref: 'ActiveChristianity reading plan',
    label: 'Read it with a friend', link: BASE + 'theme/anxiety-and-worry'
  }));

  /* =====================================================================
     5. SHARE SHEET (verse image card + links)
     ===================================================================== */
  const shareDlg = $('#share'), cv = $('#share-canvas'), smsg = $('#share-msg');
  let shareData = null;
  const wrap = (ctx, text, maxW) => {
    const words = text.split(' '), lines = []; let line = '';
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); return lines;
  };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); };
  const drawCard = async d => {
    try { await document.fonts.load('500 30px "Google Sans Flex"'); } catch (e) {}
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f4ede2'); g.addColorStop(1, '#fbf8f3');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W * .85, 0, 0, W * .85, 0, W * .9);
    glow.addColorStop(0, 'rgba(251,231,194,.9)'); glow.addColorStop(1, 'rgba(251,231,194,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    // the ActiveChristianity cross, from the logo grid (26 x 39 units)
    ctx.save(); ctx.translate(W / 2 - 26 * 1.6, 120); ctx.scale(3.2, 3.2); ctx.fillStyle = '#ffae0c';
    rr(ctx, 9, 0, 8, 8, 3); rr(ctx, 18, 9, 8, 8, 3); rr(ctx, 9, 31, 8, 8, 3); rr(ctx, 0, 9, 17, 8, 3); rr(ctx, 9, 9, 8, 21, 3);
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#a8670a'; ctx.font = '600 26px "Google Sans Flex", sans-serif';
    ctx.fillText((d.label || 'Verse').toUpperCase().split('').join(String.fromCharCode(8202)), W / 2, 330);
    ctx.fillStyle = '#24201b';
    let size = 72; ctx.font = `400 ${size}px "Google Sans Flex", system-ui, sans-serif`;
    let lines = wrap(ctx, d.text, W - 200);
    while (lines.length > 8 && size > 46) { size -= 6; ctx.font = `400 ${size}px "Google Sans Flex", system-ui, sans-serif`; lines = wrap(ctx, d.text, W - 200); }
    const lh = size * 1.25, top = H / 2 - (lines.length * lh) / 2 + size * .5;
    lines.forEach((l, i) => ctx.fillText(l, W / 2, top + i * lh));
    ctx.font = '500 32px "Google Sans Flex", sans-serif'; ctx.fillStyle = '#5f574d';
    ctx.fillText(d.ref, W / 2, top + lines.length * lh + 36);
    ctx.font = '500 26px "Google Sans Flex", sans-serif'; ctx.fillStyle = '#8a8177';
    ctx.fillText('activechristianity.org', W / 2, H - 90);
  };
  window.acShare = d => openShare(d);
  function openShare(d) {
    shareData = d; smsg.textContent = '';
    const text = `"${d.text}" ${d.ref}`;
    $('#share-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + d.link);
    $('#share-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(d.link);
    $('#share-x').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(d.link);
    $('#share-save').hidden = !cap.downloads;
    shareDlg.showModal();
    drawCard(d);
  }
  $('#share-close').addEventListener('click', () => shareDlg.close());
  shareDlg.addEventListener('click', e => { if (e.target === shareDlg) shareDlg.close(); });
  $('#share-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(shareData.link); smsg.textContent = 'Link copied.'; }
    catch (e) { smsg.textContent = 'Copy this link: ' + shareData.link; }
  });
  $('#share-save').addEventListener('click', () => {
    cv.toBlob(async blob => {
      try { await cap.downloads.save({ filename: 'activechristianity-verse.png', data: blob }); smsg.textContent = 'Image saved.'; }
      catch (e) { smsg.textContent = e?.code === 'cancelled' || e?.code === 'declined' ? 'Not saved.' : 'Saving is not available here.'; }
    }, 'image/png');
  });

  /* shared helpers for hub.js */
  window.ACX = { $, $$, el, reduce, C, V, BASE, byId, verse, url, src, cap, ready, use, Voice, localMatch, openShare, openReel, corpus, verseList };
}
