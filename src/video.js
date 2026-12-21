/* Beekeeper Hub · Video Splitter & Compressor: make a phone screen recording smaller and split it into equal
   parts under the upload limit, named as the guidelines ask (screen_recording_a_part1…). Everything runs in
   this browser with Mediabunny (WebCodecs): nothing is uploaded. The library is loaded only when the page
   opens: from vendor/mediabunny.js, or, in the one-file version, from the copy carried inside the page. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, doc = root.document, P = BH.PAGES;

  const LIMIT = 950 * 1024 * 1024;           /* each part stays under this: a margin under the 1 GB upload limit */
  const HD = { short: 1080, fps: 30, bitrate: 4e6 }; /* readable HD: text stays sharp, about 30 MB a minute */
  const AUDIO = 160e3;                       /* what the sound adds to the estimate */
  const MODELS = [['a', 'A · Agent Gemini'], ['b', 'B · Muse'], ['c', 'C · Dots']];
  const COUNTS = [1, 2, 3, 4, 6];
  const TMP = 'bh-video-';

  /* One job at a time; it lives here, so leaving the page and coming back keeps it. */
  const S = { file: null, info: null, url: '', model: 'a', quality: 'hd', parts: 1, busy: false, convs: [], cancel: false, done: [], err: '', prog: [] };
  const got = () => S.done.filter(Boolean).length;

  let lib = null;
  const load = () => lib || (lib = new Promise((ok, fail) => {
    if (root.Mediabunny) return ok(root.Mediabunny);
    const s = doc.createElement('script');
    const inline = doc.getElementById('mediabunny-src');
    s.src = inline ? URL.createObjectURL(new Blob([inline.textContent], { type: 'text/javascript' })) : 'vendor/mediabunny.js';
    s.onload = () => root.Mediabunny ? ok(root.Mediabunny) : fail(new Error('no library'));
    s.onerror = () => { lib = null; fail(new Error('The video tool could not load. Check your connection and open this page again.')); };
    doc.head.appendChild(s);
  }));

  const mb = (n) => n >= 1073741824 ? (n / 1073741824).toFixed(2) + ' GB' : Math.max(0.1, n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' MB';
  const time = (t) => { t = Math.round(t); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
  const even = (n) => Math.max(2, Math.round(n / 2) * 2);

  /* The output size: readable HD scales the short side to 1080 (never up) and caps the frame rate at 30. */
  const hdSize = (i) => { const k = Math.min(1, HD.short / Math.min(i.w, i.h)); return { w: even(i.w * k), h: even(i.h * k) }; };
  /* The bitrate for readable HD: 4 Mbps for a full 1080 phone screen, less for a smaller picture, and never more
     than the recording already uses (a small recording must not come out bigger). */
  const hdRate = (i) => {
    const sz = hdSize(i), src = Math.max(2e5, i.size * 8 / i.dur - (i.audio ? AUDIO : 0));
    return Math.round(Math.max(3e5, Math.min(HD.bitrate * Math.max(0.25, sz.w * sz.h / (1080 * 2340)), src * 0.85)));
  };
  const estimate = (i, q) => q === 'hd' ? i.dur * (hdRate(i) + (i.audio ? AUDIO : 0)) / 8 * 1.08 : i.size * 1.01;
  /* Worth compressing only when it saves at least a fifth; otherwise Original is as small and loses nothing. */
  const worth = (i) => estimate(i, 'hd') < i.size * 0.8;
  const minParts = (i, q) => Math.max(1, Math.ceil(estimate(i, q) / LIMIT));
  const names = (n) => Array.from({ length: n }, (_, k) => `screen_recording_${S.model}${n > 1 ? '_part' + (k + 1) : ''}.mp4`);

  async function probe(file) {
    const M = await load();
    const input = new M.Input({ source: new M.BlobSource(file), formats: M.ALL_FORMATS });
    const v = await input.getPrimaryVideoTrack();
    if (!v) throw new Error('This file has no video in it. Pick the screen recording from your phone.');
    const a = await input.getPrimaryAudioTrack();
    const dur = await input.computeDuration();
    let fps = 30; try { fps = (await v.computePacketStats(120)).averagePacketRate || 30; } catch (e) { /* keep 30 */ }
    return { input, size: file.size, dur, w: v.displayWidth, h: v.displayHeight, codec: v.codec || '?', fps, audio: !!a, decodable: await v.canDecode() };
  }

  /* Disk-backed storage for the parts (the origin private file system), so a phone never holds a whole
     part in memory. Older browsers without it keep the part in memory instead. */
  const opfs = async () => { try { return root.navigator.storage && root.navigator.storage.getDirectory ? await root.navigator.storage.getDirectory() : null; } catch (e) { return null; } };
  async function clearTmp() {
    const d = await opfs(); if (!d || !d.entries) return;
    try { for await (const [n] of d.entries()) if (n.indexOf(TMP) === 0) await d.removeEntry(n).catch(() => {}); } catch (e) { /* nothing to clear */ }
  }

  /* How many conversions run at once. Phones and small machines: one. Computers: two or three, which keeps the
     video chip (or the CPU cores) busy: about 1.5-2.5x faster on a graphics card. ?bench=1&k=N overrides it. */
  const BENCH = (() => { try { return new URLSearchParams(root.location.search); } catch (e) { return new URLSearchParams(''); } })();
  const workers = () => {
    if (BENCH.get('k')) return Math.max(1, Math.min(4, +BENCH.get('k') || 1));
    const nav = root.navigator, cores = nav.hardwareConcurrency || 2, mem = nav.deviceMemory || 8;
    if (/Android|iPhone|iPad|Mobile/i.test(nav.userAgent || '') || mem <= 4 || cores <= 4) return 1;
    return cores >= 12 ? 3 : 2;
  };

  /* A file in the origin private file system, written as a stream; in memory where that isn't available. */
  async function sink(M, dir, name) {
    let fh = null, target = null;
    if (dir) { try { fh = await dir.getFileHandle(TMP + name, { create: true }); target = fh.createWritable ? new M.StreamTarget(await fh.createWritable(), { chunked: true }) : null; } catch (e) { target = null; } }
    if (!target) { fh = null; target = new M.BufferTarget(); }
    return { target, fast: fh ? 'reserve' : 'in-memory', read: async () => fh ? fh.getFile() : new Blob([target.buffer], { type: 'video/mp4' }) };
  }

  /* One piece of the recording, from start to end seconds, converted into its own file. */
  /* At most 30 frames a second, by dropping frames that come too soon after the last one kept. Never adds frames:
     a phone records few frames while the screen is still (reading a chat, waiting for a reply), and a fixed
     30 fps would fill those moments with copies to encode (in a test, 300 frames instead of 64, 40% slower). */
  const capFps = () => { let last = -Infinity; return (s) => { if (s.timestamp - last < 1 / HD.fps - 0.004) return null; last = s.timestamp; return s; }; };

  async function convert(M, dir, video, job) {
    if (video) video = Object.assign({}, video, { process: capFps(), processedWidth: video.width, processedHeight: video.height });
    const out = await sink(M, dir, job.file);
    const input = new M.Input({ source: new M.BlobSource(S.file), formats: M.ALL_FORMATS });
    const output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: out.fast }), target: out.target });
    const conv = await M.Conversion.init({ input, output, trim: { start: job.start, end: job.end }, video, copy: video ? undefined : { boundaryPolicy: 'expand' }, showWarnings: false });
    if (!conv.isValid) throw new Error('This video can’t be converted in this browser. Try Chrome on a computer, or your phone’s browser.');
    S.convs.push(conv);
    conv.onProgress = (p) => { job.p = p; tick(); };
    await conv.execute();
    job.p = 1; tick();
    return { blob: await out.read(), lost: conv.discardedTracks.some((t) => t.track.type === 'audio') };
  }

  /* Pieces made side by side become one file again: their packets are copied in order, each piece's times moved
     on by the length of the pieces before it. Nothing is encoded again, so this takes seconds. Returns null when
     the pieces don't fit together (their encoder settings differ), and the caller makes the file in one go. */
  async function join(M, dir, name, pieces) {
    const ins = pieces.map((x) => new M.Input({ source: new M.BlobSource(x.blob), formats: M.ALL_FORMATS }));
    const vts = await Promise.all(ins.map((x) => x.getPrimaryVideoTrack()));
    const ats = await Promise.all(ins.map((x) => x.getPrimaryAudioTrack()));
    const vcf = await Promise.all(vts.map((t) => t.getDecoderConfig()));
    const bytes = (d) => !d ? null : ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : new Uint8Array(d);
    const same = (a, b) => { const x = bytes(a.description), y = bytes(b.description); return a.codec === b.codec && (!x || (y && x.length === y.length && x.every((v, i) => v === y[i]))); };
    const why = vcf.some((c) => !c) ? 'a piece has no video settings' : vcf.some((c) => !same(c, vcf[0])) ? `the pieces' video settings differ (${vcf.map((c) => c.codec).join(', ')})` : ats.some((t) => !t !== !ats[0]) ? 'a piece has no sound' : '';
    if (why) { console.warn('Video Splitter: pieces not joined, making the part in one go:', why); return null; }
    const count = async (ts) => (await Promise.all(ts.map((t) => t.computePacketStats()))).reduce((n, x) => n + x.packetCount, 0);
    const out = await sink(M, dir, name);
    const output = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: out.fast }), target: out.target });
    const vs = new M.EncodedVideoPacketSource(vts[0].codec);
    output.addVideoTrack(vs, { rotation: vts[0].rotation, maximumPacketCount: await count(vts) });
    let as = null, acf = null;
    if (ats[0]) { as = new M.EncodedAudioPacketSource(ats[0].codec); acf = await ats[0].getDecoderConfig(); output.addAudioTrack(as, { maximumPacketCount: await count(ats) }); }
    await output.start();
    let off = 0, vEnd = -Infinity, aEnd = -Infinity, firstV = true, firstA = true;
    for (let k = 0; k < pieces.length; k++) {
      for await (const pk of new M.EncodedPacketSink(vts[k]).packets()) {
        const t = pk.timestamp + off;
        if (t < vEnd - 1e-4 && pk.type !== 'key') continue;
        await vs.add(pk.clone({ timestamp: t }), firstV ? { decoderConfig: vcf[0] } : undefined); firstV = false; vEnd = Math.max(vEnd, t);
      }
      if (as) for await (const pk of new M.EncodedPacketSink(ats[k]).packets()) {
        const t = pk.timestamp + off;
        if (t < aEnd - 1e-4) continue; /* the sound copied around each cut overlaps the next piece by a few ms */
        await as.add(pk.clone({ timestamp: t }), firstA ? { decoderConfig: acf } : undefined); firstA = false; aEnd = t + pk.duration;
      }
      off += pieces[k].len;
    }
    await output.finalize();
    return out.read();
  }

  /* Speed and time left, from how many seconds of the recording are done against the time it has taken. */
  function tick() {
    const J = S.jobs; if (!J) return;
    S.parts && S.prog.forEach((_, k) => { const mine = J.filter((j) => j.part === k), len = mine.reduce((n, j) => n + j.len, 0); S.prog[k] = len ? mine.reduce((n, j) => n + j.p * j.len, 0) / len : 0; });
    const doneSec = J.reduce((n, j) => n + j.p * j.len, 0), el = (Date.now() - S.t0) / 1000;
    S.speed = el > 3 && doneSec > 0 ? doneSec / el : 0;
    S.left = S.speed ? (S.info.dur - doneSec) / S.speed : 0;
    S.prog.forEach((_, k) => paint(null, k));
    const e = S.host && BH.$('[data-vt-eta]', S.host);
    if (e) e.textContent = eta();
  }
  const mins = (s) => s < 90 ? Math.max(1, Math.round(s)) + ' s' : Math.round(s / 60) + ' min';
  const eta = () => !S.speed ? 'Starting…' : `${S.speed.toFixed(1)}× speed · about ${mins(S.left)} left` + (S.speed < 1 && S.quality === 'hd' && S.info.size < LIMIT ? '. This device is slow with video: “Original” is instant, and the file is already under 1 GB.' : '');

  async function run() {
    const M = await load(), i = S.info, n = S.parts, list = names(n);
    Object.assign(S, { busy: true, cancel: false, userCancel: false, done: [], err: '', prog: list.map(() => 0), convs: [], t0: Date.now(), speed: 0, left: 0, took: 0 });
    draw();
    let lock = null;
    try { lock = root.navigator.wakeLock ? await root.navigator.wakeLock.request('screen') : null; } catch (e) { lock = null; }
    try {
      await clearTmp();
      const dir = await opfs();
      let video;
      if (S.quality === 'hd') {
        if (!i.decodable) throw new Error(`This browser can’t read this video (${i.codec}). Pick “Original”, or open this page on your phone or in Chrome on Windows or Mac.`);
        const sz = hdSize(i);
        const rate = hdRate(i), codec = await M.getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9'], { width: sz.w, height: sz.h, bitrate: rate });
        if (!codec) throw new Error('This browser can’t make videos. Update Chrome (or Safari on iPhone) and try again.');
        video = { width: sz.w, height: sz.h, fit: 'contain', codec, quality: new M.Quality({ bitrate: rate, bitrateMode: 'variable' }) };
        if (BENCH.get('hw')) video.hardwareAcceleration = BENCH.get('hw');
      }
      /* The work: one job per part. With fewer parts than workers, a long part is made in pieces side by side
         and joined afterwards (only when re-encoding: "Original" copies and is already instant). */
      const K = workers(), per = video && n < K && i.dur / n > 60 ? Math.ceil(K / n) : 1;
      S.jobs = [];
      for (let k = 0; k < n; k++) {
        const a = i.dur * k / n, b = k === n - 1 ? i.dur : i.dur * (k + 1) / n;
        for (let s = 0; s < per; s++) {
          const start = a + (b - a) * s / per, end = s === per - 1 ? b : a + (b - a) * (s + 1) / per;
          S.jobs.push({ part: k, piece: s, start, end, len: end - start, p: 0, file: per > 1 ? `${list[k]}.piece${s}` : list[k] });
        }
      }
      S.workers = K;
      const pieces = list.map(() => []);
      const finish = async (k) => {
        let blob = pieces[k][0].blob, lost = pieces[k].some((x) => x.lost);
        if (per > 1) {
          blob = await join(M, dir, list[k], pieces[k].map((x, s) => ({ blob: x.blob, len: S.jobs.filter((j) => j.part === k)[s].len })));
          if (!blob) { /* pieces that don't fit together: make this part in one go */
            const whole = { part: k, start: i.dur * k / n, end: k === n - 1 ? i.dur : i.dur * (k + 1) / n, p: 0, file: list[k] };
            whole.len = whole.end - whole.start;
            S.jobs = S.jobs.filter((j) => j.part !== k).concat(whole);
            const r = await convert(M, dir, video, whole); blob = r.blob; lost = r.lost;
          }
          if (dir) for (let s = 0; s < per; s++) await dir.removeEntry(`${TMP}${list[k]}.piece${s}`).catch(() => {});
        }
        S.done[k] = { name: list[k], blob, url: URL.createObjectURL(blob), lost };
        draw();
      };
      let next = 0;
      const lane = async () => {
        while (next < S.jobs.length && !S.cancel) {
          const job = S.jobs[next++];
          const r = await convert(M, dir, video, job);
          pieces[job.part][job.piece || 0] = { blob: r.blob, lost: r.lost };
          if (pieces[job.part].filter(Boolean).length === per) await finish(job.part);
        }
      };
      await Promise.all(Array.from({ length: Math.min(K, S.jobs.length) }, lane)).catch((e) => { S.cancel = true; S.convs.forEach((c) => c.cancel().catch(() => {})); throw e; });
      S.took = (Date.now() - S.t0) / 1000;
    } catch (e) {
      if (!S.userCancel && !(e && e.name === 'ConversionCanceledError')) S.err = (e && e.message) || String(e);
    } finally {
      S.busy = false; S.convs = [];
      if (lock) lock.release().catch(() => {});
      if (S.cancel) { S.done.forEach((d) => d && URL.revokeObjectURL(d.url)); S.done = []; clearTmp(); }
      draw();
    }
  }

  async function saveAll(btn) {
    try {
      const dh = await root.showDirectoryPicker({ mode: 'readwrite' });
      btn.disabled = true;
      for (const d of S.done) { const w = await (await dh.getFileHandle(d.name, { create: true })).createWritable(); await d.blob.stream().pipeTo(w); }
      btn.innerHTML = I('ok', 16) + ' Saved';
    } catch (e) { btn.disabled = false; }
  }

  /* ---------- drawing ---------- */
  const seg = (attr, items, cur, minOk) => `<div class="fb-kinds" role="group">${items.map(([v, label, sub]) => {
    const off = minOk && !minOk(v);
    return `<button type="button" ${attr}="${esc(v)}" aria-pressed="${String(v) === String(cur)}"${off ? ' disabled' : ''}>${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  }).join('')}</div>`;

  function settings() {
    const i = S.info;
    if (!i) return '';
    const min = minParts(i, S.quality), each = estimate(i, S.quality) / S.parts, hd = hdSize(i);
    const counts = [...new Set([...COUNTS, min, S.parts])].sort((x, y) => x - y);
    return `
      <div class="fb-row"><h2>Which model?</h2>${seg('data-vt-model', MODELS, S.model)}</div>
      <div class="fb-row"><h2>Quality</h2>${seg('data-vt-q', [['hd', 'Readable HD', worth(i) ? `${hd.w}×${hd.h} · ~${mb(estimate(i, 'hd'))}` : 'Already small'], ['orig', 'Original', `${i.w}×${i.h} · ${mb(i.size)}`]], S.quality, (q) => q !== 'hd' || worth(i))}</div>
      <div class="fb-row"><h2>Parts</h2><div>${seg('data-vt-n', counts.map((c) => [c, String(c)]), S.parts, (c) => c >= min)}
        <label class="vt-custom">Other <input type="number" inputmode="numeric" min="${min}" max="50" value="${S.parts}" data-vt-custom aria-label="Number of parts"></label>
        <p class="muted vt-sum">${S.parts === 1 ? 'One file' : `${S.parts} parts`}, about ${time(i.dur / S.parts)} and ~${mb(each)} each.${min > 1 ? ` At least ${min}, to stay under 1 GB each.` : ''}</p></div></div>
      ${got() ? '' : `<div class="fb-row"><h2>File names</h2><ul class="vt-names">${names(S.parts).map((n) => `<li><code>${esc(n)}</code></li>`).join('')}</ul></div>`}`;
  }

  function results() {
    const rows = names(S.parts).map((n, k) => {
      const d = S.done[k], p = Math.round((S.prog[k] || 0) * 100);
      return `<li class="vt-part"><code>${esc(n)}</code>${d ? `<span class="muted">${mb(d.blob.size)}</span><a class="btn pri" href="${d.url}" download="${esc(d.name)}">${I('arrow', 16)} Download</a>${d.lost ? '<span class="vt-warn">No sound: this browser couldn’t keep it.</span>' : ''}`
        : `<div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i data-vt-bar="${k}" style="width:${p}%"></i></div><span class="muted" data-vt-pc="${k}">${S.busy ? p + '%' : ''}</span>`}</li>`;
    }).join('');
    const all = got() === S.parts && S.parts > 1 && root.showDirectoryPicker ? `<button class="btn" type="button" data-vt-saveall>${I('list', 16)} Save all to a folder</button>` : '';
    return `<ol class="vt-parts">${rows}</ol>${all}`;
  }

  /* Always draws into the page now on screen (S.host): a job keeps going if the CB looks at another page. */
  function draw() {
    const host = S.host;
    if (!host || !host.isConnected || !BH.$('#vt', host)) return;
    const i = S.info, started = S.busy || got();
    BH.$('#vt-body', host).innerHTML = `
      <div class="fb-row"><h2>Your recording</h2><div>
        <label class="btn${i ? '' : ' pri'} vt-pick">${I('record', 16)} ${i ? 'Pick another file' : 'Pick the recording'}<input type="file" accept="video/*,.mov,.mp4,.m4v,.webm,.mkv" data-vt-file hidden${S.busy ? ' disabled' : ''}></label>
        ${S.file && !i && !S.err ? '<p class="muted">Reading the file…</p>' : ''}
        ${i ? `<p class="vt-info"><b>${esc(S.file.name)}</b><br><span class="muted">${mb(i.size)} · ${time(i.dur)} · ${i.w}×${i.h} · ${esc(i.codec.toUpperCase())} · ${Math.round(i.fps)} fps</span></p><video class="vt-prev" src="${S.url}" controls playsinline preload="metadata"></video>` : ''}
      </div></div>
      ${S.busy ? '' : settings()}
      ${S.err ? `<div class="callout err" role="alert"><p>${esc(S.err)}</p></div>` : ''}
      ${started ? `<div class="fb-row"><h2>${S.busy ? 'Working…' : 'Your files'}</h2><div>${results()}${S.busy ? `<p class="vt-eta" data-vt-eta aria-live="polite">${esc(eta())}</p><p class="muted">Keep this tab open and the screen on.</p>` : S.took ? `<p class="muted">Done in ${mins(S.took)} (${(S.info.dur / S.took).toFixed(1)}× speed${S.workers > 1 ? `, ${S.workers} at a time` : ''}).</p>` : ''}</div></div>` : ''}
      <div class="fb-acts">${S.busy ? `<button class="btn" type="button" data-vt-cancel>${I('x', 16)} Cancel</button>` : i ? `<button class="btn pri" type="button" data-vt-go>${I('play', 16)} ${got() ? 'Make them again' : S.parts > 1 ? 'Compress and split' : 'Compress'}</button>` : ''}</div>`;
  }

  /* Progress without redrawing the whole page. */
  function paint(_, k) {
    const host = S.host; if (!host) return;
    const b = BH.$(`[data-vt-bar="${k}"]`, host), t = BH.$(`[data-vt-pc="${k}"]`, host), p = Math.round((S.prog[k] || 0) * 100);
    if (b) { b.style.width = p + '%'; b.parentNode.setAttribute('aria-valuenow', p); }
    if (t) t.textContent = p + '%';
  }

  async function pick(host, file) {
    if (S.url) URL.revokeObjectURL(S.url);
    S.done.forEach((d) => URL.revokeObjectURL(d.url));
    Object.assign(S, { file, info: null, url: URL.createObjectURL(file), done: [], err: '', prog: [] });
    draw(host);
    try {
      S.info = await probe(file);
      S.quality = worth(S.info) ? 'hd' : 'orig';
      S.parts = minParts(S.info, S.quality);
    } catch (e) { S.err = (e && e.message) || 'This file can’t be read. Pick the video file of your screen recording.'; }
    draw(host);
  }

  /* How it works: shown the first time the tool opens (remembered in this browser), and again from its button. */
  const TOUR = [
    ['record', 'Pick the recording', 'The screen recording from your phone.'],
    ['users', 'Choose the model', 'A, B or C. It names the files for you.'],
    ['cut', 'Compress and split', 'Readable HD keeps every word sharp. Each part stays under 1 GB.'],
    ['ok', 'Download every part', 'Upload them in order, in that model’s slot.']
  ];
  const tour = () => `<section class="vt-tour" id="vt-tour" aria-labelledby="vt-tour-h"><h2 id="vt-tour-h">How it works</h2>
    <ol>${TOUR.map(([ic, t, d], k) => `<li style="--i:${k}"><span class="vt-tour-ic">${I(ic, 22)}<i>${k + 1}</i></span><b>${esc(t)}</b><small>${esc(d)}</small></li>`).join('')}</ol>
    <p class="vt-tour-foot"><span class="muted">${I('ok', 15)} Everything happens on your device. Nothing is uploaded.</span><button class="btn pri" type="button" data-vt-tour-done>Got it</button></p></section>`;

  P.video = {
    title: 'Video Splitter & Compressor', nav: 'Video Splitter & Compressor', group: 'task', icon: 'cut',
    summary: 'Too big to upload? Make it smaller and split it into equal parts, named for the task. Nothing leaves your device.',
    render(host) {
      S.host = host;
      host.innerHTML = `<header class="ph"><span class="ph-ic">${I(this.icon, 28)}</span><div><h1>${esc(this.title)}</h1><p>${esc(this.summary)}</p></div></header>
        ${BH.state.pref.vtTour ? `<p class="vt-tour-open"><button class="btn" type="button" data-vt-tour>${I('help', 16)} How it works</button></p>` : tour()}
        <div class="callout warn"><p><strong>Never cut anything out.</strong> Compressing and splitting keep the whole recording. Upload every part, in order, in that model’s slot.</p></div>
        <section class="fb vt" id="vt"><div id="vt-body"></div></section>`;
      draw(host);
      if (!root.VideoEncoder && !root.VideoDecoder) BH.$('#vt-body', host).insertAdjacentHTML('afterbegin', '<div class="callout err"><p>This browser can’t edit videos. Open this page in Chrome (computer or Android) or Safari on an iPhone (iOS 16.4 or later).</p></div>');
      load().catch(() => {}); /* start loading while they pick the file */
      host.addEventListener('change', (e) => {
        const f = e.target.closest('[data-vt-file]');
        if (f && f.files && f.files[0]) pick(host, f.files[0]);
        const c = e.target.closest('[data-vt-custom]');
        if (c && S.info) { const v = Math.round(+c.value); S.parts = Math.min(50, Math.max(minParts(S.info, S.quality), v || 1)); draw(host); }
      });
      host.addEventListener('click', (e) => {
        const d = e.target.closest('[data-vt-tour-done]'), o = e.target.closest('[data-vt-tour]');
        if (d) { BH.state.pref.vtTour = 1; BH.save(); const el = BH.$('#vt-tour', host); el.outerHTML = `<p class="vt-tour-open"><button class="btn" type="button" data-vt-tour>${I('help', 16)} How it works</button></p>`; BH.$('[data-vt-tour]', host).focus(); return; }
        if (o) { o.parentNode.outerHTML = tour(); BH.$('[data-vt-tour-done]', host).focus(); return; }
        const t = e.target.closest('[data-vt-model],[data-vt-q],[data-vt-n],[data-vt-go],[data-vt-cancel],[data-vt-saveall]');
        if (!t || t.disabled) return;
        if (t.hasAttribute('data-vt-model')) { S.model = t.getAttribute('data-vt-model'); S.done = []; }
        else if (t.hasAttribute('data-vt-q')) { S.quality = t.getAttribute('data-vt-q'); S.parts = Math.max(S.parts, minParts(S.info, S.quality)); S.done = []; }
        else if (t.hasAttribute('data-vt-n')) { S.parts = +t.getAttribute('data-vt-n'); S.done = []; }
        else if (t.hasAttribute('data-vt-go')) { run(); return; }
        else if (t.hasAttribute('data-vt-cancel')) { S.cancel = S.userCancel = true; S.convs.forEach((c) => c.cancel().catch(() => {})); return; }
        else if (t.hasAttribute('data-vt-saveall')) { saveAll(t); return; }
        if (!S.busy) draw(host);
      });
    }
  };
})(window);
