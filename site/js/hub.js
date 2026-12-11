/* Discussion hub: Find help (need sheets), the Bible guide (agentic AI), Community questions,
   prayers and prayer wall, Bible quiz and the mobile tab bar.
   Shared community data uses the artifact `db` capability: one document per person at people/<their id>
   holding their questions (q), replies (r), prayer requests (p), the requests they prayed for (prayed)
   and posts they reported (flags). Everyone reads all documents; each person writes only their own;
   the owner can moderate. Counts are derived by reading, never by incrementing shared counters. */
{
  const X = window.ACX;
  const { $, $$, el, reduce, byId, verse, url, src, cap, Voice, localMatch, openShare, openReel, corpus, verseList, BASE } = X;
  const NEEDS = window.AC_NEEDS, PRAYERS = window.AC_PRAYERS, QUIZ = window.AC_QUIZ;
  const needById = id => NEEDS.find(n => n.id === id);
  const prayerById = id => PRAYERS.find(p => p.id === id);
  const svg = d => { const t = document.createElement('template'); t.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; return t.content.firstChild; };
  const ICON = {
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    wave: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>',
    chat: '<path d="M5 5h14v10H9l-4 4z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    flame: '<path d="M12 3c.6 2.6 4.5 4.6 4.5 9.2a4.5 4.5 0 0 1-9 0c0-2.2 1.2-3.6 2.3-4.6.1 1.7.9 2.8 2 3.2-.6-2.6-.4-5.3.2-7.8z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    book: '<path d="M3.5 5.5h6a2.5 2.5 0 0 1 2.5 2.5v11a2 2 0 0 0-2-2H3.5zM20.5 5.5h-6A2.5 2.5 0 0 0 12 8v11a2 2 0 0 1 2-2h6.5z"/>'
  };
  const btn = (cls, label, icon) => { const b = el('button', cls); b.type = 'button'; if (icon) b.append(svg(ICON[icon])); b.append(document.createTextNode(label)); return b; };
  const ago = ts => {
    const s = Math.max(1, (Date.now() - ts) / 1000);
    if (s < 60) return 'just now';
    const m = s / 60; if (m < 60) return Math.round(m) + ' min ago';
    const h = m / 60; if (h < 24) return Math.round(h) + ' h ago';
    const d = h / 24; if (d < 30) return Math.round(d) + (Math.round(d) === 1 ? ' day ago' : ' days ago');
    return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)).replace(/-/g, '').slice(0, 10);
  const bg = ref => 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(ref) + '&version=NKJV';
  const goTo = id => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  /* ---------- crisis support (shown before anything else when someone may be in danger) ---------- */
  const CRISIS = /suicid|kill myself|killing myself|end (my|it all)|want to die|wanna die|don'?t want to (live|be alive)|self[- ]?harm|cut(ting)? myself|hurt(ing)? myself|overdose|no reason to live|better off dead|being abused|abuses me|hits me|beats me|rape|in danger/i;
  const crisisCard = () => {
    const box = el('div', 'crisis');
    box.setAttribute('role', 'note');
    box.append(el('strong', '', 'You matter, and you do not have to face this alone.'));
    const p = el('p', '', 'If you are in danger or thinking about ending your life, please reach out now. Call your local emergency number, or talk to someone at a free, confidential helpline:');
    const ul = el('ul');
    [['United States', 'call or text 988'], ['UK and Ireland', 'Samaritans, 116 123'], ['India', 'Tele-MANAS, 14416']].forEach(([w, n]) => { const li = el('li'); li.append(el('span', '', w + ': '), el('b', '', n)); ul.append(li); });
    const li = el('li'); const a = el('a', '', 'findahelpline.com'); a.href = 'https://findahelpline.com'; a.target = '_blank'; a.rel = 'noopener';
    li.append(el('span', '', 'Other countries: '), a); ul.append(li);
    box.append(p, ul, el('p', 'crisis-v', '"The Lord is near to those who have a broken heart." Psalm 34:18'));
    box.append(el('p', '', 'Please also tell someone you trust today: a friend, family member or pastor.'));
    return box;
  };

  /* ---------- bottom sheet ---------- */
  const sheet = $('#sheet'), sheetBody = $('#sheet-body');
  const openSheet = (build, label) => {
    Voice.stop();
    sheetBody.textContent = '';
    build(sheetBody);
    sheet.setAttribute('aria-label', label || 'Details');
    if (!sheet.open) sheet.showModal();
    sheetBody.scrollTop = 0; sheet.querySelector('.sheet-in').scrollTop = 0;
  };
  const closeSheet = () => { Voice.stop(); if (sheet.open) sheet.close(); };
  X.openSheet = openSheet; X.closeSheet = closeSheet;
  $('#sheet-close').addEventListener('click', closeSheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  sheet.addEventListener('close', () => Voice.stop());

  const verseBlock = (ref, label) => {
    const v = verse(ref); if (!v) return el('div');
    const b = el('figure', 'vblock');
    b.append(el('blockquote', '', `"${v.text}"`));
    const cap = el('figcaption'); cap.append(el('span', '', v.ref + ' (NKJV)'));
    const sh = el('button', 'icon-text'); sh.type = 'button'; sh.append(svg(ICON.share), document.createTextNode('Share'));
    sh.addEventListener('click', () => openShare({ text: v.text, ref: v.ref, label: label || 'A verse for you', link: BASE }));
    cap.append(sh); b.append(cap);
    return b;
  };
  const readList = ids => {
    const ul = el('ul', 'reads');
    ids.map(byId).filter(Boolean).forEach(c => {
      const li = el('li'); const a = el('a'); a.href = url(c);
      const img = el('img'); img.src = `assets/img/${c.img}.webp`; img.alt = ''; img.loading = 'lazy';
      const body = el('span'); body.append(el('em', '', src(c)), el('strong', '', c.title));
      a.append(img, body); li.append(a); ul.append(li);
    });
    return ul;
  };
  // pray along: read lines aloud and highlight the current one
  const prayAlong = (b, lines, nodes) => {
    b.addEventListener('click', async () => {
      if (b.classList.contains('on')) { Voice.stop(); return; }
      b.classList.add('on'); b.lastChild.textContent = 'Stop';
      try { await Voice.speak(lines, i => nodes.forEach((n, j) => n.classList.toggle('reading', j === i))); }
      catch (e) { if (e?.code === 'unavailable' || e?.code === 'not_granted') { b.hidden = true; } }
      finally { b.classList.remove('on'); b.lastChild.textContent = b.dataset.label; nodes.forEach(n => n.classList.remove('reading')); }
    });
  };
  const prayerBlock = (p, compact) => {
    const box = el('div', 'pblock');
    const head = el('div', 'pblock-head');
    head.append(el(compact ? 'h3' : 'p', compact ? 'h4' : 'eyebrow', compact ? 'A prayer: ' + p.title : 'A prayer'));
    const along = btn('pill-btn sm', 'Pray along', 'wave'); along.dataset.label = 'Pray along';
    if (!Voice.available) along.hidden = true;
    head.append(along); box.append(head);
    const nodes = p.text.map(t => el('p', '', t));
    const body = el('div', 'pblock-text'); body.append(...nodes); box.append(body);
    prayAlong(along, p.text, nodes);
    return box;
  };

  /* =====================================================================
     FIND HELP
     ===================================================================== */
  const openNeed = id => {
    const n = needById(id); if (!n) return;
    openSheet(b => {
      const hero = el('div', 'sh-hero');
      const img = el('img'); img.src = `assets/${n.img}.webp`; img.alt = '';
      hero.append(img);
      const h = el('div', 'sh-hero-t'); h.append(el('p', 'eyebrow', 'Find help'), el('h2', 'sh-title', n.name)); h.querySelector('h2').id = 'sheet-title';
      hero.append(h); b.append(hero);
      const row = el('div', 'sh-actions');
      if (window.AC_REELS[n.reel]) {
        const r = btn('pill-btn', '30-second intro', 'play');
        r.addEventListener('click', () => { closeSheet(); openReel(n.reel); });
        row.append(r);
      }
      const talk = btn('pill-btn', 'Talk it through', 'chat');
      talk.addEventListener('click', () => { closeSheet(); askPrefill(`I'm struggling with ${n.name.toLowerCase()}. `); });
      row.append(talk);
      const songK = window.AC_NEED_SONGS?.[n.id];
      if (songK && window.ACPlayer?.has(songK)) {
        const so = btn('pill-btn', 'Songs for this', 'wave');
        so.addEventListener('click', () => { window.ACPlayer.playList(songK, 0); });
        row.append(so);
      }
      b.append(row);
      b.append(verseBlock(n.verse));
      const w = el('div', 'sh-sec'); w.append(el('p', 'eyebrow', 'A word for you'), el('p', 'sh-word', n.word)); b.append(w);
      const pr = prayerById(n.prayer); if (pr) b.append(prayerBlock(pr));
      const rd = el('div', 'sh-sec'); rd.append(el('p', 'eyebrow', 'Read and listen next'), readList(n.reads)); b.append(rd);
      const more = el('p', 'sh-foot');
      const cq = el('a', '', 'See what others are asking'); cq.href = '#community'; cq.addEventListener('click', closeSheet);
      more.append(cq); b.append(more);
    }, n.name);
  };
  $$('.need').forEach(b => b.addEventListener('click', () => openNeed(b.dataset.need)));

  // describe it in your own words: AI picks from the library, keyword fallback
  const needForm = $('#need-form'), needInput = $('#need-input');
  const openFinder = async q => {
    let box;
    openSheet(b => {
      b.append(el('p', 'eyebrow', 'Find help'));
      const t = el('h2', 'sh-title', `"${q.length > 90 ? q.slice(0, 90) + '...' : q}"`); t.id = 'sheet-title'; b.append(t);
      if (CRISIS.test(q)) b.append(crisisCard());
      box = el('div', 'finder-out'); box.setAttribute('aria-live', 'polite');
      const load = el('div', 'loading'); load.append(el('span'), el('span'), el('span'), el('p', '', 'Finding verses and reads for you...'));
      box.append(load); b.append(box);
    }, 'Help for what you described');
    let data, ai = false;
    try {
      if (!cap.sample) throw { code: 'unavailable' };
      const res = await cap.sample.json(
        `A visitor to ActiveChristianity describes what they are going through: "${q.replace(/"/g, "'").slice(0, 600)}"
Choose up to 3 items from CONTENT that would help them most, one verse reference from VERSES, and one prayer id from PRAYERS.
For each item write "why": one short, kind sentence (max 16 words). Write "intro": one compassionate sentence (max 24 words) addressed to them, grounded in the verse. No medical or legal advice. If they mention harming themselves or being in danger, the intro must urge them to contact emergency services or a crisis line now.
Return JSON only: {"intro": string, "verse": reference, "prayer": id, "picks": [{"id": id, "why": string}]}

VERSES:
${verseList}

PRAYERS: ${PRAYERS.map(p => p.id + ' (' + p.title + ')').join(', ')}

CONTENT (id | site | type | theme | title | excerpt):
${corpus}`, { modelTier: 'quick' });
      const picks = Array.isArray(res?.picks) ? res.picks.filter(p => byId(p?.id)).slice(0, 3) : [];
      if (!picks.length || !verse(res.verse)) throw { code: 'bad_output' };
      data = { intro: String(res.intro || '').slice(0, 240), verse: res.verse, prayer: prayerById(res.prayer) ? res.prayer : null, picks: picks.map(p => ({ id: p.id, why: String(p.why || '').slice(0, 140) })) };
      ai = true;
    } catch (e) {
      const m = localMatch(q);
      data = { intro: m.picks.length ? 'Here are some places to start.' : 'We could not find a close match. Try the Bible guide, who can talk it through with you.', verse: m.verse, prayer: null, picks: m.picks.slice(0, 3) };
    }
    if (!sheet.open) return;
    box.textContent = '';
    box.append(el('p', 'sh-word', data.intro), verseBlock(data.verse));
    const ul = readList(data.picks.map(p => p.id));
    data.picks.forEach((p, i) => { if (p.why) ul.children[i]?.querySelector('span')?.append(el('small', '', p.why)); });
    const rd = el('div', 'sh-sec'); rd.append(el('p', 'eyebrow', 'Read and listen next'), ul); box.append(rd);
    if (data.prayer) box.append(prayerBlock(prayerById(data.prayer)));
    const row = el('div', 'sh-actions');
    const talk = btn('btn btn-dark btn-sm', 'Talk it through with the guide', 'chat');
    talk.addEventListener('click', () => { closeSheet(); askSend(q); });
    row.append(talk, el('span', 'note', ai ? 'Chosen by AI from ActiveChristianity content' : 'Matched by keywords'));
    box.append(row);
  };
  needForm.addEventListener('submit', e => {
    e.preventDefault();
    const q = needInput.value.trim();
    if (q.length < 3) { needInput.focus(); return; }
    openFinder(q);
  });

  /* ---------- dictation, shared by both microphones ---------- */
  let dictTarget = null, dictBase = '', dictDone = null;
  const mics = [];
  X.ready.then(() => {
    const d = cap.dictation; if (!d) return;
    d.onPartial?.(({ text }) => { if (dictTarget) dictTarget.value = (dictBase + ' ' + text).trim(); });
    d.onFinal?.(({ text }) => { if (!dictTarget) return; dictBase = (dictBase + ' ' + text).trim(); dictTarget.value = dictBase; });
    d.onState?.(({ state }) => {
      const on = state === 'listening' || state === 'starting';
      mics.forEach(m => { const mine = on && m.input === dictTarget; m.b.classList.toggle('on', mine); m.b.setAttribute('aria-pressed', String(mine)); });
      if (!on && dictTarget) { const t = dictTarget, done = dictDone; dictTarget = null; if (done && t.value.trim()) done(); }
    });
    mics.forEach(m => { m.b.hidden = false; });
  });
  // fallback: the browser's own speech recognition (Chrome, Edge, Safari) when the Claude dictation is not available
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let srOn = null;
  const browserDictate = (b, input, done) => {
    if (srOn) { srOn.stop(); return; }
    const r = new SR(); r.lang = 'en-US'; r.interimResults = true; r.continuous = false;
    const base = input.value.trim(); let fin = '';
    const set = on => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); };
    r.onresult = e => { let interim = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else interim += t; } input.value = (base + ' ' + fin + ' ' + interim).trim(); input.dispatchEvent(new Event('input')); };
    r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') mics.forEach(m => { m.b.hidden = true; }); };
    r.onend = () => { srOn = null; set(false); if (done && fin.trim()) done(); };
    try { r.start(); srOn = r; set(true); } catch (e) { srOn = null; }
  };
  X.ready.then(() => { if (!cap.dictation && SR) mics.forEach(m => { m.b.hidden = false; }); });
  const wireMic = (b, input, done) => {
    mics.push({ b, input });
    b.addEventListener('click', () => {
      if (!cap.dictation && SR) { browserDictate(b, input, done); return; }
      const d = cap.dictation; if (!d) return;
      if (b.classList.contains('on')) { d.stop().catch(() => {}); return; }
      dictTarget = input; dictBase = input.value.trim(); dictDone = done;
      d.start().catch(e => { dictTarget = null; if (e?.code === 'not_granted') mics.forEach(m => { m.b.hidden = true; }); });
    });
  };
  wireMic($('#need-mic'), needInput, null);

  /* =====================================================================
     ASK: the Bible guide (agentic: it can search the community and attach next steps)
     ===================================================================== */
  const log = $('#chat-log'), chatForm = $('#chat-form'), chatInput = $('#chat-input'), chatState = $('#chat-state'), sendBtn = chatForm.querySelector('.send-btn');
  const voiceToggle = $('#chat-voice');
  let readAloud = false, chatBusy = false, ctrl = null;
  const turns = [];
  const GUIDE = `You are the Bible guide on ActiveChristianity.org. People bring you questions about life, their problems and the Christian faith. You answer from the Bible, above all the words and example of Jesus, and from ActiveChristianity's teaching.
ActiveChristianity's emphasis: through faith, the Holy Spirit and obedience to God's Word, a Christian can be set free from the power of sin, not only forgiven, and grow day by day in the fruit of the Spirit. Temptation is not sin; giving in is.

Rules:
- Every point must rest on Scripture. Mark every Bible reference like [[John 14:27]].
- Quote Bible wording ONLY from VERSES below (NKJV), word for word. For any other passage, give the reference without quoting it.
- When you give ActiveChristianity's particular teaching, say "ActiveChristianity teaches" and cite an article from CONTENT as [id]. Never invent ids, titles, quotes or verses.
- Where the Bible does not clearly settle a question (disputed doctrine, details of the future, a personal choice it does not address), say so plainly and give the principles it does give. Do not take sides between churches.
- Warm, plain and practical. 90 to 170 words. Short paragraphs. No headings, no markdown, no bullet lists.
- Medical, legal, financial or political questions: say kindly you cannot advise on that and suggest a qualified person, then offer a relevant encouragement from Scripture.
- If someone mentions self-harm, suicide, abuse or danger: first, briefly urge them to contact local emergency services or a crisis line now and to tell someone they trust.
- If a community question is relevant, you may call search_community. Call suggest_next_step once at the end to attach one helpful next step (a prayer, a help page or the reading plan).

VERSES (NKJV):
${verseList}

CONTENT (id | site | type | theme | title | excerpt):
${corpus}

PRAYERS: ${PRAYERS.map(p => p.id + ' = ' + p.title).join('; ')}
HELP PAGES: ${NEEDS.map(n => n.id + ' = ' + n.name).join('; ')}`;

  const addMsg = (who, text) => { const m = el('div', 'msg ' + who); if (text) m.append(el('p', '', text)); log.append(m); log.scrollTop = log.scrollHeight; return m; };
  // Answers appear word by word, like someone talking: each word fades in from a soft blur.
  // [[Ref]] becomes a verse chip linking to the passage; [id] becomes a numbered source link.
  // The sources, next steps and Listen button follow once the last word is in.
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tokenize = (text, final) => {
    let t = text.replace(/^\s+/, '');
    if (!final) {
      const o2 = t.lastIndexOf('[['); if (o2 > -1 && t.indexOf(']]', o2) < 0) t = t.slice(0, o2);
      const o1 = t.lastIndexOf('['); if (o1 > -1 && t.indexOf(']', o1) < 0) t = t.slice(0, o1);
    }
    const refs = [], used = [], pars = [];
    t.split(/\n{2,}/).forEach(par => {
      const toks = []; let last = 0;
      const words = s => (s.match(/\S+\s*|\s+/g) || []).forEach(w => toks.push({ k: 'w', s: w }));
      par.replace(/\[\[([^\]]{3,40})\]\]|\[([a-z0-9-]+)\]/gi, (m, ref, id, idx) => {
        words(par.slice(last, idx)); last = idx + m.length;
        if (ref) { const r = ref.trim(); if (!refs.includes(r)) refs.push(r); toks.push({ k: 'v', s: r }); }
        else { const c = byId(id); if (c) { if (!used.includes(c)) used.push(c); toks.push({ k: 'c', c, n: used.indexOf(c) + 1 }); } }
        return m;
      });
      words(par.slice(last));
      if (toks.some(x => x.k !== 'w' || x.s.trim())) pars.push(toks);
    });
    if (!final && pars.length) { const lp = pars[pars.length - 1], lt = lp[lp.length - 1]; if (lt && lt.k === 'w' && !/\s$/.test(lt.s)) lp.pop(); }
    return { pars, refs, used };
  };
  const tokenNode = x => {
    if (x.k === 'w') { if (!x.s.trim()) return document.createTextNode(x.s); const s = el('span', 'w', x.s); return s; }
    if (x.k === 'v') { const a = el('a', 'vref w', x.s); a.href = bg(x.s); a.target = '_blank'; a.rel = 'noopener'; return a; }
    const a = el('a', 'cite w', String(x.n)); a.href = url(x.c); a.title = x.c.title; return a;
  };
  const speaker = box => {
    let pars = [], shown = 0, pi = 0, ti = 0, done = null, raf = 0, lastT = 0, carry = 0;
    const total = () => pars.reduce((n, p) => n + p.length, 0);
    const stick = () => { if (log.scrollHeight - log.scrollTop - log.clientHeight < 160) log.scrollTop = log.scrollHeight; };
    const put = () => {
      while (pi < pars.length && ti >= pars[pi].length) { pi++; ti = 0; }
      if (pi >= pars.length) return false;
      let p = box.querySelectorAll(':scope > p')[pi];
      if (!p) { p = el('p'); box.append(p); }
      p.append(tokenNode(pars[pi][ti])); ti++; shown++;
      return true;
    };
    const tick = now => {
      raf = 0;
      const dt = lastT ? Math.min(now - lastT, 100) : 16; lastT = now;
      const backlog = total() - shown;
      const rate = 16 + Math.min(backlog, 120) * 0.45; // words per second, quicker when far behind
      carry += dt / 1000 * rate;
      let moved = false;
      while (carry >= 1 && put()) { carry -= 1; moved = true; }
      if (moved) stick();
      if (shown < total()) raf = requestAnimationFrame(tick);
      else { carry = 0; lastT = 0; if (done) { const d = done; done = null; d(); } }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    return {
      update(text, final) {
        const tk = tokenize(text, final); pars = tk.pars;
        if (box.classList.contains('thinking') && total()) { box.classList.remove('thinking'); box.textContent = ''; }
        if (REDUCE) { while (put()); stick(); return Promise.resolve(tk); }
        kick();
        return final ? new Promise(r => { done = () => r(tk); if (shown >= total()) { done = null; r(tk); } }) : Promise.resolve(tk);
      }
    };
  };
  const renderExtras = (box, text, tk, steps) => {
    const { refs, used } = tk, extras = [];
    if (refs.length) {
      const sec = el('div', 'src-sec'); sec.append(el('p', 'src-h', 'From the Bible'));
      const ul = el('ul', 'src-verses');
      refs.forEach(r => {
        const v = verse(r), li = el('li');
        if (v) li.append(el('q', '', v.text));
        const a = el('a', '', r + (v ? ' (NKJV)' : ': read the passage')); a.href = bg(r); a.target = '_blank'; a.rel = 'noopener';
        li.append(a); ul.append(li);
      });
      sec.append(ul); extras.push(sec);
    }
    if (used.length) {
      const sec = el('div', 'src-sec'); sec.append(el('p', 'src-h', 'From ActiveChristianity'));
      const ol = el('ol', 'src-list');
      used.forEach(c => { const li = el('li'); const a = el('a', '', c.title); a.href = url(c); li.append(a, el('span', '', ' · ' + src(c))); ol.append(li); });
      sec.append(ol); extras.push(sec);
    }
    if (steps && steps.length) { const row = el('div', 'next-steps'); steps.forEach(s => row.append(s)); extras.push(row); }
    const tools = el('div', 'msg-tools');
    const lis = btn('icon-text', 'Listen', 'wave'); lis.dataset.label = 'Listen';
    if (!Voice.available) lis.hidden = true;
    const plain = text.replace(/\[\[([^\]]+)\]\]/g, '$1').replace(/\[[a-z0-9-]+\]/gi, '').replace(/\s+([.,;:])/g, '$1');
    prayAlong(lis, plain.split(/\n{2,}/).map(s => s.trim()).filter(Boolean), [...box.querySelectorAll(':scope > p')]);
    tools.append(lis); extras.push(tools);
    extras.forEach((n, i) => { n.classList.add('after'); n.style.animationDelay = (i * 0.14) + 's'; box.append(n); });
    log.scrollTop = log.scrollHeight;
  };
  // Suggested next steps appear as small picture cards: a photo for the topic, an icon badge, title and a line of context
  const PRAYER_IMG = { exam: 'img/p-bible', morning: 'img/s-sun', evening: 'img/bg-dusk', night: 'img/p-lake' };
  const stepCard = (kind, icon, img, title, sub, go) => {
    const b = el('button', 'step-card step-' + kind); b.type = 'button';
    const pic = el('span', 'sc-pic'); const im = el('img'); im.src = `assets/${img}.webp`; im.alt = ''; im.loading = 'lazy';
    const badge = el('span', 'sc-badge'); badge.append(svg(ICON[icon])); pic.append(im, badge);
    const tx = el('span', 'sc-text');
    tx.append(el('span', 'sc-k', kind === 'prayer' ? 'A prayer for you' : kind === 'help' ? 'Help for this' : 'Reading plan'), el('strong', '', title), el('span', 'sc-sub', sub));
    const arrow = el('span', 'sc-go'); arrow.append(svg(ICON.arrow));
    b.append(pic, tx, arrow); b.setAttribute('aria-label', (kind === 'prayer' ? 'Pray: ' : kind === 'help' ? 'Open: ' : '') + title);
    b.addEventListener('click', go); return b;
  };
  const stepButton = (kind, id) => {
    if (kind === 'prayer' && prayerById(id)) {
      const pr = prayerById(id), n = NEEDS.find(x => x.prayer === id);
      return stepCard('prayer', 'flame', n ? n.img : (PRAYER_IMG[id] || 'img/v-glow'), pr.title, pr.when || 'Read it, or listen and pray along', () => openPrayer(id));
    }
    if (kind === 'help' && needById(id)) { const n = needById(id); return stepCard('help', 'heart', n.img, n.name, 'A verse, a prayer and a few things to read', () => openNeed(id)); }
    if (kind === 'plan') return stepCard('plan', 'book', 'img/p-mist', 'Peace instead of worry', '5 days, about 5 minutes a day', () => goTo('learn'));
    return null;
  };


  const askSend = async raw => {
    const q = (raw ?? chatInput.value).trim(); if (!q || chatBusy) return;
    chatInput.value = ''; autoGrow();
    $('#chat-suggest')?.remove();
    if (!document.getElementById('ask').contains(document.activeElement)) goTo('ask');
    addMsg('me', q);
    if (CRISIS.test(q)) { const c = addMsg('bot'); c.classList.add('crisis-msg'); c.append(crisisCard()); }
    const box = addMsg('bot'); box.classList.add('thinking'); box.append(el('p', '', 'Thinking...'));
    $('#chat').classList.add('busy');
    chatBusy = true; sendBtn.disabled = true; chatState.textContent = 'Reading the Scriptures...';
    const steps = [];
    try {
      const sample = !cap.sample && (window.AC_GUIDE_SAMPLES || {})[q.toLowerCase().replace(/\s+/g, ' ')];
      if (sample) {
        chatState.textContent = 'Answering...';
        await new Promise(r => setTimeout(r, 700));
        const sp = speaker(box);
        const tk = await sp.update(sample.text, true);
        box.classList.remove('thinking');
        const sb = stepButton(sample.step[0], sample.step[1]); if (sb) steps.push(sb);
        renderExtras(box, sample.text, tk, steps);
        if (readAloud) box.querySelector('.msg-tools .icon-text')?.click();
        return;
      }
      if (!cap.sample) throw { code: 'unavailable' };
      turns.push({ role: 'user', content: q });
      const recent = turns.slice(-8);
      if (recent[0].role !== 'user') recent.shift();
      const input = recent.map((t, i) => i === 0 ? { role: 'user', content: GUIDE + '\n\nQuestion: ' + t.content } : t);
      const tools = [
        { name: 'search_community', description: 'Search questions other readers asked in the site community. Returns titles and how many replies each has.',
          inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
          execute: ({ query }) => { chatState.textContent = 'Checking the community...'; return searchCommunity(String(query || '')); } },
        { name: 'suggest_next_step', description: 'Attach one button under your answer. kind is "prayer" (id from PRAYERS), "help" (id from HELP PAGES) or "plan" (the 5-day plan Peace instead of worry, id "peace").',
          inputSchema: { type: 'object', properties: { kind: { type: 'string', enum: ['prayer', 'help', 'plan'] }, id: { type: 'string' } }, required: ['kind', 'id'] },
          execute: ({ kind, id }) => { const b = stepButton(kind, id); if (!b) throw new Error('Unknown id'); if (steps.length < 2) steps.push(b); return { ok: true }; } }
      ];
      ctrl = new AbortController();
      const sp = speaker(box);
      const opts = { modelTier: 'default', signal: ctrl.signal, onText: ({ text }) => { chatState.textContent = 'Answering...'; sp.update(text, false); } };
      let res;
      try { res = await cap.sample(input, { ...opts, tools }); }
      catch (e) { if (e?.code === 'tools_unavailable' || e?.code === 'invalid_request') res = await cap.sample(input, { ...opts, cache: false }); else throw e; }
      const tk = await sp.update(res.text, true);
      box.classList.remove('thinking');
      renderExtras(box, res.text, tk, steps);
      turns.push({ role: 'assistant', content: res.text });
      if (readAloud) box.querySelector('.msg-tools .icon-text')?.click();
    } catch (err) {
      if (cap.sample) turns.pop();
      box.classList.remove('thinking'); box.textContent = '';
      const m = localMatch(q), v = verse(m.verse);
      box.append(el('p', '', err?.code === 'not_granted'
        ? 'The guide needs your permission to use Claude. Meanwhile, here is a verse and some reading that may help.'
        : err?.code === 'rate_limited' ? 'The guide is busy right now. Please try again in a minute. Meanwhile:'
        : 'In this demo the guide answers the suggested questions in full. For anything else, here is a verse and some reading that may help.'));
      if (v) box.append(verseBlock(v.ref));
      const ids = (m.picks.length ? m.picks : [{ id: 'master-helping' }, { id: 'close-jesus' }]).slice(0, 3).map(p => p.id);
      box.append(readList(ids));
    } finally {
      $('#chat').classList.remove('busy');
      chatBusy = false; sendBtn.disabled = false; chatState.textContent = 'Ready when you are'; ctrl = null;
      log.scrollTop = log.scrollHeight;
    }
  };
  const autoGrow = () => { chatInput.style.height = 'auto'; chatInput.style.height = Math.min(chatInput.scrollHeight, 160) + 'px'; };
  chatInput.addEventListener('input', autoGrow);
  chatInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); askSend(); } });
  chatForm.addEventListener('submit', e => { e.preventDefault(); askSend(); });
  $$('#chat-suggest button').forEach(b => b.addEventListener('click', () => askSend(b.textContent)));
  const askPrefill = text => { goTo('ask'); chatInput.value = text; autoGrow(); setTimeout(() => { chatInput.focus({ preventScroll: true }); chatInput.setSelectionRange(text.length, text.length); }, reduce ? 0 : 500); };
  window.acAsk = q => askSend(q);
  $$('a[href="#ask"]').forEach(a => a.addEventListener('click', () => setTimeout(() => chatInput.focus({ preventScroll: true }), reduce ? 0 : 600)));
  wireMic($('#chat-mic'), chatInput, () => askSend());
  X.ready.then(() => {
    if (!Voice.available) return;
    voiceToggle.hidden = false;
    voiceToggle.addEventListener('click', () => {
      readAloud = !readAloud; voiceToggle.setAttribute('aria-pressed', String(readAloud)); voiceToggle.classList.toggle('on', readAloud);
      if (!readAloud) Voice.stop();
    });
  });

  /* =====================================================================
     COMMUNITY + PRAYER WALL (shared db)
     ===================================================================== */
  const cqList = $('#cq-list'), cqNote = $('#cq-note'), cqMore = $('#cq-more');
  const wallList = $('#wall-list'), wallNote = $('#wall-note');
  const S = { db: null, me: null, owner: false, local: false, docs: new Map(), loaded: false, filter: 'recent', topic: '', show: 6, wallShow: 6, open: new Set(), drafts: new Map() };
  const EMPTY = () => ({ q: [], r: [], p: [], prayed: [], flags: [], too: [] });
  const mineDoc = () => { const d = S.docs.get(S.me); return d ? JSON.parse(JSON.stringify({ ...EMPTY(), ...d })) : EMPTY(); };
  let writing = Promise.resolve();
  const writeMine = mutate => (writing = writing.then(async () => {
    if (S.local) { const d = mineDoc(); mutate(d); S.docs.set(S.me, d); setTimeout(renderCommunity, 0); return; }
    if (!S.db || !S.me) throw { code: 'unavailable' };
    const d = mineDoc(); mutate(d);
    await S.db.doc('people/' + S.me).set(d);
  }));
  const postError = e => e?.code === 'unavailable' ? 'Posting is not available in this preview.'
    : (e?.code === 'permission_denied' || e?.code === 'not_granted' || e?.code === 'invalid_argument') ? 'Your access to this page lets you read, but not post. Ask the page owner for contributor access.'
    : e?.code === 'quota_exceeded' ? 'The community is full in this prototype. Please tell the site team.'
    : 'Could not post right now. Please try again.';

  const model = () => {
    const qs = [], replies = {}, prs = [], prayed = {}, flags = {}, too = {};
    S.docs.forEach((d, by) => {
      (d.q || []).forEach(x => x && x.id && qs.push({ ...x, by }));
      (d.r || []).forEach(x => x && x.q && (replies[x.q] = replies[x.q] || []).push({ ...x, by }));
      (d.p || []).forEach(x => x && x.id && prs.push({ ...x, by }));
      (d.prayed || []).forEach(id => { prayed[id] = (prayed[id] || 0) + 1; });
      (d.flags || []).forEach(id => { flags[id] = (flags[id] || 0) + 1; });
      (d.too || []).forEach(id => { too[id] = (too[id] || 0) + 1; });
    });
    const hidden = id => (flags[id] || 0) >= 2 && !S.owner;
    Object.values(replies).forEach(a => a.sort((x, y) => (x.ts || 0) - (y.ts || 0)));
    return {
      qs: qs.filter(x => !hidden(x.id)).sort((a, b) => (b.ts || 0) - (a.ts || 0)),
      replies: Object.fromEntries(Object.entries(replies).map(([k, v]) => [k, v.filter(x => !hidden(x.id))])),
      prs: prs.filter(x => !hidden(x.id)).sort((a, b) => (b.ts || 0) - (a.ts || 0)),
      prayed, flags, too
    };
  };
  const name = x => (x.n && String(x.n).trim()) || 'Anonymous';
  const myFlags = () => (S.docs.get(S.me)?.flags || []);
  const myPrayed = () => (S.docs.get(S.me)?.prayed || []);
  const myToo = () => (S.docs.get(S.me)?.too || []);

  const itemTools = (item, kind, M) => {
    const row = el('div', 'item-tools');
    if (item.ex) row.append(el('span', 'tag', 'Example post'));
    if (S.local && item.by === S.me) row.append(el('span', 'tag', 'Only you can see this in the preview'));
    if (S.owner && (M.flags[item.id] || 0) > 0) row.append(el('span', 'tag warn', `Reported ${M.flags[item.id]}x`));
    if (S.db && S.me && item.by !== S.me) {
      const flagged = myFlags().includes(item.id);
      const rep = btn('link-btn', flagged ? 'Reported' : 'Report');
      rep.disabled = flagged;
      rep.addEventListener('click', () => {
        if (!confirm('Report this post to the site team? Posts reported by two people are hidden until reviewed.')) return;
        writeMine(d => { if (!d.flags.includes(item.id)) d.flags.push(item.id); }).catch(e => alert(postError(e)));
      });
      row.append(rep);
    }
    if (S.db && (item.by === S.me || S.owner)) {
      const del = btn('link-btn', item.by === S.me ? 'Delete' : 'Remove');
      del.addEventListener('click', async () => {
        if (!confirm(item.by === S.me ? 'Delete your post?' : 'Remove this post for everyone?')) return;
        const strip = d => { d[kind] = (d[kind] || []).filter(x => x.id !== item.id); };
        try {
          if (item.by === S.me) await writeMine(strip);
          else { const ref = S.db.doc('people/' + item.by); const snap = await ref.get(); if (snap.exists) { const d = { ...EMPTY(), ...JSON.parse(JSON.stringify(snap.data())) }; strip(d); await ref.set(d); } }
        } catch (e) { alert(postError(e)); }
      });
      row.append(del);
    }
    return row;
  };

  // topic look: a photo and a tint per topic
  const TOPIC_IMG = Object.fromEntries(NEEDS.map(n => [n.name, n.img]));
  Object.assign(TOPIC_IMG, { 'Understanding the Bible': 'img/p-bible', 'Prayer': 'img/t-prayer', 'Other': 'img/v-trees' });
  const TINTS = ['#c9822b', '#7d8f5c', '#5f7fa3', '#a5655f', '#8a6fa8', '#4f8d86'];
  const hash = t => [...String(t || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const avatar = (x, cls = 'av') => {
    const nm = name(x), a = el('span', cls, nm === 'Anonymous' ? '' : nm.trim()[0].toUpperCase());
    a.style.background = TINTS[hash(nm === 'Anonymous' ? x.id : nm) % TINTS.length];
    if (nm === 'Anonymous') a.classList.add('anon');
    a.setAttribute('aria-hidden', 'true'); return a;
  };
  const cmStats = $('#cm-stats'), cmTopics = $('#cm-topics'), cmSpot = $('#cm-spot');
  const stat = (n, label) => { const d = el('span', 'cm-stat'); d.append(el('b', '', String(n)), el('span', '', label)); return d; };
  const openQ = id => { S.open.add(id); S.filter = 'recent'; S.topic = ''; $$('.cq-tabs [role=tab]').forEach(x => x.setAttribute('aria-selected', String(x.dataset.f === 'recent'))); renderCommunity(); requestAnimationFrame(() => { const li = cqList.querySelector(`[data-q="${CSS.escape(id)}"]`); if (li) { li.scrollIntoView({ behavior: 'smooth', block: 'center' }); li.querySelector('.reply-input')?.focus({ preventScroll: true }); } }); };
  // floating bubbles in the mosaic cycle through real (or example) questions and replies
  let bubT = null, bubI = 0;
  const bubbles = M => {
    clearInterval(bubT);
    const qs = M.qs.slice(0, 8), rs = Object.values(M.replies).flat().slice(0, 8);
    const set = (id, t) => { const b = $('#' + id); if (!b) return; b.classList.add('out'); setTimeout(() => { b.textContent = t; b.classList.remove('out'); }, 350); };
    const short = t => { t = String(t || ''); return t.length > 62 ? t.slice(0, 60).replace(/\s+\S*$/, '') + '...' : t; };
    const tick = () => {
      if (qs[bubI % (qs.length || 1)]) set('bub1', short(qs[bubI % qs.length].t));
      if (qs[(bubI + 1) % (qs.length || 1)] && qs.length > 1) set('bub2', short(qs[(bubI + 1) % qs.length].t));
      if (rs.length) set('bub3', short(rs[bubI % rs.length].b));
      bubI++;
    };
    tick();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) bubT = setInterval(tick, 5200);
  };

  const renderCommunity = () => {
    const M = model();
    // keep typed reply drafts and focus across re-renders
    const act = document.activeElement, actQ = act?.closest?.('[data-q]')?.dataset.q, wasReply = act?.classList?.contains('reply-input');
    $$('.reply-input', cqList).forEach(t => S.drafts.set(t.closest('[data-q]').dataset.q, t.value));

    // stats
    const nReplies = Object.values(M.replies).reduce((t, a) => t + a.length, 0);
    const helpers = new Set(Object.values(M.replies).flat().map(r => r.by)).size;
    cmStats.textContent = '';
    if (M.qs.length) cmStats.textContent = `${M.qs.length} ${M.qs.length === 1 ? 'question' : 'questions'} so far, with ${nReplies} ${nReplies === 1 ? 'reply' : 'replies'} from ${helpers} ${helpers === 1 ? 'reader' : 'readers'}.`;

    // topic chips (only topics that have questions)
    const counts = {}; M.qs.forEach(x => { if (x.topic) counts[x.topic] = (counts[x.topic] || 0) + 1; });
    cmTopics.textContent = '';
    const tps = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    if (tps.length) {
      [''].concat(tps).forEach(t => {
        const c = el('button', 'cm-topic' + (S.topic === t ? ' on' : '')); c.type = 'button'; c.setAttribute('aria-pressed', String(S.topic === t));
        if (t && TOPIC_IMG[t]) { const i = el('img'); i.src = `assets/${TOPIC_IMG[t]}.webp`; i.alt = ''; i.loading = 'lazy'; c.append(i); }
        c.append(document.createTextNode(t || 'All topics'));
        if (t) c.append(el('small', '', String(counts[t])));
        c.addEventListener('click', () => { S.topic = t; S.show = 6; renderCommunity(); });
        cmTopics.append(c);
      });
    }

    // spotlight: newest question still waiting for a reply
    const waiting = M.qs.filter(x => !(M.replies[x.id] || []).length && x.by !== S.me);
    cmSpot.textContent = ''; cmSpot.hidden = !waiting.length || S.filter !== 'recent';
    if (waiting.length) {
      const w = waiting[0];
      const bg = el('img', 'cs-bg'); bg.src = `assets/${TOPIC_IMG[w.topic] || 'img/v-glow'}.webp`; bg.alt = ''; bg.loading = 'lazy';
      const tx = el('div', 'cs-text');
      tx.append(el('p', 'cs-k', waiting.length === 1 ? 'Waiting for an answer' : `${waiting.length} questions waiting for an answer`), el('p', 'cs-q', w.t || ''), el('p', 'cs-meta', `${name(w)} · ${ago(w.ts || Date.now())}${w.topic ? ' · ' + w.topic : ''}`));
      const go = btn('btn cs-go', 'Be the first to answer', 'arrow');
      go.addEventListener('click', () => openQ(w.id));
      const tx2 = el('div', 'cs-act'); tx2.append(go);
      cmSpot.append(bg, tx, tx2);
    }

    let list = M.qs;
    if (S.filter === 'open') list = list.filter(x => !(M.replies[x.id] || []).length);
    if (S.filter === 'mine') list = list.filter(x => x.by === S.me);
    if (S.topic) list = list.filter(x => x.topic === S.topic);
    cqList.textContent = '';
    list.slice(0, S.show).forEach((x, i) => {
      const reps = M.replies[x.id] || [];
      const isOpen = S.open.has(x.id);
      const li = el('li', 'cq' + (isOpen ? ' open' : '') + (reps.length ? '' : ' waiting')); li.dataset.q = x.id;
      li.style.setProperty('--i', i);
      const head = el('button', 'cq-head'); head.type = 'button';
      head.setAttribute('aria-expanded', String(isOpen)); head.setAttribute('aria-controls', 'cqp-' + x.id);
      const pic = el('span', 'cq-pic'); { const im = el('img'); im.src = `assets/${TOPIC_IMG[x.topic] || 'img/v-glow'}.webp`; im.alt = ''; im.loading = 'lazy'; pic.append(im); }
      const meta = el('span', 'cq-meta');
      meta.append(avatar(x));
      meta.append(el('span', '', `${name(x)} · ${ago(x.ts || Date.now())}`));
      if (x.topic) meta.append(el('span', 'kind', x.topic));
      const foot = el('span', 'cq-foot');
      if (reps.length) {
        const st = el('span', 'av-stack'); reps.slice(-3).forEach(r => st.append(avatar(r, 'av sm'))); foot.append(st);
        foot.append(el('span', 'cq-count', `${reps.length} ${reps.length === 1 ? 'reply' : 'replies'}`));
      } else foot.append(el('span', 'cq-count new', 'Be the first to reply'));
      const txt = el('span', 'cq-txt'); txt.append(meta, el('strong', 'cq-title', x.t || ''), foot);
      head.append(pic, txt, el('span', 'cq-chev'));
      head.addEventListener('click', () => { S.open.has(x.id) ? S.open.delete(x.id) : S.open.add(x.id); renderCommunity(); });
      li.append(head);

      const panel = el('div', 'cq-panel'); panel.id = 'cqp-' + x.id; panel.hidden = !isOpen;
      if (x.b) panel.append(el('p', 'cq-body', x.b));
      // me too
      const nToo = M.too[x.id] || 0, meToo = myToo().includes(x.id);
      const too = el('button', 'too-btn' + (meToo ? ' on' : '')); too.type = 'button';
      too.setAttribute('aria-pressed', String(meToo));
      too.append(el('span', '', meToo ? 'You wonder this too' : 'I wonder this too'), el('b', '', nToo ? String(nToo) : ''));
      too.disabled = !S.local && (!S.db || !S.me) || x.by === S.me;
      too.addEventListener('click', () => {
        too.disabled = true;
        writeMine(d => { d.too = d.too || []; d.too = d.too.includes(x.id) ? d.too.filter(i => i !== x.id) : [...d.too, x.id]; })
          .catch(e => alert(postError(e))).finally(() => { too.disabled = false; });
      });
      const ask = btn('pill-btn sm', 'See what Scripture says', 'chat');
      ask.addEventListener('click', () => askSend(x.t + (x.b ? ' ' + x.b : '')));
      const tools = el('div', 'cq-actions'); tools.append(too, ask);
      panel.append(tools, itemTools(x, 'q', M));
      const ul = el('ul', 'replies');
      reps.forEach((r, j) => {
        const rl = el('li', 'reply'); rl.style.setProperty('--j', j);
        const rh = el('div', 'reply-head'); rh.append(avatar(r), el('span', 'reply-meta', `${name(r)} · ${ago(r.ts || Date.now())}`));
        const bubble = el('div', 'reply-bub'); bubble.append(el('p', 'reply-body', r.b || ''), itemTools(r, 'r', M));
        rl.append(rh, bubble);
        ul.append(rl);
      });
      panel.append(ul);
      const f = el('form', 'reply-form');
      const ta = el('textarea', 'reply-input'); ta.rows = 2; ta.maxLength = 600; ta.placeholder = reps.length ? 'Add a kind, helpful reply...' : 'Be the first to reply. A verse, a story, or simply "I have been there too" can help.';
      ta.setAttribute('aria-label', 'Your reply'); ta.value = S.drafts.get(x.id) || '';
      const nm = el('input', 'reply-name'); nm.type = 'text'; nm.maxLength = 30; nm.placeholder = 'First name (optional)'; nm.setAttribute('aria-label', 'First name, optional');
      const sb = el('button', 'btn btn-dark btn-sm', 'Reply'); sb.type = 'submit';
      const msg = el('p', 'form-msg'); msg.setAttribute('role', 'status');
      const r1 = el('div', 'reply-row'); r1.append(nm, sb);
      f.append(ta, r1, msg);
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const b = ta.value.trim(); if (b.length < 2) { ta.focus(); return; }
        if (CRISIS.test(b) && !f.dataset.ok) { f.dataset.ok = '1'; f.prepend(crisisCard()); msg.textContent = 'Press Reply again to post.'; return; }
        sb.disabled = true;
        try {
          await writeMine(d => d.r.push({ id: uid(), q: x.id, b: b.slice(0, 600), n: nm.value.trim().slice(0, 30), ts: Date.now() }));
          S.drafts.delete(x.id); ta.value = ''; msg.textContent = 'Thank you. Your reply is posted.';
        } catch (err) { msg.textContent = postError(err); } finally { sb.disabled = false; }
      });
      if (!S.db && !S.local) f.hidden = true;
      panel.append(f);
      li.append(panel); cqList.append(li);
    });
    cqMore.hidden = list.length <= S.show;
    bubbles(M);
    if (!S.loaded) return;
    cqNote.textContent = S.local ? 'Examples. Real questions and replies appear in the published version. You can try asking, replying and "I wonder this too" here.'
      : !S.db ? '' : list.length ? '' : S.filter === 'mine' ? 'You have not asked a question yet.' : S.filter === 'open' ? 'Every question has a reply. Thank you, everyone.' : 'No questions yet. Be the first to ask.';
    cqNote.hidden = !cqNote.textContent;
    if (wasReply && actQ) { const t = cqList.querySelector(`[data-q="${CSS.escape(actQ)}"] .reply-input`); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
    window.acSearchAdd?.(M.qs.slice(0, 40).map(x => ({ t: x.t, k: 'Community question', x: (x.b || '').toLowerCase(), fn: () => { S.open.add(x.id); S.filter = 'recent'; renderCommunity(); goTo('community'); } })));
  };
  $('#cm-help').addEventListener('click', () => {
    const M = model(), w = M.qs.find(x => !(M.replies[x.id] || []).length && x.by !== S.me);
    if (w) openQ(w.id);
    else { S.filter = 'open'; $$('.cq-tabs [role=tab]').forEach(x => x.setAttribute('aria-selected', String(x.dataset.f === 'open'))); renderCommunity(); }
  });

  // preview: example community, clearly labelled, kept on this device for this visit only
  const EXAMPLE_PEOPLE = () => {
    const h = 3600e3, now = Date.now();
    const q = (id, t, b, topic, n, hrs) => ({ id, ex: 1, t, b, topic, n, ts: now - hrs * h });
    const r = (id, qid, b, n, hrs) => ({ id, ex: 1, q: qid, b, n, ts: now - hrs * h });
    return {
      exA: { q: [q('eq1', 'How do I stop worrying about things I cannot control?', 'I lie awake going over the same worries. I know I should trust God, but how do I actually do it?', 'Anxiety and worry', '', 30)], r: [r('er5', 'eq2', 'Start small. Five minutes with one Psalm each morning helped me more than trying to read a whole book at once.', 'Example', 20)], p: [], prayed: [], flags: [], too: ['eq3'] },
      exB: { q: [q('eq2', 'I find the Bible hard to read. Where should I start?', '', 'Understanding the Bible', '', 52)], r: [r('er1', 'eq1', 'What helped me was writing the worry down, then praying about it by name and leaving the paper in my Bible. Philippians 4:6-7 became very real to me.', '', 26), r('er3', 'eq4', 'I lost my dad two years ago. It still hurts, but it is a different kind of hurt now. Be patient with yourself.', '', 3)], p: [], prayed: [], flags: [], too: ['eq1', 'eq2'] },
      exC: { q: [q('eq3', 'Is it normal to feel far from God even when I pray?', 'Some weeks it feels like my prayers hit the ceiling.', 'Far from God', '', 6)], r: [r('er2', 'eq1', 'Matthew 6:34 is my verse for this. One day at a time. God gives grace for today, not for every "what if".', 'Example', 22)], p: [], prayed: [], flags: [], too: ['eq1', 'eq4'] },
      exD: { q: [q('eq4', 'How do you keep going after losing someone you love?', '', 'Grief and loss', '', 9), q('eq5', 'How can I forgive my brother when he is not sorry?', 'We have not spoken for a year. I want to be free from this.', 'Family and anger', '', 2)], r: [r('er4', 'eq2', 'Try the Gospel of Mark. It is short and you meet Jesus straight away.', '', 40)], p: [], prayed: [], flags: [], too: ['eq1', 'eq3'] }
    };
  };

  // preview mode (no shared db): clearly labelled examples, kept on this device only for this visit
  const H = 3600e3;
  const LOCAL = { on: false, prs: [
    { id: 'ex1', ex: 1, b: 'Please pray for my mum, who starts chemotherapy on Monday. Pray for strength for her and for peace for our family.', n: '', ts: Date.now() - 2 * H, c: 14 },
    { id: 'ex2', ex: 1, b: 'I have an interview for a job I really need. Please pray that I can stay calm and trust God with the outcome.', n: '', ts: Date.now() - 5 * H, c: 8 },
    { id: 'ex3', ex: 1, b: 'Please pray that I can forgive someone who hurt me deeply. I want to be free from this bitterness.', n: '', ts: Date.now() - 26 * H, c: 21 },
    { id: 'ex4', ex: 1, b: 'Pray for my son, who has stopped going to church. I long for him to know Jesus for himself.', n: '', ts: Date.now() - 50 * H, c: 5 }
  ], mine: new Set() };
  const wallModel = () => {
    if (!LOCAL.on) { const M = model(); return { prs: M.prs, count: id => M.prayed[id] || 0, mine: id => myPrayed().includes(id), M }; }
    return { prs: LOCAL.prs, count: id => (LOCAL.prs.find(x => x.id === id)?.c || 0) + (LOCAL.mine.has(id) ? 1 : 0), mine: id => LOCAL.mine.has(id), M: { flags: {} } };
  };
  const wallStats = $('#wall-stats');
  const fx = (host, node, ms) => { host.append(node); setTimeout(() => node.parentNode && node.parentNode.removeChild(node), ms); };
  const sparks = b => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const host = b.closest('.wp'); if (!host) return;
    const r = b.getBoundingClientRect(), hr = host.getBoundingClientRect();
    const cx = (r.left - hr.left + r.width / 2) + 'px', cy = (r.top - hr.top + r.height / 2) + 'px';
    for (let i = 0; i < 9; i++) {
      const sp = el('i', 'spark'); const ang = -Math.PI / 2 + (Math.random() - .5) * 1.9, d = 26 + Math.random() * 34;
      sp.style.left = cx; sp.style.top = cy;
      sp.style.setProperty('--x', Math.cos(ang) * d + 'px'); sp.style.setProperty('--y', Math.sin(ang) * d + 'px');
      sp.style.animationDelay = (i * 18) + 'ms';
      fx(host, sp, 900);
    }
    const am = el('span', 'amen', 'Amen'); am.style.left = cx; am.style.top = (r.top - hr.top) + 'px';
    fx(host, am, 1300);
  };
  const renderWall = () => {
    const W = wallModel();
    wallList.textContent = '';
    W.prs.slice(0, S.wallShow).forEach((x, i) => {
      const n = W.count(x.id), mine = W.mine(x.id);
      const li = el('li', 'wp' + (n ? ' lit' : '') + (mine ? ' mine' : '') + (S.fresh === x.id ? ' fresh' : ''));
      li.style.setProperty('--i', i);
      const cd = el('span', 'candle'); cd.setAttribute('aria-hidden', 'true');
      cd.append(el('i', 'cd-glow'), el('i', 'cd-flame'), el('i', 'cd-wick'), el('i', 'cd-wax'));
      const main = el('div', 'wp-main');
      main.append(el('p', 'wp-body', x.b || ''));
      const foot = el('div', 'wp-foot');
      foot.append(el('span', 'wp-meta', `${name(x)} · ${ago(x.ts || Date.now())}`));
      const b = el('button', 'prayed-btn' + (mine ? ' on' : '')); b.type = 'button';
      if (S.pop === x.id && mine) { b.classList.add('pop'); S.pop = null; requestAnimationFrame(() => sparks(b)); }
      b.setAttribute('aria-pressed', String(mine));
      b.append(el('span', '', mine ? 'You prayed' : 'I prayed'), el('b', '', n ? String(n) : ''));
      b.setAttribute('aria-label', `${mine ? 'You prayed' : 'I prayed'}${n ? ', ' + n + (n === 1 ? ' person has' : ' people have') + ' prayed' : ''}`);
      b.disabled = !LOCAL.on && (!S.db || !S.me);
      b.addEventListener('click', () => {
        S.pop = x.id;
        if (LOCAL.on) { if (LOCAL.mine.has(x.id)) LOCAL.mine.delete(x.id); else LOCAL.mine.add(x.id); renderWall(); return; }
        b.disabled = true;
        writeMine(d => { d.prayed = d.prayed.includes(x.id) ? d.prayed.filter(i => i !== x.id) : [...d.prayed, x.id]; })
          .catch(e => alert(postError(e))).finally(() => { b.disabled = false; });
      });
      foot.append(b);
      main.append(foot);
      if (x.local) { const t = el('div', 'item-tools'); t.append(el('span', 'tag', 'Only you can see this in the preview')); main.append(t); }
      else main.append(itemTools(x, 'p', W.M));
      li.append(cd, main);
      wallList.append(li);
    });
    S.fresh = null;
    if (W.prs.length > S.wallShow) {
      const li = el('li', 'wp-more'); const m = btn('pill-btn', 'Show more requests');
      m.addEventListener('click', () => { S.wallShow += 6; renderWall(); }); li.append(m); wallList.append(li);
    }
    const total = W.prs.reduce((t, x) => t + W.count(x.id), 0);
    wallStats.textContent = '';
    if (W.prs.length) {
      wallStats.textContent = `${total} ${total === 1 ? 'prayer' : 'prayers'} lifted for ${W.prs.length} ${W.prs.length === 1 ? 'request' : 'requests'}.`;
    }
    if (!S.loaded) return;
    wallNote.textContent = LOCAL.on ? 'Examples. Real requests appear in the published version.' : !S.db ? '' : W.prs.length ? '' : 'No requests yet. Light the first candle.';
    wallNote.hidden = !wallNote.textContent;
  };
  const renderAll = () => { renderCommunity(); renderWall(); };

  $$('.cq-tabs [role=tab]').forEach(t => t.addEventListener('click', () => {
    $$('.cq-tabs [role=tab]').forEach(x => x.setAttribute('aria-selected', String(x === t)));
    S.filter = t.dataset.f; S.show = 6; renderCommunity();
  }));
  cqMore.addEventListener('click', () => { S.show += 6; renderCommunity(); });

  // new question
  const TOPICS = [...NEEDS.map(n => n.name), 'Understanding the Bible', 'Prayer', 'Other'];
  $('#cq-new').addEventListener('click', () => openSheet(b => {
    b.append(el('p', 'eyebrow', 'Community'));
    const t = el('h2', 'sh-title', 'Ask the community'); t.id = 'sheet-title'; b.append(t);
    b.append(el('p', 'sh-word', 'Other readers can reply. If you would like an answer straight away, you can also ask the Bible guide.'));
    const f = el('form', 'q-form');
    const field = (label, node) => { const l = el('label', 'field'); l.append(el('span', '', label), node); return l; };
    const title = el('input'); title.type = 'text'; title.maxLength = 140; title.required = true; title.placeholder = 'For example: How do I stop comparing myself to others?';
    const body = el('textarea'); body.rows = 4; body.maxLength = 800; body.placeholder = 'Add a little background if you like (optional)';
    const topic = el('select'); { const o0 = el('option', '', 'Choose a topic (optional)'); o0.value = ''; topic.append(o0); } TOPICS.forEach(x => { const o = el('option', '', x); o.value = x; topic.append(o); });
    const anon = el('input'); anon.type = 'checkbox'; anon.checked = true;
    const nm = el('input'); nm.type = 'text'; nm.maxLength = 30; nm.placeholder = 'First name'; nm.hidden = true; nm.setAttribute('aria-label', 'First name');
    anon.addEventListener('change', () => { nm.hidden = anon.checked; if (!anon.checked) nm.focus(); });
    const ck = el('label', 'check'); ck.append(anon, document.createTextNode(' Post anonymously'));
    const g = el('div', 'guidelines');
    g.append(el('strong', '', 'Before you post'));
    const gl = el('ul');
    ['Be kind and honest. Disagree gently.', 'Keep it about life and faith. No adverts or links.', 'Do not share other people\'s names or anyone\'s contact details.', 'Everyone who opens this page can read your post. "Anonymous" hides your name, but the time you posted is shown.', 'The site team can remove posts that break these guidelines.']
      .forEach(x => gl.append(el('li', '', x)));
    g.append(gl);
    const msg = el('p', 'form-msg'); msg.setAttribute('role', 'status');
    const sub = el('button', 'btn btn-dark', 'Post question'); sub.type = 'submit';
    const crisis = el('div');
    f.append(field('Your question', title), field('Details', body), field('Topic', topic), ck, nm, g, crisis, sub, msg);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const tt = title.value.trim(); if (tt.length < 8) { msg.textContent = 'Please write your question in a few more words.'; title.focus(); return; }
      if (CRISIS.test(tt + ' ' + body.value) && !f.dataset.ok) { f.dataset.ok = '1'; crisis.append(crisisCard()); msg.textContent = 'When you are ready, press Post question again.'; return; }
      sub.disabled = true; msg.textContent = 'Posting...';
      try {
        const id = uid();
        await writeMine(d => d.q.push({ id, t: tt.slice(0, 140), b: body.value.trim().slice(0, 800), topic: topic.value, n: anon.checked ? '' : nm.value.trim().slice(0, 30), ts: Date.now() }));
        S.open.add(id); S.filter = 'recent';
        $$('.cq-tabs [role=tab]').forEach(x => x.setAttribute('aria-selected', String(x.dataset.f === 'recent')));
        closeSheet(); renderCommunity(); goTo('community');
      } catch (err) { msg.textContent = postError(err); sub.disabled = false; }
    });
    if (!S.db && !S.local) { sub.disabled = true; msg.textContent = S.loaded ? 'Posting is not available in this preview.' : 'Connecting...'; }
    b.append(f);
    setTimeout(() => title.focus(), 50);
  }, 'Ask the community'));

  // prayer wall form
  const wallForm = $('#wall-form'), wallInput = $('#wall-input'), wallAnon = $('#wall-anon'), wallName = $('#wall-name'), wallMsg = $('#wall-msg');
  wallAnon.addEventListener('change', () => { wallName.hidden = wallAnon.checked; });
  const wallCount = $('#wall-count'), chips = $$('.wall-chips button');
  const countUp = () => { wallCount.textContent = `${wallInput.value.length} / 400`; };
  wallInput.addEventListener('input', countUp);
  chips.forEach(c => c.addEventListener('click', () => {
    const t = c.dataset.t, cur = wallInput.value.trim();
    wallInput.value = cur && !chips.some(o => o.dataset.t.trim() === cur) ? cur + ' ' + t : t;
    chips.forEach(o => o.classList.toggle('on', o === c));
    countUp(); wallInput.focus(); wallInput.setSelectionRange(wallInput.value.length, wallInput.value.length);
  }));
  wallForm.addEventListener('submit', async e => {
    e.preventDefault();
    const b = wallInput.value.trim(); if (b.length < 4) { wallInput.focus(); return; }
    if (CRISIS.test(b) && !wallForm.dataset.ok) { wallForm.dataset.ok = '1'; wallForm.insertBefore(crisisCard(), wallMsg); wallMsg.textContent = 'When you are ready, press Share request again.'; return; }
    if (LOCAL.on) {
      const id = 'l' + uid(); LOCAL.prs.unshift({ id, local: 1, b: b.slice(0, 400), n: wallAnon.checked ? '' : wallName.value.trim().slice(0, 30), ts: Date.now(), c: 0 });
      S.fresh = id; wallInput.value = ''; countUp(); chips.forEach(o => o.classList.remove('on'));
      wallMsg.textContent = 'Your candle is lit. In this preview only you can see it. On the published page, others can pray for you.';
      const cc = wallForm.querySelector('.crisis'); if (cc) cc.parentNode.removeChild(cc); delete wallForm.dataset.ok; renderWall(); return;
    }
    const sb = wallForm.querySelector('[type=submit]'); sb.disabled = true;
    try {
      const nid = uid(); S.fresh = nid; await writeMine(d => d.p.push({ id: nid, b: b.slice(0, 400), n: wallAnon.checked ? '' : wallName.value.trim().slice(0, 30), ts: Date.now() }));
      wallInput.value = ''; countUp(); chips.forEach(o => o.classList.remove('on'));
      wallMsg.textContent = 'Thank you. Your candle is lit, and others can now pray for you.';
      wallForm.querySelector('.crisis')?.remove(); delete wallForm.dataset.ok;
    } catch (err) { wallMsg.textContent = postError(err); } finally { sb.disabled = false; }
  });

  const searchCommunity = query => {
    const M = model(), words = query.toLowerCase().split(/\W+/).filter(w => w.length > 3);
    return M.qs.map(x => ({ x, s: words.filter(w => ((x.t || '') + ' ' + (x.b || '')).toLowerCase().includes(w)).length }))
      .filter(r => r.s).sort((a, b) => b.s - a.s).slice(0, 3)
      .map(({ x }) => ({ title: x.t, topic: x.topic, replies: (M.replies[x.id] || []).length }));
  };

  // connect to the shared store
  (async () => {
    const dbP = X.use('db'), userP = X.use('user');
    const timer = setTimeout(() => { if (!S.loaded) { cqNote.textContent = 'The community cannot be reached yet. It may be out of date.'; wallNote.textContent = cqNote.textContent; } }, 10000);
    const [db, user] = await Promise.all([dbP, userP]);
    if (!db) {
      clearTimeout(timer); S.loaded = true;
      LOCAL.on = true; S.local = true; S.me = 'you';
      S.docs = new Map(Object.entries(EXAMPLE_PEOPLE()));
      renderAll();
      return;
    }
    S.db = db;
    S.me = user ? await user.id().catch(() => null) : null;
    S.owner = user ? await user.isOwner().catch(() => false) : false;
    db.collection('people').limit(1000).onSnapshot(snap => {
      S.docs = new Map(snap.docs.filter(d => d.exists).map(d => [d.id, d.data() || {}]));
      if (!snap.metadata.fromCache) { clearTimeout(timer); S.loaded = true; }
      renderAll();
    }, err => {
      clearTimeout(timer); S.loaded = true;
      cqNote.textContent = 'The community could not be loaded. Please try again later.'; wallNote.textContent = cqNote.textContent;
    });
  })();

  /* =====================================================================
     PRAYERS
     ===================================================================== */
  const openPrayer = id => {
    const p = prayerById(id); if (!p) return;
    openSheet(b => {
      b.append(el('p', 'eyebrow', 'Prayer'));
      const t = el('h2', 'sh-title', p.title); t.id = 'sheet-title'; b.append(t);
      b.append(el('p', 'sh-sub', p.when));
      b.append(prayerBlock(p, false));
      b.append(verseBlock(p.verse, 'A prayer verse'));
      const row = el('div', 'sh-actions');
      const req = btn('pill-btn', 'Ask others to pray', 'arrow');
      req.addEventListener('click', () => { closeSheet(); goTo('pray'); setTimeout(() => $('#wall-input').focus({ preventScroll: true }), 500); });
      const talk = btn('pill-btn', 'Talk it through', 'chat');
      talk.addEventListener('click', () => { closeSheet(); askPrefill(''); });
      row.append(req, talk); b.append(row);
      b.append(el('p', 'note', 'Words in brackets are a prompt to pray in your own words.'));
    }, p.title);
  };
  $$('.prayer-card').forEach(b => b.addEventListener('click', () => openPrayer(b.dataset.prayer)));

  /* =====================================================================
     BIBLE QUIZ (5 a day, kind feedback, no leaderboard)
     ===================================================================== */
  const qBody = $('#quiz-body'), qCount = $('#quiz-count'), qSub = $('#quiz-sub');
  const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const QKEY = 'ac-quiz';
  const qLoad = () => { try { return JSON.parse(localStorage.getItem(QKEY)) || {}; } catch (e) { return {}; } };
  const qSave = s => { try { localStorage.setItem(QKEY, JSON.stringify(s)); } catch (e) {} };
  let qs = qLoad();
  if (qs.day !== today) qs = { day: today, round: 0, answers: [], days: (qs.days || 0) + (qs.day === today - 1 ? 1 : 0), last: qs.day };
  const pick = round => { const out = [], start = ((today + round * 3) * 5) % QUIZ.length; for (let k = 0; out.length < 5; k++) { const i = (start + k * 7) % QUIZ.length; if (!out.includes(i)) out.push(i); } return out; };
  let set = pick(qs.round);
  const renderQuiz = () => {
    qBody.textContent = '';
    const n = qs.answers.length;
    if (n >= 5) {
      const right = qs.answers.filter(Boolean).length;
      qCount.textContent = 'Done';
      const d = el('div', 'quiz-done');
      d.append(el('p', 'quiz-score', `${right} of 5`), el('p', '', right === 5 ? 'Wonderful. You know your Bible well.' : right >= 3 ? 'Well done. Every question is a chance to read a little more.' : 'Thank you for playing. Each answer comes with a verse to read, which is the real prize.'));
      d.append(el('p', 'note', 'Five new questions tomorrow.'));
      const again = btn('pill-btn', 'Try 5 more now', 'arrow');
      again.addEventListener('click', () => { qs.round += 1; qs.answers = []; set = pick(qs.round); qSave(qs); renderQuiz(); qBody.querySelector('button')?.focus(); });
      d.append(again); qBody.append(d);
      return;
    }
    const Q = QUIZ[set[n]];
    qCount.textContent = `${n + 1} / 5`;
    const fs = el('fieldset', 'quiz-q');
    fs.append(el('legend', '', Q.q));
    const opts = el('div', 'quiz-opts');
    Q.a.forEach((a, i) => {
      const b = el('button', 'quiz-opt', a); b.type = 'button';
      b.addEventListener('click', () => {
        const ok = i === Q.c;
        $$('.quiz-opt', opts).forEach((x, j) => { x.disabled = true; if (j === Q.c) x.classList.add('right'); if (j === i && !ok) x.classList.add('wrong'); });
        const fb = el('div', 'quiz-fb ' + (ok ? 'ok' : 'no'));
        fb.setAttribute('role', 'status');
        fb.append(el('strong', '', ok ? 'That\'s right.' : `Not quite. The answer is ${Q.a[Q.c]}.`), el('p', '', Q.note));
        const ref = el('a', '', Q.ref); ref.href = bg(Q.ref); ref.target = '_blank'; ref.rel = 'noopener';
        fb.append(ref);
        const next = btn('btn btn-dark btn-sm', n === 4 ? 'See how you did' : 'Next question', 'arrow');
        next.addEventListener('click', () => { qs.answers.push(ok); qSave(qs); renderQuiz(); qBody.querySelector('.quiz-opt, .quiz-done button')?.focus(); });
        fb.append(next); fs.append(fb);
        next.focus({ preventScroll: true });
      });
      opts.append(b);
    });
    fs.append(opts); qBody.append(fs);
  };
  renderQuiz();

  /* =====================================================================
     SEARCH entries and the mobile tab bar
     ===================================================================== */
  window.acSearchAdd?.([
    ...NEEDS.map(n => ({ t: n.name, k: 'Find help', x: n.word.toLowerCase(), fn: () => openNeed(n.id) })),
    ...PRAYERS.map(p => ({ t: 'Prayer: ' + p.title, k: 'Prayer', x: (p.when + ' ' + p.text.join(' ')).toLowerCase(), fn: () => openPrayer(p.id) }))
  ], true);

  const tabs = $$('.tabbar a');
  const secs = ['top', 'help', 'ask', 'community', 'pray', 'learn', 'watch'].map(id => document.getElementById(id)).filter(Boolean);
  const setTab = id => tabs.forEach(t => { const on = t.dataset.tab === id; t.classList.toggle('on', on); if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
  if ('IntersectionObserver' in window) {
    const vis = new Map();
    const io = new IntersectionObserver(es => {
      es.forEach(e => vis.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
      const best = [...vis.entries()].sort((a, b) => b[1] - a[1])[0];
      if (best && best[1] > 0) setTab(best[0]);
    }, { threshold: [0, .15, .3, .5], rootMargin: '-20% 0px -35% 0px' });
    secs.forEach(s => io.observe(s));
  }
  setTab('top');
}
