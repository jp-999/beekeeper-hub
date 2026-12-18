/* Beekeeper Hub · illustrations: the animated hero, phone mock-ups, model cards and the
   "is this task yours?" diagram. All drawn in SVG and HTML, so they stay sharp and themeable. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon;
  const A = BH.art = {};

  /* A pointy-top hexagon. */
  const hex = (cx, cy, r) => {
    const p = [];
    for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 90); p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    return `<polygon points="${p.join(' ')}"/>`;
  };
  const star = (x, y, s, cls, delay) => `<path class="${cls}" style="transition-delay:${delay}ms" transform="translate(${x} ${y}) scale(${s / 24})" d="M12 2.2l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/>`;
  const bar = (x, y, w, fill, op) => `<rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="${fill}"${op ? ` opacity="${op}"` : ''}/>`;

  /* ---------- the hero: a task on a phone, rated, scored and checked ---------- */
  A.hero = () => {
    const comb = [[70, 70, 30], [122, 100, 30], [70, 130, 30], [530, 360, 30], [478, 390, 30], [530, 420, 30], [560, 70, 22], [40, 420, 22]].map((h) => hex(...h)).join('');
    const cells = [[122, 100, 26, .55], [530, 360, 26, .7], [70, 130, 26, .3]].map(([x, y, r, o]) => `<g opacity="${o}">${hex(x, y, r)}</g>`).join('');
    return `<svg class="hero-art" viewBox="0 0 600 470" role="img" aria-label="A Beekeeper task on a phone: the chat, the rating, the rubric and the check before you submit">
      <defs>
        <linearGradient id="ha-honey" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCD34D"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>
        <linearGradient id="ha-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3A2E14"/><stop offset="1" stop-color="#120D05"/></linearGradient>
        <radialGradient id="ha-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F59E0B" stop-opacity=".32"/><stop offset="1" stop-color="#F59E0B" stop-opacity="0"/></radialGradient>
        <filter id="ha-shadow" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#000" flood-opacity=".32"/></filter>
        <filter id="ha-soft" x="-20%" y="-30%" width="140%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#000" flood-opacity=".2"/></filter>
      </defs>
      <ellipse cx="300" cy="240" rx="260" ry="215" fill="url(#ha-glow)"/>
      <g class="ha-comb" fill="none" stroke="#F59E0B" stroke-opacity=".28" stroke-width="2">${comb}</g>
      <g fill="url(#ha-honey)">${cells}</g>

      <g filter="url(#ha-shadow)">
        <rect x="212" y="30" width="176" height="410" rx="34" fill="url(#ha-frame)"/>
        <rect x="222" y="40" width="156" height="390" rx="26" fill="#FFFBF2"/>
      </g>
      <rect x="273" y="48" width="54" height="13" rx="6.5" fill="#120D05"/>
      <g><rect x="232" y="66" width="46" height="17" rx="8.5" fill="#FEE2E2"/><circle class="ha-rec" cx="242" cy="74.5" r="4" fill="#DC2626"/><text x="250" y="78.5" font-size="9" font-weight="800" fill="#B91C1C" font-family="system-ui,sans-serif">REC</text></g>
      <path d="M362 68a7.5 7.5 0 1 0 6 11.5a6 6 0 0 1-6-11.5z" fill="#7C6B47"/>
      <circle cx="246" cy="102" r="11" fill="#4F86B4"/><text x="246" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">A</text>
      <text x="263" y="101" font-size="11" font-weight="800" fill="#22180A" font-family="system-ui,sans-serif">Agent Gemini</text>
      <text x="263" y="113" font-size="8.5" fill="#7C6B47" font-family="system-ui,sans-serif">Gemini (New)</text>
      <rect x="232" y="124" width="136" height="1" fill="#E9DFC8"/>

      <g class="ha-step ha-b1"><rect x="284" y="136" width="82" height="40" rx="14" fill="url(#ha-honey)"/>${bar(295, 147, 60, '#fff', '.9')}${bar(295, 159, 40, '#fff', '.9')}</g>
      <g class="ha-step ha-typing"><rect x="234" y="188" width="48" height="24" rx="12" fill="#EFE6D2"/><g class="ha-dots" fill="#A6956D"><circle cx="249" cy="200" r="3"/><circle cx="258" cy="200" r="3"/><circle cx="267" cy="200" r="3"/></g></g>
      <g class="ha-step ha-b2"><rect x="234" y="188" width="112" height="52" rx="14" fill="#EFE6D2"/>${bar(245, 199, 88, '#A6956D', '.55')}${bar(245, 211, 74, '#A6956D', '.55')}${bar(245, 223, 52, '#A6956D', '.55')}</g>
      <g class="ha-step ha-b3"><rect x="300" y="250" width="66" height="28" rx="12" fill="url(#ha-honey)"/>${bar(311, 261, 44, '#fff', '.9')}</g>
      <g class="ha-step ha-b4"><rect x="234" y="288" width="120" height="62" rx="14" fill="#EFE6D2"/><rect x="244" y="298" width="100" height="27" rx="8" fill="#fff" stroke="#E2D3AE"/><rect x="250" y="303" width="12" height="16" rx="2.5" fill="#4F86B4"/><text x="268" y="315" font-size="9" font-weight="700" fill="#22180A" font-family="system-ui,sans-serif">Draft saved</text>${bar(245, 334, 70, '#A6956D', '.55')}</g>
      <rect x="232" y="398" width="136" height="24" rx="12" fill="#F3EAD7"/><circle cx="356" cy="410" r="9" fill="#F59E0B"/><path d="M352 410h8m-3-3 3 3-3 3" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>

      <g transform="translate(26 120)"><g class="ha-float"><g class="ha-step ha-c1" filter="url(#ha-soft)">
        <rect width="170" height="78" rx="16" fill="#fff"/>
        <text x="16" y="25" font-size="10.5" font-weight="800" fill="#4A3D24" font-family="system-ui,sans-serif">Overall satisfaction</text>
        <g fill="#EFE6D2">${[0, 1, 2, 3, 4].map((i) => star(14 + i * 25, 34, 21, 'ha-star' + (i < 4 ? ' on' : ''), 120 * i)).join('')}</g>
        <text x="16" y="70" font-size="8.5" font-weight="700" fill="#8A5A00" font-family="system-ui,sans-serif">4 · Somewhat satisfied</text>
      </g></g></g>

      <g transform="translate(406 118)"><g class="ha-float d2"><g class="ha-step ha-c2" filter="url(#ha-soft)">
        <rect width="172" height="116" rx="16" fill="#fff"/>
        <text x="16" y="25" font-size="10.5" font-weight="800" fill="#4A3D24" font-family="system-ui,sans-serif">Rubric</text>
        ${[['Yes', '#DCFCE7', '#15803D', 60], ['Yes', '#DCFCE7', '#15803D', 74], ['No', '#FEE2E2', '#B91C1C', 52]].map(([v, bg, fg, w], i) => `<g class="ha-row" style="transition-delay:${180 * i}ms"><rect x="16" y="${42 + i * 24}" width="${w}" height="7" rx="3.5" fill="#E2D3AE"/><rect x="112" y="${36 + i * 24}" width="44" height="19" rx="9.5" fill="${bg}"/><text x="134" y="${49 + i * 24}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${fg}" font-family="system-ui,sans-serif">${v}</text></g>`).join('')}
      </g></g></g>

      <g transform="translate(30 312)"><g class="ha-float d3"><g class="ha-step ha-c3" filter="url(#ha-soft)">
        <rect width="176" height="66" rx="16" fill="#fff"/>
        <circle cx="28" cy="33" r="11" fill="none" stroke="#137A3F" stroke-width="2"/><path d="M17 33h22M28 22c3.4 3.2 4.8 7 4.8 11s-1.4 7.8-4.8 11c-3.4-3.2-4.8-7-4.8-11s1.4-7.8 4.8-11z" fill="none" stroke="#137A3F" stroke-width="1.6"/>
        <text x="48" y="28" font-size="10.5" font-weight="800" fill="#4A3D24" font-family="system-ui,sans-serif">Country fit</text>
        <rect x="48" y="36" width="114" height="19" rx="9.5" fill="#DCFCE7"/><text x="56" y="49" font-size="9" font-weight="800" fill="#15803D" font-family="system-ui,sans-serif">1 · Fully tailored</text>
      </g></g></g>

      <g transform="translate(398 326)"><g class="ha-step ha-badge" filter="url(#ha-soft)">
        <rect width="180" height="50" rx="25" fill="#16A34A"/>
        <circle cx="26" cy="25" r="14" fill="#fff" fill-opacity=".22"/><path d="m19.5 25.5 4.6 4.6 8.6-9.2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="48" y="30" font-size="13.5" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">Ready to submit</text>
      </g></g>

      <g class="ha-bee">
        <animateMotion dur="16s" repeatCount="indefinite" rotate="auto" path="M70 250 C70 120 160 20 300 18 C450 16 560 110 560 230 C560 340 470 452 330 456 C180 460 70 380 70 250 Z"/>
        <g transform="translate(-13 -11)">
          <ellipse cx="9" cy="5" rx="7" ry="4.6" fill="#fff" fill-opacity=".85" stroke="#C98A1C" stroke-width="1" transform="rotate(-22 9 5)"/>
          <ellipse cx="16" cy="4.5" rx="6.5" ry="4.2" fill="#fff" fill-opacity=".7" stroke="#C98A1C" stroke-width="1" transform="rotate(18 16 4.5)"/>
          <ellipse cx="13" cy="13" rx="11" ry="8" fill="#F2B33D"/>
          <path d="M8 6.5c-1.4 2.4-1.7 5-1 7.6M13.4 5.6c-1.4 2.6-1.7 5.6-.9 8.4" stroke="#2B2214" stroke-width="2.8" fill="none" stroke-linecap="round"/>
          <circle cx="21.5" cy="11.5" r="2" fill="#2B2214"/>
        </g>
      </g>
    </svg>`;
  };

  /* A bee, facing right. Its wings beat and it hovers (see .bee in the styles). beeG() is the drawing
     alone, for use inside another SVG. */
  A.beeG = () => `<g class="bee-b"><g class="bee-w"><ellipse cx="26" cy="16" rx="11" ry="7" transform="rotate(-25 26 16)"/></g><g class="bee-w w2"><ellipse cx="38" cy="14" rx="10" ry="6.5" transform="rotate(20 38 14)"/></g><ellipse cx="32" cy="34" rx="17" ry="13" fill="#F2B33D"/><path d="M24 22.5c-2 3.6-2.6 7.6-1.6 11.5.9 3.6 2.8 6.6 5.3 8.6M33 21.2c-2.1 4-2.6 8.6-1.4 13 .9 3.3 2.7 6 5.1 7.8" stroke="#2B2214" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="45" cy="30" r="3" fill="#2B2214"/><circle cx="46" cy="29" r="1" fill="#FFF8E6"/><path d="M15.5 36.5 10 39" stroke="#2B2214" stroke-width="2.4" stroke-linecap="round"/></g>`;
  A.bee = (cls) => `<svg class="bee${cls ? ' ' + cls : ''}" viewBox="0 0 64 56" aria-hidden="true" focusable="false">${A.beeG()}</svg>`;

  /* ---------- Play the user: the task as a race ----------
     Seven icons, each a 32 by 32 drawing: the start flag (Turn 1), a milestone flag (a next step), the
     length marker (the turn count), the goal flag, the backpack (attachments), the parcel (artifacts)
     and the pit-stop sign (tools and connectors). ri() is the drawing alone, for use inside another SVG. */
  const pole = '<path class="ri-s" d="M9 4v25"/><path class="ri-s" d="M5 29h8"/>';
  A.ri = (k, n) => ({
    start: `${pole}<path class="ri-f" d="M10 5l16 6.5-16 6.5z"/>`,
    step: `${pole}<path class="ri-f" d="M10 5h15v11h-15z"/>${n ? `<text class="ri-n" x="17.5" y="14" text-anchor="middle">${esc(n)}</text>` : ''}`,
    goal: `${pole}<path class="ri-ink" d="M10 5h16v12h-16z"/><path class="ri-paper" d="M14 5h4v4h-4zM22 5h4v4h-4zM10 9h4v4h-4zM18 9h4v4h-4zM14 13h4v4h-4zM22 13h4v4h-4z"/><path class="ri-s ri-thin" d="M10 5h16v12h-16z"/>`,
    length: '<path class="ri-s ri-acc" d="M4 16h24M4 10v12M28 10v12"/><path class="ri-s ri-thin ri-acc" d="M10 13v6M16 13v6M22 13v6"/>',
    pack: '<path class="ri-paper ri-s ri-thin" d="M18 3h7l2 2v9h-9z"/><path class="ri-s ri-thin" d="M12 10V8a4 4 0 0 1 8 0v2"/><rect class="ri-o ri-s" x="7" y="10" width="18" height="18" rx="5"/><rect class="ri-paper ri-s ri-thin" x="11" y="18" width="10" height="6" rx="2"/>',
    parcel: '<path class="ri-s ri-thin" d="M16 11c-5-8-9-1-2 0M16 11c5-8 9-1 2 0"/><rect class="ri-o ri-s" x="6" y="11" width="20" height="16" rx="2"/><path class="ri-s ri-thin" d="M16 11v16M6 17h20"/>',
    pit: '<path class="ri-s" d="M16 19v10M12 29h8"/><circle class="ri-o ri-s" cx="16" cy="11" r="8.5"/><path class="ri-s" d="M12.5 14.5l4.2-4.2"/><circle class="ri-s ri-thin ri-paper" cx="18.6" cy="8.4" r="2.5"/>'
  })[k] || '';
  A.raceIcon = (k, n) => `<svg class="ri ri-${esc(k)}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">${A.ri(k, n)}</svg>`;
  /* The course: the bee with its backpack at the start flag, a milestone flag per next step, the pit stop,
     the parcel, the goal flag, and the length marker along the whole track. Drawn twice: left to right,
     and top to bottom for phones. */
  A.race = (v) => {
    const steps = v.steps || 3, T = (x, y, t, cls, a) => `<text x="${x}" y="${y}" class="rc-l ${cls || ''}" text-anchor="${a || 'middle'}">${esc(t)}</text>`;
    const put = (k, x, y, sc, ax, n) => `<g transform="translate(${x - ax * sc} ${y - 29 * sc}) scale(${sc})">${A.ri(k, n)}</g>`;
    const bee = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})">${A.beeG()}<g transform="translate(4 -3) scale(.95) rotate(-18 16 16)">${A.ri('pack')}</g></g>`;
    /* wide */
    const W = 940, y = 168, x0 = 150, x1 = 860, gap = (x1 - x0) / (steps + 1), sx = (i) => x0 + gap * (i + 1);
    let w = `<path class="rc-road" d="M${x0 - 40} ${y}H${x1 + 40}"/><path class="rc-mid" d="M${x0 - 40} ${y}H${x1 + 40}"/>`;
    w += `<path class="rc-len" d="M${x0} ${y + 34}H${x1}M${x0} ${y + 26}v16M${x1} ${y + 26}v16"/>${T((x0 + x1) / 2, y + 62, v.labels.length, 'rc-acc')}`;
    w += put('pit', sx(0) + gap / 2, y - 7, 1.5, 16) + T(sx(0) + gap / 2, y - 62, v.labels.pit, 'rc-opt');
    w += put('parcel', sx(steps - 1) + gap / 2, y + 4, 1.5, 16) + T(sx(steps - 1) + gap / 2, y - 50, v.labels.parcel, 'rc-opt');
    w += put('start', x0, y, 2.2, 9) + T(x0 + 14, y - 74, v.labels.start);
    for (let i = 0; i < steps; i++) w += put('step', sx(i), y, 2.2, 9, i + 1) + T(sx(i) + 14, y - 74, `${v.labels.step} ${i + 1}`);
    w += put('goal', x1, y, 2.2, 9) + T(x1 + 16, y - 74, v.labels.goal, 'rc-goal');
    w += bee(8, y - 104, 1.75) + T(64, y - 118, v.labels.pack, 'rc-opt');
    /* tall */
    const H = 190 + (steps + 1) * 150, tx = 92, y0 = 190, y1 = H - 30, tg = (y1 - y0) / (steps + 1), sy = (i) => y0 + tg * (i + 1);
    let t = `<path class="rc-road" d="M${tx} ${y0 - 30}V${y1 + 20}"/><path class="rc-mid" d="M${tx} ${y0 - 30}V${y1 + 20}"/>`;
    t += `<path class="rc-len" d="M30 ${y0}V${y1}M22 ${y0}h16M22 ${y1}h16"/><text class="rc-l rc-acc" text-anchor="middle" transform="translate(16 ${(y0 + y1) / 2}) rotate(-90)">${esc(v.labels.length)}</text>`;
    t += put('pit', tx + 34, sy(0) + tg / 2 + 4, 1.4, 16) + T(tx + 64, sy(0) + tg / 2 - 14, v.labels.pit, 'rc-opt', 'start');
    t += put('parcel', tx + 34, sy(steps - 1) + tg / 2 + 6, 1.4, 16) + T(tx + 64, sy(steps - 1) + tg / 2 - 12, v.labels.parcel, 'rc-opt', 'start');
    t += put('start', tx, y0, 1.9, 9) + T(tx + 58, y0 - 24, v.labels.start, '', 'start');
    for (let i = 0; i < steps; i++) t += put('step', tx, sy(i), 1.9, 9, i + 1) + T(tx + 58, sy(i) - 24, `${v.labels.step} ${i + 1}`, '', 'start');
    t += put('goal', tx, y1, 1.9, 9) + T(tx + 58, y1 - 24, v.labels.goal, 'rc-goal', 'start');
    t += bee(tx - 40, 6, 1.6) + T(tx + 76, 58, v.labels.pack, 'rc-opt', 'start');
    return `<svg class="race rc-wide" viewBox="0 34 ${W} 208" role="img" aria-label="${esc(v.alt)}">${w}</svg><svg class="race rc-tall" viewBox="0 0 340 ${H}" role="img" aria-label="${esc(v.alt)}">${t}</svg>`;
  };

  /* Plays the hero one beat at a time, then starts again. */
  A.play = (svg) => {
    if (!svg) return;
    const beats = 9;
    if (BH.reduced()) { for (let k = 1; k <= beats; k++) svg.classList.add('s' + k); if (svg.pauseAnimations) svg.pauseAnimations(); return; }
    let k = 0;
    const tick = () => {
      if (!svg.isConnected) return;
      if (k > beats + 4) { for (let j = 1; j <= beats; j++) svg.classList.remove('s' + j); k = 0; setTimeout(tick, 700); return; }
      k++; if (k <= beats) svg.classList.add('s' + k);
      setTimeout(tick, k <= beats ? 650 : 900);
    };
    setTimeout(tick, 300);
  };

  /* ---------- phone mock-ups ---------- */
  const frame = (inner, label) => `<svg class="phone" viewBox="0 0 220 420" role="img" aria-label="${esc(label)}">
    <defs><linearGradient id="pf-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3A2E14"/><stop offset="1" stop-color="#120D05"/></linearGradient></defs>
    <rect x="4" y="4" width="212" height="412" rx="34" fill="url(#pf-frame)"/>
    <rect x="13" y="13" width="194" height="394" rx="26" fill="#FFFBF2"/>
    <rect x="80" y="20" width="60" height="13" rx="6.5" fill="#120D05"/>${inner}</svg>`;
  const status = (rec) => `<text x="28" y="50" font-size="10" font-weight="800" fill="#22180A" font-family="system-ui,sans-serif">9:41</text>
    ${rec ? '<g><rect x="70" y="40" width="44" height="15" rx="7.5" fill="#FEE2E2"/><circle class="ha-rec" cx="79" cy="47.5" r="3.5" fill="#DC2626"/><text x="86" y="51.5" font-size="8.5" font-weight="800" fill="#B91C1C" font-family="system-ui,sans-serif">REC</text></g>' : ''}
    <path d="M178 41a6.5 6.5 0 1 0 5.2 10a5.2 5.2 0 0 1-5.2-10z" fill="#7C6B47"/>`;
  const T = (x, y, s, w, c, t, a) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${c}"${a ? ` text-anchor="${a}"` : ''} font-family="system-ui,sans-serif">${esc(t)}</text>`;
  const bubble = (x, y, w, h, me) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="${me ? '#F59E0B' : '#EFE6D2'}"/>` +
    [0, 1, 2].slice(0, Math.max(1, Math.floor((h - 14) / 12))).map((i) => bar(x + 10, y + 10 + i * 12, Math.max(20, w - 22 - i * 16), me ? '#fff' : '#A6956D', me ? '.9' : '.55')).join('');

  A.phone = (variant) => {
    if (variant === 'record') {
      const apps = [['#4F86B4', 'Gemini'], ['#D9A93A', 'Muse'], ['#5F9A6A', 'ChatGPT'], ['#C9B587', 'Photos'], ['#C9B587', 'Mail'], ['#C9B587', 'Maps'], ['#C9B587', 'Clock'], ['#C9B587', 'Files']];
      return frame(`${status(true)}
        <rect x="26" y="70" width="168" height="40" rx="14" fill="#2A2110"/><path d="M48 82a7 7 0 1 0 5.6 10.8a5.6 5.6 0 0 1-5.6-10.8z" fill="#FCD34D"/>${T(64, 87, 10, 800, '#FAF4E4', 'Do Not Disturb')}${T(64, 100, 8.5, 600, '#D7C79C', 'On')}
        ${apps.map(([c, n], i) => { const x = 30 + (i % 4) * 42, y = 128 + Math.floor(i / 4) * 62, hl = i < 3; return `<rect x="${x}" y="${y}" width="34" height="34" rx="10" fill="${c}"${hl ? '' : ' opacity=".55"'}/>${T(x + 17, y + 47, 7.5, hl ? 800 : 500, hl ? '#22180A' : '#7C6B47', n, 'middle')}`; }).join('')}
        <rect x="26" y="300" width="168" height="54" rx="16" fill="#fff" stroke="#E2D3AE"/><circle cx="48" cy="327" r="11" fill="#FEE2E2"/><circle class="ha-rec" cx="48" cy="327" r="5" fill="#DC2626"/>${T(66, 323, 10, 800, '#22180A', 'Screen recording')}${T(66, 337, 8.5, 600, '#7C6B47', 'Started from the home screen')}`, 'A phone with Do Not Disturb on, a screen recording running, on the home screen with the three apps');
    }
    if (variant === 'gemini') {
      const items = ['New chat', 'Gemini', 'Recent', 'Settings'];
      return frame(`${status(true)}
        <rect x="13" y="62" width="140" height="345" fill="#fff"/><rect x="153" y="62" width="54" height="345" fill="#000" opacity=".18"/>
        ${T(28, 84, 12, 800, '#22180A', 'Gemini')}
        ${items.map((n, i) => { const y = 102 + i * 38, hl = n === 'Gemini'; return `<rect x="22" y="${y}" width="122" height="30" rx="10" fill="${hl ? '#FEF3C7' : 'transparent'}"${hl ? ' stroke="#F59E0B" stroke-width="1.5"' : ''}/>${T(34, y + 19, 10, hl ? 800 : 600, '#22180A', n)}${hl ? `<rect x="92" y="${y + 8}" width="32" height="14" rx="7" fill="#F59E0B"/>${T(108, y + 18.5, 8, 800, '#1A1205', 'New', 'middle')}<circle class="ha-tap" cx="70" cy="${y + 15}" r="14" fill="#F59E0B" fill-opacity=".25" stroke="#F59E0B"/>` : ''}`; }).join('')}`, 'The Gemini app with its sidebar open and the Gemini entry tagged New highlighted');
    }
    if (variant === 'chat' || variant === 'focus') {
      return frame(`${status(true)}
        <circle cx="34" cy="78" r="10" fill="#4F86B4"/>${T(34, 82, 10, 800, '#fff', 'A', 'middle')}${T(50, 82, 10.5, 800, '#22180A', 'Agent Gemini')}
        <rect x="24" y="96" width="172" height="1" fill="#E9DFC8"/>
        ${T(196, 116, 7.5, 700, '#8A5A00', 'Turn 1 · pasted exactly', 'end')}
        ${bubble(96, 122, 100, 40, true)}${bubble(24, 172, 132, 52)}${bubble(110, 234, 86, 28, true)}${bubble(24, 272, 140, 52)}
        <rect x="24" y="372" width="172" height="24" rx="12" fill="#F3EAD7"/><circle cx="184" cy="384" r="9" fill="#F59E0B"/>
        ${variant === 'focus' ? `<g><rect x="118" y="316" width="86" height="46" rx="14" fill="#fff" stroke="#FCA5A5" stroke-width="1.5"/><circle cx="138" cy="339" r="10" fill="none" stroke="#B91C1C" stroke-width="2"/><path d="M131 346l14-14" stroke="#B91C1C" stroke-width="2"/>${T(152, 336, 7.5, 800, '#B91C1C', 'No other')}${T(152, 347, 7.5, 800, '#B91C1C', 'apps')}</g>` : ''}`, variant === 'focus' ? 'A recorded chat with only the conversation on screen, and no other apps' : 'A chat that starts with Turn 1, pasted exactly, then follows the next steps');
    }
    if (variant === 'upload') {
      const rows = [['screen_recording.mp4', '#DC2626'], ['trajectory_a.pdf', '#4F86B4'], ['model_a_turn1_file1', '#5F9A6A']];
      return frame(`${status(false)}
        ${T(28, 86, 12, 800, '#22180A', 'Rate Model A')}${T(28, 102, 8.5, 600, '#7C6B47', 'Agent Gemini · evidence')}
        ${rows.map(([n, c], i) => { const y = 120 + i * 54; return `<rect x="24" y="${y}" width="172" height="44" rx="12" fill="#fff" stroke="#E2D3AE"/><rect x="34" y="${y + 10}" width="20" height="24" rx="4" fill="${c}"/>${T(62, y + 26, 8.2, 700, '#22180A', n)}<circle cx="182" cy="${y + 22}" r="7" fill="#16A34A"/><path d="m178.5 ${y + 22} 2.5 2.5 4.5-4.8" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`; }).join('')}
        <rect x="24" y="300" width="172" height="40" rx="12" fill="#FEF3C7"/>${T(110, 324, 9.5, 800, '#8A5A00', 'Every file in its own model’s slot', 'middle')}`, 'The evidence fields of one model: the screen recording, the trajectory PDF and the files the model made, each uploaded');
    }
    return '';
  };

  /* ---------- model cards ---------- */
  A.models = (models) => `<div class="models">${models.map((m) => `<article class="model ${esc(m.tone)}">
      <header><span class="mb">${esc(m.letter)}</span><div><b>${esc(m.name)}</b><small>${esc(m.app)}</small></div></header>
      <p class="need"><span>You need</span>${esc(m.need)}</p>
      <ul>${m.facts.map((f) => `<li>${I('ok', 16)}<span>${esc(f)}</span></li>`).join('')}</ul>
    </article>`).join('')}</div>`;

  /* ---------- is this task yours? ---------- */
  A.eligible = () => {
    const pill = (t, cls) => `<span class="pill ${cls || ''}">${esc(t)}</span>`;
    return `<div class="match">
      <div class="mrow ok"><div class="side"><small>The task</small>${pill('CA')}${pill('iOS')}</div><span class="eq">${I('ok', 26)}</span><div class="side"><small>You</small>${pill('In Canada')}${pill('iPhone')}</div><b>Take it</b></div>
      <div class="mrow no"><div class="side"><small>The task</small>${pill('AU')}${pill('Android')}</div><span class="eq">${I('no', 26)}</span><div class="side"><small>You</small>${pill('In Canada')}${pill('iPhone')}</div><b>Skip it</b></div>
      <p class="markets">${['Canada', 'Australia', 'United Kingdom'].map((m, i) => `<span class="pill soft">${['CA', 'AU', 'UK'][i]} · ${m}</span>`).join('')}<span class="pill soft">${I('phone', 14)} iOS or Android, native apps only</span></p>
    </div>`;
  };
})(window);
