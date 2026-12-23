/* Beekeeper Hub · MP4 and MOV files, for the Video splitter (src/splitter.js).
   split   A part is a small new header (where each picture and sound is) in front of the recording's own bytes. So it
           takes a moment whatever the size, the quality is untouched, every sound track stays, and it works in every
           browser. Cuts fall on key frames, where a video can start, and are chosen by size, not by time.
   shrink  Makes a smaller copy with the browser's own video tools (WebCodecs). The sound is copied, not converted.
   Nothing here touches the page or the network: the same code runs in the page, in a worker and in the tests. */
(function (root) {
  'use strict';

  /* Self-contained on purpose: the worker runs this function's own text. */
  const engine = () => {
    const EPS = 1e-6;                /* seconds: two times closer than this are the same time */
    const CLOCK = 90000;             /* ticks a second in the files made here */
    const fail = (code, more) => Object.assign(new Error(more || code), { code });

    /* ---------- reading ---------- */
    const view = async (blob, a, b) => new DataView(await blob.slice(a, b).arrayBuffer());
    const four = (d, o) => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3));
    const u64 = (d, o) => d.getUint32(o) * 4294967296 + d.getUint32(o + 4);
    const raw = (d, a, b) => new Uint8Array(d.buffer, d.byteOffset + a, b - a).slice();
    /* The boxes between two places of a view: what each is, where it starts, where its contents are. */
    const boxes = (d, a, b) => {
      const out = [];
      while (a + 8 <= b) {
        let size = d.getUint32(a), head = 8;
        if (size === 1 && a + 16 <= b) { size = u64(d, a + 8); head = 16; } else if (size === 0) size = b - a;
        if (size < head || a + size > b) break;
        out.push({ type: four(d, a + 4), at: a, in: a + head, end: a + size });
        a += size;
      }
      return out;
    };
    const kid = (d, box, ...path) => path.reduce((b, t) => b && boxes(d, b.in, b.end).find((x) => x.type === t), box);

    /* One picture or sound track, as plain lists: for each sample its place in the file, its size, when it is decoded,
       how much later it is shown, whether a video can start on it, and which description it uses. */
    function track(d, trak, movieScale, qt) {
      const mdia = kid(d, trak, 'mdia'), hdlr = mdia && kid(d, mdia, 'hdlr'), mdhd = mdia && kid(d, mdia, 'mdhd'), stbl = mdia && kid(d, mdia, 'minf', 'stbl'), tkhd = kid(d, trak, 'tkhd');
      const kind = hdlr ? four(d, hdlr.in + 8) : '';
      if ((kind !== 'vide' && kind !== 'soun') || !mdhd || !stbl || !tkhd) return null;
      const T = {}; boxes(d, stbl.in, stbl.end).forEach((b) => { T[b.type] = b; });
      const co = T.stco || T.co64;
      if (!T.stsd || !T.stts || !T.stsz || !T.stsc || !co) return null;
      const n = d.getUint32(T.stsz.in + 8), same = d.getUint32(T.stsz.in + 4);
      if (!n) return null;
      if (n > 2e7) throw fail('odd', 'too many samples');

      const size = new Uint32Array(n), off = new Float64Array(n), dts = new Float64Array(n + 1), desc = new Uint8Array(n);
      for (let i = 0; i < n; i++) size[i] = same || d.getUint32(T.stsz.in + 12 + i * 4);
      let i = 0, step = 0;
      for (let k = 0, c = d.getUint32(T.stts.in + 4), o = T.stts.in + 8; k < c && i < n; k++, o += 8) {
        step = d.getInt32(o + 4);
        for (let j = d.getUint32(o); j > 0 && i < n; j--, i++) dts[i + 1] = dts[i] + step;
      }
      for (; i < n; i++) dts[i + 1] = dts[i] + step;
      let cts = null, key = null;
      if (T.ctts) {
        cts = new Int32Array(n); i = 0;
        for (let k = 0, c = d.getUint32(T.ctts.in + 4), o = T.ctts.in + 8; k < c && i < n; k++, o += 8) { const v = d.getInt32(o + 4); for (let j = d.getUint32(o); j > 0 && i < n; j--) cts[i++] = v; }
      }
      if (T.stss) { key = new Uint8Array(n); for (let k = 0, c = d.getUint32(T.stss.in + 4); k < c; k++) { const s = d.getUint32(T.stss.in + 8 + k * 4); if (s >= 1 && s <= n) key[s - 1] = 1; } }
      /* Chunks: runs of samples that sit side by side in the file. */
      const chunks = d.getUint32(co.in + 4), wide = co.type === 'co64', runs = d.getUint32(T.stsc.in + 4);
      i = 0;
      for (let c = 1, r = 0; c <= chunks && i < n; c++) {
        while (r + 1 < runs && d.getUint32(T.stsc.in + 8 + (r + 1) * 12) <= c) r++;
        const e = T.stsc.in + 8 + r * 12;
        let o = wide ? u64(d, co.in + 8 + (c - 1) * 8) : d.getUint32(co.in + 8 + (c - 1) * 4);
        for (let j = d.getUint32(e + 4); j > 0 && i < n; j--, i++) { off[i] = o; o += size[i]; desc[i] = d.getUint32(e + 8) || 1; }
      }
      if (i < n) throw fail('odd', 'samples without a place');

      /* The edit list says when the track starts, and which stretch of it is shown. Phones write a simple one; a video
         stitched together from several pieces is not something to guess about. */
      const hv = d.getUint8(mdhd.in), scale = d.getUint32(mdhd.in + (hv ? 20 : 12)) || 1, elst = kid(d, trak, 'edts', 'elst');
      let lead = 0, media = 0, len = 0, on = false;
      if (elst) {
        const v1 = d.getUint8(elst.in), c = d.getUint32(elst.in + 4);
        for (let k = 0, o = elst.in + 8; k < c; k++, o += v1 ? 20 : 12) {
          const dur = v1 ? u64(d, o) : d.getUint32(o), mt = v1 ? d.getInt32(o + 8) * 4294967296 + d.getUint32(o + 12) : d.getInt32(o + 4);
          if (mt < 0) { if (on) { if (k < c - 1) throw fail('edited'); } else lead += dur; continue; }
          if (!on) { on = true; media = mt; len = dur; } else if (Math.abs(mt - media - len / movieScale * scale) <= scale / 10) len += dur; else throw fail('edited');
        }
      }
      const from = lead / movieScale, shift = from - media / scale;
      let last = 0; for (let k = Math.max(0, n - 64); k < n; k++) last = Math.max(last, dts[k + 1] + (cts ? cts[k] : 0));
      const until = last / scale + shift, v = d.getUint8(tkhd.in), w = v ? 12 : 0;
      const lang = d.getUint16(mdhd.in + (hv ? 32 : 20));
      return {
        kind, n, scale, shift, size, off, dts, cts, key, desc,
        a: from, b: len ? Math.min(until, from + len / movieScale) : until,
        stsd: raw(d, T.stsd.at, T.stsd.end), lang: lang >= 0x400 ? lang : 0x55C4,
        head: { flags: d.getUint32(tkhd.in) & 0xFFFFFF, layer: d.getUint16(tkhd.in + 32 + w), group: d.getUint16(tkhd.in + 34 + w), volume: d.getUint16(tkhd.in + 36 + w), shape: raw(d, tkhd.in + 40 + w, tkhd.in + 84 + w) },
        qt
      };
    }

    async function open(file) {
      let at = 0, moov = null, brand = '', media = false, bits = false, known = false;
      while (at + 8 <= file.size) {
        const h = await view(file, at, Math.min(at + 16, file.size)), type = four(h, 4);
        let size = h.getUint32(0);
        if (size === 1 && h.byteLength >= 16) size = u64(h, 8); else if (size === 0) size = file.size - at;
        if (size < 8 || !/^[\w© -]{4}$/.test(type)) break;
        if (type === 'ftyp') { known = true; brand = four(await view(file, at + 8, at + 12), 0); }
        if (type === 'mdat') { known = media = true; }
        if (type === 'moof') bits = true;
        if (type === 'moov') {
          if (at + size > file.size) throw fail('cut-short');
          if (size > 4e8) throw fail('odd', 'huge header');
          known = true; moov = await view(file, at, at + size);
        }
        at += size;
      }
      if (!moov) throw fail(known && (media || at > file.size) ? 'cut-short' : 'not-video');
      const top = boxes(moov, 0, moov.byteLength)[0], mvhd = kid(moov, top, 'mvhd');
      if (bits || kid(moov, top, 'mvex')) throw fail('pieces');
      if (!mvhd) throw fail('odd', 'no movie header');
      const v = moov.getUint8(mvhd.in), scale = moov.getUint32(mvhd.in + (v ? 20 : 12)) || 1, qt = brand === 'qt  ' || !brand;
      const made = v ? moov.getUint32(mvhd.in + 8) : moov.getUint32(mvhd.in + 4);
      const all = boxes(moov, top.in, top.end).filter((b) => b.type === 'trak').map((b) => track(moov, b, scale, qt)).filter(Boolean);
      const video = all.filter((t) => t.kind === 'vide').sort((x, y) => y.n - x.n)[0], sound = all.filter((t) => t.kind === 'soun');
      if (!video) throw fail('no-picture');
      for (const t of [video, ...sound]) for (let i = 0; i < t.n; i++) if (t.off[i] + t.size[i] > file.size) throw fail('cut-short');
      const m = finish({ file, made, tracks: [video, ...sound] });
      if (!(m.end > 0) || !m.frames) throw fail('odd', 'no length');
      return m;
    }
    /* What the page shows about a recording, worked out from its tracks. */
    function finish(m) {
      const v = m.tracks[0], d = new DataView(v.stsd.buffer, v.stsd.byteOffset, v.stsd.byteLength), e = 16;
      const r = new DataView(v.head.shape.buffer, v.head.shape.byteOffset, v.head.shape.byteLength);
      m.codec = four(d, e + 4); m.w = Math.round(r.getUint32(36) / 65536) || d.getUint16(e + 32); m.h = Math.round(r.getUint32(40) / 65536) || d.getUint16(e + 34);
      m.turned = r.getInt32(0) === 0 && r.getInt32(4) !== 0;     /* stored sideways, shown upright */
      m.start = 0; m.end = Math.max(...m.tracks.map((t) => t.b));
      m.frames = 0; for (let i = 0; i < v.n; i++) { const t = shown(v, i); if (t >= v.a - EPS && t < v.b - EPS) m.frames++; }
      m.bytes = m.tracks.reduce((s, t) => t.size.reduce((x, y) => x + y, s), 0);
      return m;
    }
    /* When a sample is shown, in seconds from the start of the recording. */
    const shown = (t, i) => (t.dts[i] + (t.cts ? t.cts[i] : 0)) / t.scale + t.shift;

    /* ---------- writing ---------- */
    const cat = (list) => { let n = 0; for (const x of list) n += x.length; const out = new Uint8Array(n); n = 0; for (const x of list) { out.set(x, n); n += x.length; } return out; };
    const w32 = (...v) => { const a = new Uint8Array(v.length * 4), d = new DataView(a.buffer); v.forEach((x, i) => d.setUint32(i * 4, x >>> 0)); return a; };
    const w16 = (...v) => { const a = new Uint8Array(v.length * 2), d = new DataView(a.buffer); v.forEach((x, i) => d.setUint16(i * 2, x)); return a; };
    const list32 = (a) => { const out = new Uint8Array(a.length * 4), d = new DataView(out.buffer); for (let i = 0; i < a.length; i++) d.setUint32(i * 4, a[i] >>> 0); return out; };
    const word = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
    const box = (type, ...kids) => { const body = cat(kids); return cat([w32(body.length + 8), word(type), body]); };
    const none = (n) => new Uint8Array(n);
    const UNIT = w32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

    /* A MOV describes its sound and colours in its own way. Written the MP4 way, the parts are MP4 files that play
       everywhere. Null when the sound has no MP4 form (then the parts stay MOV files). */
    function plain(t) {
      if (!t.qt) return t.stsd;
      const d = new DataView(t.stsd.buffer, t.stsd.byteOffset, t.stsd.byteLength), out = [];
      for (const e of boxes(d, 16, t.stsd.length)) {
        if (t.kind === 'soun') {
          const ver = d.getUint16(e.at + 16), more = e.at + 36 + (ver === 1 ? 16 : ver === 2 ? 36 : 0), esds = kid(d, { in: more, end: e.end }, 'esds') || kid(d, { in: more, end: e.end }, 'wave', 'esds');
          if (e.type !== 'mp4a' || !esds) return null;
          const ch = ver === 2 ? d.getUint32(e.at + 48) : d.getUint16(e.at + 24), hz = ver === 2 ? d.getFloat64(e.at + 40) : d.getUint32(e.at + 32) / 65536;
          out.push(box('mp4a', none(6), w16(1), none(8), w16(ch, 16, 0, 0), w32(hz < 65536 ? Math.round(hz) * 65536 : 0), raw(d, esds.at, esds.end)));
        } else {
          const kids = boxes(d, e.at + 86, e.end).filter((k) => !/^(fiel|gama)$/.test(k.type)).map((k) => (k.type === 'colr' && four(d, k.in) === 'nclc') ? box('colr', word('nclx'), raw(d, k.in + 4, k.in + 10), none(1)) : raw(d, k.at, k.end));
          out.push(box(e.type, raw(d, e.at + 8, e.at + 86), ...kids));
        }
      }
      return box('stsd', w32(0, out.length), ...out);
    }

    /* Runs of equal values, as [how many, value] pairs. */
    const packed = (get, n) => { const out = []; for (let i = 0; i < n; i++) { const v = get(i), k = out.length; if (k && out[k - 1] === v) out[k - 2]++; else out.push(1, v); } return out; };

    /* One file from chosen samples: [{ t: track, idx: sample numbers, lead, media, len }]. */
    function pack(file, made, list) {
      /* Which stretches of the recording hold these samples. Small gaps between them come along. */
      const runs = [];
      for (const { t, idx } of list) {
        let a = -1, b = -1;
        for (let k = 0; k < idx.length; k++) { const o = t.off[idx[k]], z = t.size[idx[k]]; if (!z) continue; if (o === b) b += z; else { if (a >= 0) runs.push([a, b]); a = o; b = o + z; } }
        if (a >= 0) runs.push([a, b]);
      }
      runs.sort((x, y) => x[0] - y[0]);
      const cuts = [];
      for (const r of runs) { const l = cuts[cuts.length - 1]; if (l && r[0] <= l[1] + 65536) l[1] = Math.max(l[1], r[1]); else cuts.push([r[0], r[1], 0]); }
      let body = 0; for (const c of cuts) { c[2] = body; body += c[1] - c[0]; }
      const moved = (o) => { let lo = 0, hi = cuts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cuts[m][0] <= o) lo = m; else hi = m - 1; } return o - cuts[lo][0] + cuts[lo][2]; };

      const wide = body > 4e9, isos = list.map((p) => plain(p.t)), iso = isos.every(Boolean);
      const traks = list.map(({ t, idx, lead, media, len }, id) => {
        const n = idx.length, V = t.kind === 'vide', at = [], per = [];
        for (let k = 0, held = 0; k < n; k++) {
          const i = idx[k], j = idx[k - 1];
          if (k && (per[per.length - 1][0] < 64 || held < 65536) && t.off[i] === t.off[j] + t.size[j] && t.desc[i] === t.desc[j]) { per[per.length - 1][0]++; held += t.size[i]; } else { at.push(moved(t.off[i])); per.push([1, t.desc[i]]); held = t.size[i]; }
        }
        const stsc = []; per.forEach((p, c) => { const k = stsc.length; if (!k || stsc[k - 2] !== p[0] || stsc[k - 1] !== p[1]) stsc.push(c + 1, p[0], p[1]); });
        const end = t.dts[idx[n - 1] + 1], stts = packed((k) => (k + 1 < n ? t.dts[idx[k + 1]] : end) - t.dts[idx[k]], n);
        const keys = []; if (t.key) for (let k = 0; k < n; k++) if (t.key[idx[k]]) keys.push(k + 1);
        const ctts = t.cts ? packed((k) => t.cts[idx[k]], n) : null, zero = !ctts || ctts.every((x, k) => !(k & 1) || !x);
        const ticks = (s) => Math.round(s * CLOCK), total = ticks(lead) + ticks(len);
        const edits = lead > EPS ? w32(0, 2, ticks(lead), -1, 0x10000, ticks(len), media, 0x10000) : w32(0, 1, ticks(len), media, 0x10000);
        const tables = [iso ? isos[id] : t.stsd, box('stts', w32(0, stts.length / 2), list32(stts))];
        if (!zero) tables.push(box('ctts', w32(ctts.some((x, k) => (k & 1) && x < 0) ? 0x1000000 : 0, ctts.length / 2), list32(ctts)));
        if (t.key && keys.length < n) tables.push(box('stss', w32(0, keys.length), list32(keys)));
        tables.push(box('stsc', w32(0, stsc.length / 3), list32(stsc)), box('stsz', w32(0, 0, n), list32(idx.map((i) => t.size[i]))));
        const spots = (base) => wide ? box('co64', w32(0, at.length), list32(at.flatMap((o) => [Math.floor((o + base) / 4294967296), (o + base) % 4294967296]))) : box('stco', w32(0, at.length), list32(at.map((o) => o + base)));
        return {
          total, write: (base) => box('trak',
            box('tkhd', w32(t.head.flags | 1, made, made, id + 1, 0, total, 0, 0), w16(t.head.layer, t.head.group, t.head.volume, 0), t.head.shape),
            box('edts', box('elst', edits)),
            box('mdia', box('mdhd', w32(0, made, made, t.scale, end - t.dts[idx[0]]), w16(t.lang, 0)), box('hdlr', w32(0, 0), word(t.kind), none(13)),
              box('minf', V ? box('vmhd', w32(1), none(8)) : box('smhd', w32(0), none(4)), box('dinf', box('dref', w32(0, 1), box('url ', w32(1)))), box('stbl', ...tables, spots(base)))))
        };
      });
      const long = Math.max(...traks.map((t) => t.total));
      const top = box('ftyp', word(iso ? 'isom' : 'qt  '), w32(512), word(iso ? 'isomiso2mp41' : 'qt  '));
      const moov = (base) => box('moov', box('mvhd', w32(0, made, made, CLOCK, long, 0x10000), w16(0x100), none(10), UNIT, none(24), w32(list.length + 1)), ...traks.map((t) => t.write(base)));
      const mdat = wide ? cat([w32(1), word('mdat'), w32(Math.floor((body + 16) / 4294967296), (body + 16) % 4294967296)]) : cat([w32(body + 8), word('mdat')]);
      const start = top.length + moov(0).length + mdat.length;
      return { type: iso ? 'mp4' : 'mov', blob: new Blob([top, moov(start), mdat, ...cuts.map((c) => file.slice(c[0], c[1]))], { type: iso ? 'video/mp4' : 'video/quicktime' }) };
    }

    /* ---------- splitting ---------- */
    /* The places a part can start: every key frame, with how many bytes of the recording come before it. */
    function starts(m) {
      if (m.starts) return m.starts;
      const [v, ...sound] = m.tracks, out = [], next = sound.map(() => 0);
      let before = 0, heard = 0;
      for (let i = 0; i < v.n; i++) {
        if (!v.key || v.key[i]) {
          const t = shown(v, i);
          sound.forEach((s, k) => { while (next[k] < s.n && shown(s, next[k]) < t - EPS) heard += s.size[next[k]++]; });
          if (t > v.a + EPS && t < v.b - EPS && (!out.length || t > out[out.length - 1].t)) out.push({ t, bytes: before + heard });
        }
        before += v.size[i];
      }
      return (m.starts = out);
    }
    /* The samples a part needs to show [s, e): from the key frame before it, and a little sound before it, which a
       player needs to begin cleanly and which the edit list hides. */
    function pick(t, s, e) {
      const idx = [];
      let first = 0;
      if (t.kind === 'vide') {
        for (let i = 0; i < t.n; i++) { if (t.key && !t.key[i]) continue; const x = shown(t, i); if (x <= s + EPS) first = i; else if (x > s + 1) break; }
        const t0 = shown(t, first); let last = first;
        for (let i = first; i < t.n; i++) { const x = shown(t, i); if (x < e - EPS) last = i; else if (i > last + 48) break; }
        for (let i = first; i <= last; i++) if (!(first && i > first && shown(t, i) < t0 - EPS)) idx.push(i);
      } else {
        let lo = 0, hi = t.n - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (shown(t, mid) <= s + EPS) lo = mid; else hi = mid - 1; }
        for (let i = Math.max(0, lo - 3); i < t.n && shown(t, i) < e - EPS; i++) idx.push(i);
      }
      return idx;
    }
    function part(m, from, to) {
      const list = [];
      for (const t of m.tracks) {
        const s = Math.max(from, t.a), e = Math.min(to, t.b);
        if (e - s < 1e-3) continue;
        const idx = pick(t, s, e);
        if (idx.length) list.push({ t, idx, lead: s - from, media: Math.max(0, Math.round((s - t.shift) * t.scale - t.dts[idx[0]])), len: e - s });
      }
      const f = pack(m.file, m.made, list), v = list[0];
      return { blob: f.blob, type: f.type, size: f.blob.size, from, to, ends: v.t.kind === 'vide' ? [v.idx[0], v.idx[v.idx.length - 1]] : null };
    }
    /* n parts of about the same size, or null when the recording has too few places to cut. */
    function split(m, n) {
      const at = starts(m), cuts = [];
      if (at.length < n - 1) return null;
      for (let k = 1, i = 0; k < n; k++, i++) {
        const want = m.bytes * k / n, last = at.length - (n - k);     /* leaves a place for each cut still to come */
        while (i < last && Math.abs(at[i + 1].bytes - want) <= Math.abs(at[i].bytes - want)) i++;
        cuts.push(at[i].t);
      }
      const t = [m.start, ...cuts, m.end];
      return t.slice(1).map((to, k) => part(m, t[k], to));
    }
    /* As few parts as keep each one under the limit. */
    function fewest(m, limit) {
      for (let n = Math.max(1, Math.ceil(m.bytes / limit)), tries = 0; tries < 40; n++, tries++) {
        const p = split(m, n);
        if (!p) return null;
        if (p.every((x) => x.size <= limit)) return p;
      }
      return null;
    }
    /* Reads the parts back: every picture is there once, the times add up, and each part's first and last picture are
       the recording's own, byte for byte. */
    async function check(m, parts) {
      const picture = async (x, i) => { const t = x.tracks[0]; return new Uint8Array(await x.file.slice(t.off[i], t.off[i] + t.size[i]).arrayBuffer()); };
      const same = (a, b) => { let i = a.length === b.length ? a.length : -1; while (i > 0 && a[i - 1] === b[i - 1]) i--; return i === 0; };
      let frames = 0, long = 0;
      for (const p of parts) {
        const q = await open(p.blob);
        frames += q.frames; long += q.end;
        if (!same(await picture(q, 0), await picture(m, p.ends[0])) || !same(await picture(q, q.tracks[0].n - 1), await picture(m, p.ends[1]))) return false;
        if (q.tracks.length !== m.tracks.filter((t) => Math.min(p.to, t.b) - Math.max(p.from, t.a) >= 1e-3).length) return false;
      }
      return frames === m.frames && Math.abs(long - m.end) < 0.05 * parts.length;
    }

    /* ---------- making it smaller ---------- */
    const UA = (typeof navigator === 'object' && navigator.userAgent) || '';
    const APPLE = /AppleWebKit/.test(UA) && !/Chrom|Android/.test(UA);     /* Safari, and every browser on an iPhone */
    const PHONE = /Android|iPhone|iPad|Mobi/.test(UA);

    /* What the browser's decoder needs to know, from the recording's own description of its picture. */
    function described(t) {
      const d = new DataView(t.stsd.buffer, t.stsd.byteOffset, t.stsd.byteLength), hex = (n) => n.toString(16).padStart(2, '0');
      return boxes(d, 16, t.stsd.length).map((e) => {
        const kids = boxes(d, e.at + 86, e.end), has = (x) => kids.find((k) => k.type === x), a = has('avcC'), h = has('hvcC'), o = has('av1C'), c = a || h || o;
        if (!c) return null;
        const b = (k) => d.getUint8(c.in + k);
        let codec;
        if (a) codec = 'avc1.' + hex(b(1)) + hex(b(2)) + hex(b(3));
        else if (h) {
          let flags = d.getUint32(c.in + 2), back = 0; for (let k = 0; k < 32; k++) { back = back * 2 + (flags & 1); flags >>>= 1; }
          const more = [6, 7, 8, 9, 10, 11].map(b); while (more.length && !more[more.length - 1]) more.pop();
          codec = ['hvc1', ['', 'A', 'B', 'C'][b(1) >> 6] + (b(1) & 31), back.toString(16).toUpperCase(), (b(1) & 32 ? 'H' : 'L') + b(12), ...more.map((x) => x.toString(16).toUpperCase())].join('.');
        } else codec = `av01.${b(1) >> 5}.${String(b(1) & 31).padStart(2, '0')}${b(2) >> 7 ? 'H' : 'M'}.${b(2) & 64 ? (b(2) & 32 ? '12' : '10') : '08'}`;
        return { codec, codedWidth: d.getUint16(e.at + 32), codedHeight: d.getUint16(e.at + 34), description: raw(d, c.in, c.end) };
      });
    }

    /* What the smaller copy will be. Its short side has o.side pixels at most, never more than the recording's, and both
       sides are even, as encoders ask. Its bits follow the encoders' usual rule: fewer points need fewer bits, but not in
       proportion (to the power of 0.75). And it takes three quarters of the recording's own bits at most. */
    function smaller(m, o) {
      const side = Math.min(m.w, m.h), by = side > o.side ? o.side / side : 1, [w, h] = [m.w, m.h].map((x) => 2 * Math.max(1, Math.round(x * by / 2)));
      let sound = 0; for (const t of m.tracks.slice(1)) for (const x of t.size) sound += x;
      const uses = (m.bytes - sound) * 8 / m.end, rate = Math.round(Math.min(uses * 0.75, o.bits * (w * h / (1080 * 1920)) ** 0.75));
      return { w, h, rate, bytes: Math.round(m.end * rate / 8 + sound) };
    }
    async function encoding(to, o, hard) {
      const mb = Math.ceil(to.w / 16) * Math.ceil(to.h / 16), level = mb <= 3600 ? '1f' : mb <= 5120 ? '20' : mb <= 8192 ? '28' : mb <= 8704 ? '2a' : mb <= 22080 ? '32' : '33';
      /* Safari's encoder can stall on the other profiles, so it starts with the plainest one. */
      for (const kind of APPLE ? ['4240', '4d00', '6400'] : ['6400', '4d00', '42e0']) {
        const c = { codec: 'avc1.' + kind + level, width: to.w, height: to.h, bitrate: to.rate, framerate: o.fps, bitrateMode: 'variable', latencyMode: 'quality', avc: { format: 'avc' }, hardwareAcceleration: hard };
        try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) { /* not this one */ }
      }
      return null;
    }
    async function decoding(m, hard) {
      const list = described(m.tracks[0]);
      for (const c of list) { try { if (!c || !(await VideoDecoder.isConfigSupported(Object.assign(c, { hardwareAcceleration: hard }))).supported) return null; } catch (e) { return null; } }
      return list;
    }
    /* Can this browser do it, and is it worth doing? why: tools, picture (it can't read this kind of video), small (it
       wouldn't save much more than a quarter; o.any asks for a copy all the same). */
    async function able(m, o) {
      const to = smaller(m, o), no = (why) => ({ ok: false, why, ...to });
      if (to.bytes > m.bytes * 0.745 && !o.any) return no('small');
      /* Firefox says yes and then writes broken files, so it isn't offered there. */
      if (typeof VideoEncoder !== 'function' || typeof VideoDecoder !== 'function' || typeof OffscreenCanvas !== 'function' || /Firefox/.test(UA)) return no('tools');
      if (!(await encoding(to, o, 'no-preference'))) return no('tools');
      if (!(await decoding(m, 'no-preference'))) return no('picture');
      return { ok: true, ...to };
    }

    /* Reads samples a few megabytes at a time, not one by one. */
    function reader(file) {
      const SIZE = 4194304, held = new Map();
      const block = (k) => {
        if (!held.has(k)) { held.set(k, file.slice(k * SIZE, (k + 1) * SIZE).arrayBuffer().then((b) => new Uint8Array(b))); if (held.size > 6) held.delete(held.keys().next().value); }
        return held.get(k);
      };
      return async (at, size) => {
        const a = Math.floor(at / SIZE), b = Math.floor((at + Math.max(1, size) - 1) / SIZE), out = [];
        for (let k = a; k <= b; k++) { const x = await block(k), from = Math.max(0, at - k * SIZE); out.push(x.subarray(from, Math.min(x.length, at + size - k * SIZE))); }
        return out.length === 1 ? out[0] : cat(out);
      };
    }
    /* Where the smaller copy is written: the browser's own disk space (a phone can't hold a long video in memory), or
       memory where there is none. */
    async function store(name, need) {
      let put, end, quit = () => {};
      try {
        const room = navigator.storage.estimate ? await navigator.storage.estimate() : null;
        if (room && room.quota - room.usage < need * 1.3) throw 0;
        const fh = await (await navigator.storage.getDirectory()).getFileHandle(name, { create: true }), h = await fh.createSyncAccessHandle();
        h.truncate(0);
        let at = 0;
        put = (u) => { let n = 0; try { n = h.write(u, { at }); } catch (e) { n = 0; } if (n !== u.length) throw fail('space'); at += n; };
        end = async () => { h.flush(); h.close(); return fh.getFile(); };
        quit = () => { try { h.close(); } catch (e) { /* closed already */ } };
      } catch (e) {
        if (e && e.code === 'space') throw e;
        const bits = []; name = ''; put = (u) => { bits.push(new Blob([u])); }; end = async () => new Blob(bits);
      }
      const SIZE = 1048576, buf = new Uint8Array(SIZE); let n = 0, total = 0;
      const flush = () => { if (n) put(buf.subarray(0, n)); n = 0; };
      return {
        name,
        write(u) { const at = total; total += u.length; if (u.length > SIZE - n) flush(); if (u.length > SIZE) put(u); else { buf.set(u, n); n += u.length; } return at; },
        end: () => { flush(); return end(); },
        quit: () => quit()
      };
    }

    async function shrink(m, o) {
      for (const hard of ['no-preference', 'prefer-software']) {
        try { return await once(m, o, hard); } catch (e) { if (hard === 'prefer-software' || (e && /^(space|stopped|tools|picture)$/.test(e.code))) throw e; }
      }
    }
    async function once(m, o, hard) {
      const v = m.tracks[0], to = smaller(m, o), into = await encoding(to, o, hard) || await encoding(to, o, 'no-preference'), from = await decoding(m, hard) || await decoding(m, 'no-preference');
      if (!into) throw fail('tools');
      if (!from) throw fail('picture');
      const sink = await store(o.name || 'splitter-copy', to.bytes), read = reader(m.file);
      let broke = null, alive = Date.now(), seen = alive, wake = null, said = 0, done = 0;
      const ping = () => { alive = Date.now(); if (wake) { const w = wake; wake = null; w(); } };
      /* Stuck: nothing for 45 seconds. A gap in our own clock is a phone that slept, which starts the count again. */
      const well = () => {
        const now = Date.now(); if (now - seen > 5000) alive = now; seen = now;
        if (broke) throw broke;
        if (o.stopped && o.stopped()) throw fail('stopped');
        if (now - alive > 45000) throw fail('stuck');
      };
      const pause = () => new Promise((ok) => { wake = ok; setTimeout(ok, 200); });
      const all = async (work) => { let over = false, bad = null; work.then(() => { over = true; ping(); }, (e) => { over = true; bad = e; ping(); }); while (!over) { well(); await pause(); } if (bad) throw broke || bad; };

      /* The new picture track, as the encoder hands it over. */
      const got = { us: [], size: [], off: [], key: [], desc: [] }, entries = []; let last = null;
      const enc = new VideoEncoder({
        error: (e) => { broke = broke || e; ping(); },
        output: (c, meta) => {
          try {
            const dc = meta && meta.decoderConfig;
            if (dc && dc.description) {
              const D = dc.description, b = new Uint8Array(D.byteLength); b.set(new Uint8Array(D.buffer || D, D.byteOffset || 0, D.byteLength));
              if (!last || last.length !== b.length || b.some((x, i) => x !== last[i])) { last = b; entries.push(entry(to, b, dc.colorSpace)); }
            }
            const b = new Uint8Array(c.byteLength); c.copyTo(b);
            got.us.push(c.timestamp); got.size.push(b.length); got.key.push(c.type === 'key' ? 1 : 0); got.desc.push(Math.max(1, entries.length)); got.off.push(sink.write(b));
            done = Math.max(done, c.timestamp / 1e6);
            if (o.on && Date.now() - said > 150) { said = Date.now(); o.on(Math.min(1, done / m.end)); }
          } catch (e) { broke = broke || e; }
          ping();
        }
      });
      enc.configure(into);

      /* Pictures come back from the decoder one by one, in viewing order, then go to the encoder. Time earns them: o.fps for
         every second, each one kept uses one up, and hardly any are saved up. So a fast recording thins out evenly, and a
         slow one keeps every picture it has. */
      const idx = pick(v, v.a, v.b), us = (i) => Math.round(shown(v, i) * 1e6), due = idx.map(us).sort((a, b) => a - b);
      const canvas = new OffscreenCanvas(to.w, to.h), pen = canvas.getContext('2d', { alpha: false }), waiting = [];
      pen.imageSmoothingQuality = 'high';
      let next = 0, key = -1, credit = 1, was = v.a;
      const earned = (t) => { credit = Math.min(1.25, credit + Math.max(0, t - was) * o.fps); was = t; if (credit < 0.7) return false; credit -= 1; return true; };
      const give = (f) => {
        const t = f.timestamp / 1e6;
        try {
          if (!broke && t >= v.a - 1e-5 && t < v.b - 1e-5 && earned(t)) {
            const fresh = key < 0 || t - key >= 5; if (fresh) key = t;
            /* The encoder resizes an ordinary picture itself, which keeps its colours as they are. Safari, phones and HDR
               pictures go through a canvas, where the result is the same everywhere. */
            if (/^(I420|NV12)$/.test(f.format || '') && !PHONE && (!APPLE || (f.displayWidth === to.w && f.displayHeight === to.h))) enc.encode(f, { keyFrame: fresh });
            else { pen.drawImage(f, 0, 0, to.w, to.h); const g = new VideoFrame(canvas, { timestamp: f.timestamp, alpha: 'discard' }); enc.encode(g, { keyFrame: fresh }); g.close(); }
          }
        } catch (e) { broke = broke || e; } finally { f.close(); }
      };
      const dec = new VideoDecoder({
        error: (e) => { broke = broke || e; ping(); },
        output: (f) => {
          let k = waiting.length; while (k && waiting[k - 1].timestamp > f.timestamp) k--;
          waiting.splice(k, 0, f);
          while (waiting.length && (next >= due.length || waiting[0].timestamp <= due[next] || waiting.length > 4)) { while (next < due.length && due[next] <= waiting[0].timestamp) next++; give(waiting.shift()); }
          ping();
        }
      });
      enc.ondequeue = dec.ondequeue = ping;

      /* The sound goes in beside the picture, untouched. */
      const sound = m.tracks.slice(1).map((t) => ({ t, at: 0, off: new Float64Array(t.n) }));
      const hear = async (until) => { for (const s of sound) for (; s.at < s.t.n && (until === Infinity || shown(s.t, s.at) <= until); s.at++) s.off[s.at] = sink.write(await read(s.t.off[s.at], s.t.size[s.at])); };

      try {
        const room = PHONE ? 3 : 8; let using = 0, heard = 0;
        for (const i of idx) {
          well();
          while (dec.decodeQueueSize > room || enc.encodeQueueSize > room) { await pause(); well(); }
          if (v.desc[i] !== using) { if (using) await all(dec.flush()); using = v.desc[i]; dec.configure(from[using - 1] || from[0]); }
          dec.decode(new EncodedVideoChunk({ type: !v.key || v.key[i] ? 'key' : 'delta', timestamp: us(i), data: await read(v.off[i], v.size[i]) }));
          if (done > heard + 0.5) { heard = done; await hear(done); }
        }
        await all(dec.flush());
        while (waiting.length) give(waiting.shift());
        await all(enc.flush());
        await hear(Infinity);
        well();
      } catch (e) { sink.quit(); throw broke || e; } finally {
        waiting.forEach((f) => f.close());
        for (const c of [dec, enc]) { try { if (c.state !== 'closed') c.close(); } catch (e) { /* closed already */ } }
      }
      if (!got.us.length || !entries.length) { sink.quit(); throw fail('odd', 'nothing came out'); }

      /* When each picture is decoded and shown. The two differ only if the encoder reorders pictures. */
      const n = got.us.length, at = got.us.map((u) => Math.round(u * CLOCK / 1e6)), order = [...at].sort((a, b) => a - b), late = order.reduce((x, t, i) => Math.max(x, t - at[i]), 0), dts = new Float64Array(n + 1);
      for (let i = 0; i < n; i++) dts[i] = order[i] - order[0];
      dts[n] = Math.max(dts[n - 1] + 1, Math.round(v.b * CLOCK) - order[0]);
      const shape = v.head.shape.slice(); shape.set(w32(to.w * 65536, to.h * 65536), 36);
      const picture = {
        kind: 'vide', n, scale: CLOCK, shift: (order[0] - late) / CLOCK, size: Uint32Array.from(got.size), off: Float64Array.from(got.off), dts,
        cts: late ? Int32Array.from(at, (t, i) => t - order[i] + late) : null, key: Uint8Array.from(got.key), desc: Uint8Array.from(got.desc),
        a: order[0] / CLOCK, b: v.b, stsd: box('stsd', w32(0, entries.length), ...entries), lang: v.lang, head: { ...v.head, shape }, qt: false
      };
      return { ...finish({ file: await sink.end(), made: m.made, tracks: [picture, ...sound.map((s) => ({ ...s.t, off: s.off }))] }), name: sink.name };
    }
    /* The new picture's own description: its size, the decoder's settings, and its colours. */
    function entry(to, conf, c) {
      const P = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 }, T = { bt709: 1, smpte170m: 6, linear: 8, 'iec61966-2-1': 13, pq: 16, hlg: 18 }, M = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, 'bt2020-ncl': 9 };
      const colour = c && c.primaries && c.matrix ? [box('colr', word('nclx'), w16(P[c.primaries] || 2, T[c.transfer] || 2, c.matrix in M ? M[c.matrix] : 2), Uint8Array.of(c.fullRange ? 128 : 0))] : [];
      return box('avc1', none(6), w16(1), none(16), w16(to.w, to.h), w32(0x480000, 0x480000, 0), w16(1), none(32), w16(0x18, 0xFFFF), box('avcC', conf), ...colour);
    }

    /* The worker's side: a recording comes in, progress and the smaller copy go out. */
    function serve(self) {
      self.onmessage = async (e) => {
        try { self.postMessage({ done: await shrink(await open(e.data.file), { ...e.data.o, on: (p) => self.postMessage({ p }) }) }); }
        catch (x) { self.postMessage({ fail: (x && x.code && String(x.code)) || 'broke', more: String((x && x.message) || x) }); }
      };
      self.postMessage({ ready: true });
    }

    return { open, split, fewest, check, able, shrink, serve };
  };

  root.BH.mp4 = engine();
  root.BH.mp4.source = engine.toString();
})(window);
