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
  const Voice = {
    active: false,
    async speak(lines, onLine) {
      this.active = true;
      try {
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
  const needForm = $('#need-form'), needInput = $('#need-input'), results = $('#need-results');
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

  const renderResults = (data, q, ai) => {
    results.textContent = '';
    results.append(el('p', 'nr-intro', data.intro));
    const v = verse(data.verse);
    if (v) {
      const vb = el('div', 'nr-verse');
      vb.append(el('p', '', `"${v.text}"`), el('span', '', v.ref));
      results.append(vb);
    }
    const ul = el('ul', 'nr-list');
    data.picks.map(p => ({ ...p, c: byId(p.id) })).filter(p => p.c).forEach(({ c, why }) => {
      const li = el('li');
      const a = el('a'); a.href = url(c);
      const img = el('img'); img.src = `assets/img/${c.img}.webp`; img.alt = ''; img.loading = 'lazy';
      const body = el('div');
      body.append(el('span', 'nr-type', src(c)), el('strong', '', c.title), el('p', '', why || c.excerpt));
      a.append(img, body); li.append(a); ul.append(li);
    });
    results.append(ul);
    const foot = el('div', 'nr-foot');
    const follow = el('button', 'pill-btn', 'Ask a follow-up question'); follow.type = 'button';
    follow.addEventListener('click', () => openAssistant(q));
    foot.append(follow, el('span', 'nr-note', ai ? 'Suggested by AI from ActiveChristianity content' : 'Suggested by keyword matching'));
    results.append(foot);
  };

  needForm.addEventListener('submit', async e => {
    e.preventDefault();
    const q = needInput.value.trim();
    if (q.length < 3) { needInput.focus(); return; }
    results.setAttribute('aria-busy', 'true');
    results.textContent = '';
    const load = el('div', 'nr-loading'); load.append(el('span'), el('span'), el('span'), el('p', '', 'Finding the best reads for you...'));
    results.append(load);
    if (innerWidth < 900) results.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    try {
      if (!cap.sample) throw { code: 'unavailable' };
      const res = await cap.sample.json(
        `A visitor to ActiveChristianity describes what they are struggling with: "${q.replace(/"/g, "'").slice(0, 600)}"
Choose up to 4 items from CONTENT that would help them most (prefer a mix of article, testimony and podcast), and one verse reference from VERSES.
For each item write "why": one short, kind sentence (max 18 words) saying why it fits their situation. Write "intro": one compassionate sentence (max 22 words) addressed to them. Do not give medical or legal advice. If they mention harming themselves, make the intro urge them to contact a trusted person or local emergency services right now.
Return JSON only: {"intro": string, "verse": reference, "picks": [{"id": id, "why": string}]}

VERSES:
${verseList}

CONTENT (id | site | type | theme | title | excerpt):
${corpus}`, { modelTier: 'quick' });
      const picks = Array.isArray(res?.picks) ? res.picks.filter(p => byId(p?.id)).slice(0, 4).map(p => ({ id: p.id, why: String(p.why || '').slice(0, 160) })) : [];
      if (!picks.length) throw { code: 'bad_output' };
      renderResults({ intro: String(res.intro || 'Here are some places to start.').slice(0, 220), verse: verse(res.verse) ? res.verse : localMatch(q).verse, picks }, q, true);
    } catch (err) {
      renderResults(localMatch(q), q, false);
    } finally { results.setAttribute('aria-busy', 'false'); }
  });
  $$('.finder .chip').forEach(ch => ch.addEventListener('click', () => { needInput.value = ch.dataset.q; needForm.requestSubmit(); }));
  needInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); needForm.requestSubmit(); } });

  // dictation: speak your problem instead of typing
  const mic = $('#need-mic');
  document.addEventListener('ac:caps', () => {
    const d = cap.dictation; if (!d) return;
    mic.hidden = false;
    let base = '';
    d.onPartial?.(({ text }) => { needInput.value = (base + ' ' + text).trim(); });
    d.onFinal?.(({ text }) => { base = (base + ' ' + text).trim(); needInput.value = base; });
    d.onState?.(({ state }) => { const on = state === 'listening' || state === 'starting'; mic.classList.toggle('on', on); mic.setAttribute('aria-pressed', String(on)); });
    mic.addEventListener('click', () => {
      if (mic.classList.contains('on')) { d.stop().catch(() => {}); return; }
      base = needInput.value.trim();
      d.start().catch(e => { if (e?.code === 'not_granted') mic.hidden = true; });
    });
  });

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
      await Voice.speak(reel.lines.slice(from), i => { if (run === reelRun) showLine(from + i); });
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
  const ftabs = $$('.fmt-tabs [role=tab]');
  const selectF = t => {
    ftabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
    if (t.id !== 'ft-watch') { $('#fmt-video').pause(); clearInterval(capTimer); }
  };
  ftabs.forEach((t, i) => {
    t.addEventListener('click', () => selectF(t));
    t.addEventListener('keydown', e => {
      const n = { ArrowRight: (i + 1) % ftabs.length, ArrowLeft: (i - 1 + ftabs.length) % ftabs.length, Home: 0, End: ftabs.length - 1 }[e.key];
      if (n != null) { e.preventDefault(); ftabs[n].focus(); selectF(ftabs[n]); }
    });
  });
  const points = $$('#fmt-points li').map(li => li.textContent);
  const playBtn = $('#fmt-play'), listenNote = $('#fmt-listen-note'), listenWrap = $('.fmt-listen');
  playBtn.addEventListener('click', async () => {
    if (listenWrap.classList.contains('speaking')) { Voice.stop(); return; }
    listenWrap.classList.add('speaking'); playBtn.setAttribute('aria-label', 'Stop the audio summary');
    try {
      await Voice.speak(['Be anxious for nothing. A commandment and a solution.', ...points], i => {
        listenNote.textContent = i === 0 ? 'Be anxious for nothing: A commandment and a solution' : points[i - 1];
        $$('#fmt-points li').forEach((li, j) => li.classList.toggle('reading', j === i - 1));
      });
      listenNote.textContent = 'Finished. Continue with the 5-day plan, or read the full article.';
    } catch (e) {
      if (e?.code === 'unavailable' || e?.code === 'not_granted') listenNote.textContent = 'Audio is not available in this view. In the live site this plays the narrated recording.';
      else listenNote.textContent = 'Stopped.';
    } finally {
      listenWrap.classList.remove('speaking'); playBtn.setAttribute('aria-label', 'Play the audio summary');
      $$('#fmt-points li').forEach(li => li.classList.remove('reading'));
    }
  });
  let capTimer = null;
  const fv = $('#fmt-video'), fcap = $('#fmt-caption'), wBtn = $('#fmt-watch-btn');
  wBtn.addEventListener('click', () => {
    if (!fv.paused) { fv.pause(); clearInterval(capTimer); wBtn.textContent = 'Play short video'; return; }
    fv.play().catch(() => {}); wBtn.textContent = 'Pause';
    let k = 0; fcap.textContent = points[0];
    clearInterval(capTimer);
    capTimer = setInterval(() => { k = (k + 1) % points.length; fcap.classList.remove('in'); void fcap.offsetWidth; fcap.textContent = points[k]; fcap.classList.add('in'); }, 4200);
  });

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
    PLAN.forEach((d, i) => {
      const v = verse(d.verse), c = byId(d.read), done = plan.done.includes(i);
      const li = el('li', done ? 'done' : '');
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
    try { await document.fonts.load('italic 400 64px Newsreader'); await document.fonts.load('500 30px Inter'); } catch (e) {}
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
    ctx.fillStyle = '#a8670a'; ctx.font = '600 26px Inter, sans-serif';
    ctx.fillText((d.label || 'Verse').toUpperCase().split('').join(String.fromCharCode(8202)), W / 2, 330);
    ctx.fillStyle = '#24201b';
    let size = 72; ctx.font = `italic 400 ${size}px Newsreader, Georgia, serif`;
    let lines = wrap(ctx, d.text, W - 200);
    while (lines.length > 8 && size > 46) { size -= 6; ctx.font = `italic 400 ${size}px Newsreader, Georgia, serif`; lines = wrap(ctx, d.text, W - 200); }
    const lh = size * 1.25, top = H / 2 - (lines.length * lh) / 2 + size * .5;
    lines.forEach((l, i) => ctx.fillText(l, W / 2, top + i * lh));
    ctx.font = '500 32px Inter, sans-serif'; ctx.fillStyle = '#5f574d';
    ctx.fillText(d.ref, W / 2, top + lines.length * lh + 36);
    ctx.font = '500 26px Inter, sans-serif'; ctx.fillStyle = '#8a8177';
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

  /* =====================================================================
     6. AI ASSISTANT
     ===================================================================== */
  const asDlg = $('#assistant'), log = $('#as-log'), asForm = $('#as-form'), asInput = $('#as-input');
  const history = [];
  const PREAMBLE = `You are the assistant on ActiveChristianity.org, a Christian website whose message is that through faith, the Holy Spirit and obedience to God's Word, a Christian can get victory over sin and live a life of growth, peace and joy.
Rules:
- Answer from the CONTENT below (ActiveChristianity and its sister sites Sanctification.org and Hidden Treasures) and well-known Bible passages. Keep to ActiveChristianity's message; do not take sides in denominational debates.
- Be warm, clear and practical. Under 140 words. Short paragraphs, no headings, no markdown.
- After a sentence that draws on an item, cite it as [id] using ids from CONTENT. Never invent ids, titles or quotes.
- If the question is outside Christian life and faith (medical, legal, financial, political), say kindly that you can't help with that here.
- If someone mentions self-harm, abuse or crisis, first urge them to contact a trusted person or local emergency services right now.

CONTENT (id | site | type | theme | title | excerpt):
${corpus}`;

  function openAssistant(q) {
    if (!asDlg.open) asDlg.showModal();
    if (q) { asInput.value = q; asForm.requestSubmit(); } else asInput.focus();
  }
  const renderAnswer = (box, text, final) => {
    box.textContent = '';
    const used = [];
    text.split(/\n{2,}/).forEach(par => {
      const p = el('p');
      let last = 0;
      par.replace(/\[([a-z0-9-]+)\]/gi, (m, id, idx) => {
        p.append(document.createTextNode(par.slice(last, idx)));
        last = idx + m.length;
        const c = byId(id);
        if (c) {
          if (!used.includes(c)) used.push(c);
          const a = el('a', 'cite', String(used.indexOf(c) + 1)); a.href = url(c); a.title = c.title;
          p.append(a);
        }
        return m;
      });
      p.append(document.createTextNode(par.slice(last).replace(/\[[a-z0-9-]*$/i, '')));
      box.append(p);
    });
    if (final && used.length) {
      const srcList = el('ol', 'as-sources');
      used.forEach(c => { const li = el('li'); const a = el('a', '', c.title); a.href = url(c); li.append(el('span', '', src(c) + ' · '), a); srcList.append(li); });
      box.append(srcList);
    }
  };
  const addMsg = (who, text) => { const m = el('div', 'as-msg ' + who); if (text) m.append(el('p', '', text)); log.append(m); log.scrollTop = log.scrollHeight; return m; };

  asForm.addEventListener('submit', async e => {
    e.preventDefault();
    const q = asInput.value.trim(); if (!q) return;
    asInput.value = '';
    $('#as-suggest')?.remove();
    addMsg('me', q);
    const box = addMsg('bot'); box.classList.add('thinking'); box.append(el('p', '', 'Thinking...'));
    asForm.querySelector('button').disabled = true;
    try {
      if (!cap.sample) throw { code: 'unavailable' };
      history.push({ role: 'user', content: q });
      const turns = history.slice(-6);
      const input = turns.map((t, i) => i === 0 && t.role === 'user' ? { role: 'user', content: PREAMBLE + '\n\nQuestion: ' + t.content } : t);
      if (input[0].role !== 'user') input.shift();
      const { text } = await cap.sample(input, {
        modelTier: 'quick', cache: false,
        onText: ({ text }) => { box.classList.remove('thinking'); renderAnswer(box, text, false); log.scrollTop = log.scrollHeight; }
      });
      box.classList.remove('thinking');
      renderAnswer(box, text, true);
      history.push({ role: 'assistant', content: text });
    } catch (err) {
      history.pop();
      box.classList.remove('thinking'); box.textContent = '';
      const m = localMatch(q);
      box.append(el('p', '', err?.code === 'not_granted'
        ? 'The assistant needs your permission to use Claude. Meanwhile, these articles may help:'
        : 'The live assistant is not available in this view. In the full site it answers from all our articles. These may help:'));
      const ol = el('ol', 'as-sources');
      (m.picks.length ? m.picks : [{ id: 'master-helping' }, { id: 'victory-meaning' }]).slice(0, 3).forEach(p => {
        const c = byId(p.id); const li = el('li'); const a = el('a', '', c.title); a.href = url(c); li.append(el('span', '', src(c) + ' · '), a); ol.append(li);
      });
      box.append(ol);
    } finally {
      asForm.querySelector('button').disabled = false; asInput.focus(); log.scrollTop = log.scrollHeight;
    }
  });
  $$('#as-suggest button').forEach(b => b.addEventListener('click', () => { asInput.value = b.textContent; asForm.requestSubmit(); }));
  $$('.ask-open, .ask-fab').forEach(b => b.addEventListener('click', () => openAssistant()));
  $('#as-close').addEventListener('click', () => asDlg.close());
  asDlg.addEventListener('click', e => { if (e.target === asDlg) asDlg.close(); });

  // search dialog: offer to ask the assistant
  const sInput = $('#search-input'), sList = $('#search-results');
  sInput.addEventListener('input', () => {
    const q = sInput.value.trim(); if (q.length < 3) return;
    const li = el('li'); const b = el('button', 'search-ask'); b.type = 'button';
    b.append(el('span', '', `Ask: "${q}"`), el('em', '', 'AI assistant'));
    b.addEventListener('click', () => { $('#search').close(); openAssistant(q); });
    li.append(b); sList.prepend(li);
  });

  // hide the floating button while the hero is in view on small screens
  const fab = $('.ask-fab');
  new IntersectionObserver(([en]) => fab.classList.toggle('show', !en.isIntersecting), { threshold: 0.35 }).observe($('.hero'));
}
