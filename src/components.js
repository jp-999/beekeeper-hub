/* Beekeeper Hub · components: videos, visuals, the step-by-step guide and the decision helper. */
(function (root) {
  'use strict';
  const BH = root.BH, esc = BH.esc, I = BH.icon, doc = root.document;

  /* ---------- videos: always played in the page, with a poster and the length ---------- */
  BH.videoById = (id) => BH.data.site.videos.filter((v) => v.id === id)[0];
  BH.videoBySrc = (src) => BH.data.site.videos.filter((v) => v.src === src)[0];
  BH.video = (v, opts) => {
    if (!v) return '';
    const o = opts || {};
    const meta = [v.minutes ? `${v.minutes} min` : '', v.os || ''].filter(Boolean).join(' · ');
    return `<figure class="vid${o.big ? ' big' : ''}${v.os ? ' tall' : ''}">
      <div class="vbox"><video controls preload="none" playsinline${v.poster ? ` poster="${esc(v.poster)}"` : ''} src="${esc(v.src)}" aria-label="${esc(v.title)}"></video>${meta ? `<span class="vmeta">${esc(meta)}</span>` : ''}</div>
      ${o.bare ? '' : `<figcaption><b>${esc(v.title)}</b>${v.note ? `<span>${esc(v.note)}</span>` : ''}</figcaption>`}
    </figure>`;
  };

  /* Little celebrations: honey cells bursting from an element, and bees crossing the screen. */
  BH.burst = (el, count) => {
    if (!el || BH.reduced()) return;
    const r = el.getBoundingClientRect(), n = count || 12;
    const b = BH.h(`<div class="burst" aria-hidden="true" style="left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px"></div>`);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = 44 + Math.random() * 46;
      b.insertAdjacentHTML('beforeend', `<i class="c${i % 3}" style="--x:${(Math.cos(a) * d).toFixed(1)}px;--y:${(Math.sin(a) * d).toFixed(1)}px;--r:${Math.round(Math.random() * 240 - 120)}deg;--d:${Math.round(Math.random() * 140)}ms"></i>`);
    }
    doc.body.appendChild(b);
    setTimeout(() => b.remove(), 1500);
  };
  BH.beeParade = () => {
    if (BH.reduced()) return;
    const box = BH.h('<div class="parade" aria-hidden="true"></div>');
    [[22, 0, 1], [48, 260, .8], [34, 520, 1.15], [62, 780, .9]].forEach(([top, delay, size]) => box.insertAdjacentHTML('beforeend', `<span style="top:${top}vh;--d:${delay}ms;--s:${size}">${BH.art.bee()}</span>`));
    doc.body.appendChild(box);
    setTimeout(() => box.remove(), 4200);
  };

  /* Two bees buzz around the home page's Quick-Self Help button: one loops all the way round it, turning to face
     where it flies, the other hovers in a figure-eight above its corner. Their paths follow the button's size, so they
     fit a computer and a phone alike. With less motion asked for, one bee just sits on the corner. */
  BH.selfBees = (btn) => {
    const box = btn && BH.$('.h-bees', btn);
    if (!box || BH.reduced() || !btn.animate) return;
    const b1 = BH.$('.b1', box), b2 = BH.$('.b2', box);
    let anims = [];
    const fly = () => {
      const w = btn.offsetWidth, h = btn.offsetHeight;
      if (!w) return;
      anims.forEach((a) => a.cancel());
      const S = 30, SH = S * 56 / 64, f = (n) => n.toFixed(1);
      const rx = w / 2 + 22, ry = h / 2 + 19, cx = w / 2 - S / 2, cy = h / 2 - SH / 2, loop = [], hover = [];
      for (let i = 0; i <= 72; i++) {
        const t = i / 72, a = -Math.PI / 2 + t * 2 * Math.PI;
        loop.push({ offset: t, transform: `translate(${f(cx + rx * Math.cos(a))}px, ${f(cy + ry * Math.sin(a) + Math.sin(t * Math.PI * 16) * 2.2)}px) scaleX(${Math.sin(a) < 0 ? 1 : -1})` });
      }
      for (let i = 0; i <= 40; i++) {
        const t = i / 40, a = t * 2 * Math.PI;
        hover.push({ offset: t, transform: `translate(${f(w - 58 + 16 * Math.sin(a))}px, ${f(-SH + 2 + 6 * Math.sin(2 * a))}px) scaleX(${Math.cos(a) >= 0 ? 1 : -1})` });
      }
      anims = [b1.animate(loop, { duration: 7200, iterations: Infinity }), b2.animate(hover, { duration: 2600, iterations: Infinity })];
    };
    box.classList.add('flying');
    fly();
    if ('ResizeObserver' in root) { let last = btn.offsetWidth; const beeSize = new root.ResizeObserver(() => { if (btn.offsetWidth !== last) { last = btn.offsetWidth; fly(); } }); beeSize.observe(btn); }
  };

  BH.callout = (c) => `<div class="callout ${esc(c.kind || 'note')}">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}<p>${BH.rich(c.text)}</p></div>`;

  /* ---------- the pictures inside a step ---------- */
  BH.visual = (v) => {
    if (!v) return '';
    if (Array.isArray(v)) return `<div class="visuals">${v.map(BH.visual).join('')}</div>`;
    if (v.kind === 'video') return BH.video(BH.videoById(v.video));
    if (v.kind === 'phone') return `<figure class="phonefig">${BH.art.phone(v.variant)}${v.caption ? `<figcaption>${esc(v.caption)}</figcaption>` : ''}</figure>`;
    if (v.kind === 'models') return BH.art.models(BH.data.onboarding.models);
    /* What goes in each model's Conversation Link field (Troubleshooting · Link & PDF has the steps). */
    if (v.kind === 'linkfields') { const L = BH.data.fixes && BH.data.fixes.link; return L ? `<div class="linkfields">${L.models.map((m) => `<div class="lf ${esc(m.tone)}"><span class="mb">${esc(m.letter)}</span><span><small>${esc(m.name)} · ${esc(L.field)}</small><code>${esc(m.value)}</code></span></div>`).join('')}</div>` : ''; }
    /* The three apps, one line each: where each model runs. */
    if (v.kind === 'apps') return `<ul class="apps">${BH.data.onboarding.models.map((m) => `<li class="${esc(m.tone)}"><span class="mb">${esc(m.letter)}</span><b>${esc(m.name)}</b><small>${esc(m.app)}</small></li>`).join('')}</ul>`;
    if (v.kind === 'eligible') return BH.art.eligible();
    if (v.kind === 'perModel') {
      const os = BH.state.pref.os || 'Android';
      return `<div class="row osrow"><span class="muted">My phone:</span><div class="seg" role="group" aria-label="My phone">${['Android', 'iOS'].map((o) => `<button type="button" data-os2="${o}" aria-pressed="${o === os}">${o}</button>`).join('')}</div></div><div class="vgrid three">${BH.data.site.videos.filter((x) => x.group === 'Per model' && x.os === os).map((x) => BH.video(x)).join('')}</div>`;
    }
    /* The most a score can be when something happened. */
    if (v.kind === 'caps') return `<div class="caps">${v.items.map((x) => `<div class="cap"><span class="cap-if">${I('alert', 18)}<span>${esc(x[0])}</span></span><span class="cap-arr" aria-hidden="true">${I('arrow', 18)}</span><span class="cap-max m${esc(x[1])}"><small>at most</small><b>${esc(x[1])}</b></span></div>`).join('')}</div>`;
    /* A critical failure always takes Issue #1. */
    if (v.kind === 'issue1') return `<div class="iss1"><div class="iss crit"><b>#1</b><span><em>${esc(v.tag)}</em><small>Critical failure: always Issue #1</small></span>${I('flag', 18)}</div><div class="iss"><b>#2</b><span>Your next biggest issue</span></div><div class="iss"><b>#3</b><span>And the next one</span></div><p>${I('x', 15)} A fix in a later turn never cancels it</p></div>`;
    /* Ranking: the highest Overall Satisfaction is #1. */
    if (v.kind === 'podium') return `<figure class="podium"><div class="pods">${v.items.map((x) => `<div class="pod ${esc(x.tone)} p${x.place}"><span class="pod-s">${I('star', 15)} ${esc(x.score)}</span><b>${esc(x.name)}</b><div class="pod-b"><span>#${x.place}</span></div></div>`).join('')}</div>${v.caption ? `<figcaption>${esc(v.caption)}</figcaption>` : ''}</figure>`;
    /* Ranking: the rubric guardrail. */
    if (v.kind === 'guardrail') return `<div class="guard"><div class="g-ms">${v.models.map((m) => `<div class="g-m ${esc(m.tone)}"><b>${esc(m.name)}</b><span class="g-p">${m.rubric.map((r) => `<i class="${r === 'Yes' ? 'y' : 'n'}">${esc(r)}</i>`).join('')}</span><small>${m.rubric.filter((r) => r === 'Yes').length} of ${m.rubric.length} passed</small></div>`).join('')}</div><div class="g-v ok">${I('ok', 18)} ${esc(v.ok)}</div><div class="g-v no">${I('no', 18)} ${esc(v.no)}</div></div>`;
    /* Rubric: what the model said, and what you found. */
    if (v.kind === 'verify') return `<div class="verify"><div class="vf-col"><small>What the model said</small><div class="vf-bubble">${esc(v.said)}</div></div><span class="vf-arr" aria-hidden="true">${I('arrow', 20)}</span><div class="vf-col"><small>What you found</small><div class="vf-app"><b>${esc(v.app)}</b><span>${esc(v.found)}</span></div></div><div class="vf-res">${I('no', 18)}<b>${esc(v.verdict)}</b><span>${esc(v.also)}</span></div></div>`;
    /* Recording: a next step, said the way a real user would say it. */
    if (v.kind === 'rewrite') return `<div class="rewrite"><div class="rw-from"><small>The next step in the task</small><p>${esc(v.from)}</p></div><span class="rw-arr" aria-hidden="true">${I('arrow', 20)}</span><div class="rw-to"><small>What you send</small><div class="rw-bubble">${esc(v.to)}</div></div></div>`;
    /* Country fit: what a slip looks like, what fits, and its category. */
    if (v.kind === 'fixes') return `<div class="fixes">${v.items.map((x) => `<div class="fx"><span class="fx-bad${x[1] ? '' : ' solo'}">${esc(x[0])}</span>${x[1] ? `<span class="fx-arr" aria-hidden="true">${I('arrow', 16)}</span><span class="fx-good">${esc(x[1])}</span>` : ''}<code class="fx-cat">${esc(x[2])}</code></div>`).join('')}</div>`;
    /* The task's own warning boxes. */
    if (v.kind === 'warns') return `<div class="warns">${v.items.map((x) => `<div class="wbox">${I('alert', 20)}<div><b>${esc(x[0])}</b><p>${esc(x[1])}</p></div></div>`).join('')}</div>`;
    if (v.kind === 'image') return `<figure class="shot"><img src="${esc(v.src)}" alt="${esc(v.alt)}" loading="lazy"><figcaption>${esc(v.alt)}</figcaption></figure>`;
    if (v.kind === 'timeline') return `<div class="timeline" aria-label="What the recording covers, in order">${v.items.map((x, i) => `${i ? '<i aria-hidden="true">›</i>' : ''}<span class="${(v.highlight || []).indexOf(i) >= 0 ? 'hl' : ''}">${esc(x)}</span>`).join('')}</div>`;
    if (v.kind === 'example') {
      const line = (parts) => parts.map((p) => typeof p === 'string' ? esc(p) : `<span class="k-${esc(p.k)}">${esc(p.t)}</span>`).join('');
      const plain = v.lines.map((parts) => parts.map((p) => typeof p === 'string' ? p : p.t).join('')).join('\n');
      return `<div class="ex"><div class="ex-h"><span>${esc(v.label)} · example</span><button class="btn sm ghost" type="button" data-copy="${esc(plain)}">${I('copy', 15)} Copy</button></div><div class="ex-b">${v.lines.map(line).join('<br>')}</div>${v.legend ? `<div class="legend">${Object.keys(v.legend).map((k) => `<span class="k-${esc(k)}">${esc(v.legend[k])}</span>`).join('')}</div>` : ''}</div>`;
    }
    if (v.kind === 'table') return `<div class="tbl"><table class="stack"><thead><tr>${v.head.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${v.rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (v.kind === 'levels') return `<div class="levels"><div><b>L1 · dimension</b><small>The broad area. 4 of them. You never pick one.</small><em>Execution &amp; Outcome</em></div><div><b>L2 · sub-dimension</b><small>What went wrong. 15 of them. You pick 1 to 3 in Issues #1–#3.</small><em>Action completion</em></div><div><b>L3 · loss tag</b><small>The exact mistake, copied into Detail of Issues.</small><em>[Explanation instead of creation]</em></div></div>`;
    if (v.kind === 'scale') return `<div class="scale">${v.items.map((x) => `<div class="${esc(x[3])}"><b class="n">${esc(x[0])}</b><span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></span></div>`).join('')}</div>`;
    if (v.kind === 'ladder') return `<div class="ladder">${v.items.map((x, i) => `${i ? '<div class="down">↓ still tied</div>' : ''}<div class="rung"><div class="q"><b>${esc(x[0])}</b></div><div class="arr" aria-hidden="true">→</div><div class="a">${esc(x[1])}</div></div>`).join('')}${v.last ? `<div class="down">↓ still tied</div><div class="end"><b>${esc(v.last[0])}</b><small>${esc(v.last[1])}</small></div>` : ''}</div>`;
    if (v.kind === 'sxs') return `<div class="sxs">${v.items.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
    /* Play the user: one line of numbered turns, filled in step by step. Turns still to come are empty
       dashed circles, the model drifting is a red circle off the line, and one bubble shows what is said
       on the newest beat. Drawn twice: left to right, and top to bottom for phones. */
    /* Play the user, first step: the task as a race. One picture of the course, then one line per ingredient
       that starts with the same icon and says why it is there. */
    if (v.kind === 'ingredients') {
      const why = (r, opt) => `<li class="${opt ? 'opt' : ''}">${BH.art.raceIcon(r[0], r[0] === 'step' ? '1' : '')}<p><b>${esc(r[1])}</b> ${esc(r[2])}</p></li>`;
      return `<figure class="smap race-fig">${BH.art.race(v)}</figure><!--more-->
        <div class="race-why"><h3>${esc(v.alwaysTitle)}</h3><ul>${v.always.map((r) => why(r)).join('')}</ul><h3>${esc(v.sometimesTitle)}</h3><ul>${v.sometimes.map((r) => why(r, true)).join('')}</ul></div>`;
    }
    /* Play the user: the two-step. One message of yours in two parts, first the answer, then the steer. */
    if (v.kind === 'twostep') {
      const bare = (x) => esc(String(x || '').replace(/[“”]/g, ''));
      return `<figure class="two" role="img" aria-label="${esc(v.alt)}"><p class="two-key"><span class="two-a"><i>1</i> Answer the model</span><span class="two-s"><i>2</i> Then steer</span></p>${v.rows.map((r) => `<div class="two-row"><small>${esc(r[0])} → <b${r[3] ? '' : ' class="a"'}>${esc(r[2])}</b></small><p class="two-say">“<span class="two-a">${bare(r[1])}</span>${r[3] ? ` <span class="two-s">${bare(r[3])}</span>` : ''}”</p></div>`).join('')}</figure>`;
    }
    /* Play the user: the made-up task, laid out as Scenario Details gives it, each line with its race icon. */
    if (v.kind === 'taskcard') {
      const k = v.task, row = (icon, n, label, body, opt) => `<div class="tc-row${opt ? ' opt' : ''}">${BH.art.raceIcon(icon, n || '')}<div><small>${esc(label)}</small>${body}</div></div>`;
      return `<figure class="tcard" aria-label="${esc(v.alt)}"><p class="tc-tag">${esc(v.tag)}</p>
        ${row('start', '', 'Turn 1: initial prompt', `<p class="tc-q">“${esc(k.turn1)}”</p>`)}
        ${row('step', '1', 'Next steps', `<ol>${k.steps.map((s) => `<li>${esc(s.as)}</li>`).join('')}</ol>`)}
        ${row('length', '', 'Reference Turn Count', `<p>${esc(k.turns)}</p>`)}
        ${row('goal', '', 'User goal', `<p>${esc(k.goal)}</p>`)}
        ${row('parcel', '', 'Artifact', `<p>${esc(k.artifact)}</p>`, true)}</figure>`;
    }
    /* Play the user: each next step as the task writes it, and the same step as you would say it. */
    if (v.kind === 'rewrites') {
      return `<figure class="rws" aria-label="${esc(v.alt)}"><div class="rws-h"><small>${esc(v.from)}</small><small>${esc(v.to)}</small></div>${v.rows.map((r) => `<div class="rws-row">${BH.art.raceIcon('step', String(r[0]))}<p class="rws-as">${esc(r[1])}</p><span class="rws-arr" aria-hidden="true">${I('arrow', 20)}</span><p class="rws-say">“${esc(r[2])}”</p></div>`).join('')}</figure>`;
    }
    if (v.kind === 'game') { BH.gameData = v; const s = { r: 0, lv: 0 }; return `<div class="game" data-s="${esc(JSON.stringify(s))}">${BH.gameInner(v, s)}</div>`; }
    if (v.kind === 'storymap') {
      const st = v.stage || 1, R = 24, all = v.beats.concat([{ k: 'goal', label: st >= v.goal.at ? v.goal.done : v.goal.label, at: v.goal.at }]);
      const on = (b) => b.at <= st, off = (b) => b.k === 'off';
      const nextUp = all.filter((b) => !on(b) && !off(b))[0];
      const wrap = (s, n) => s.split(' ').reduce((a, w) => { const l = a[a.length - 1]; if (l && (l + ' ' + w).length <= n) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []);
      const tx = (x, y, s, cls, a) => `<text x="${x}" y="${y}" class="${cls}"${a ? ` text-anchor="${a}"` : ''}>${esc(s)}</text>`;
      const seg = (a, b, cls) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, x2 = b.x - ux * (R + 6), y2 = b.y - uy * (R + 6); return `<path class="${cls}"${cls === 'sm-out' ? '' : ' pathLength="1"'} d="M${a.x + ux * (R + 3)} ${a.y + uy * (R + 3)}L${x2} ${y2}"/><path class="${cls}-h" transform="translate(${x2} ${y2}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})" d="M0 0-9-5v10z"/>`; };
      const kind = (a, b) => off(b) ? 'sm-out' : off(a) ? 'sm-in' : 'sm-road';
      /* The race's flags on the road: the start flag on Turn 1, a milestone flag on each task step, the goal flag at the end. */
      let stepNo = 0;
      const flagOf = {}; all.forEach((b) => { if (b.k === 'start') flagOf[b.at] = ['start']; else if (b.k === 'step') flagOf[b.at] = ['step', ++stepNo]; else if (b.k === 'goal') flagOf[b.at] = ['goal']; });
      const flag = (b, p, tall) => { const f = flagOf[b.at]; return f ? `<g class="sm-flag${on(b) ? '' : ' ahead'}" transform="${tall ? `translate(${p.x + 28} ${p.y - 15}) scale(.74)` : `translate(${p.x + 14} ${p.y - 50}) scale(.9)`}">${BH.art.ri(f[0], f[1])}</g>` : ''; };
      const node = (b, p) => b.k === 'goal' ? `<path class="sm-goal${on(b) ? ' on' : ''}" d="M${p.x} ${p.y - 28}l28 28-28 28-28-28z"/>${on(b) ? `<path class="sm-doc" d="M${p.x - 8} ${p.y - 11}h10l6 6v16h-16z"/>` : ''}`
        : !on(b) ? `<circle cx="${p.x}" cy="${p.y}" r="${R}" class="sm-c sm-ghost${b === nextUp ? ' sm-next' : ''}"/>`
        : `<circle cx="${p.x}" cy="${p.y}" r="${R}" class="sm-c sm-k-${b.k}"/>${tx(p.x, p.y + 6.5, off(b) ? '✕' : b.turn, 'sm-num sm-num-' + b.k, 'middle')}${b.clip ? `<path class="sm-clip" transform="translate(${p.x - 22} ${p.y + 12})" d="M0 8v-5a3 3 0 0 1 6 0v11a2 2 0 0 1-4 0v-8"/>` : ''}`;
      const draw = (cls, vb, P, base, lab, say, skip) => {
        let s = base, k = 0;
        all.forEach((b, i) => {
          if (!on(b) && off(b)) return;
          s += `<g class="sm-beat${b.at === st ? ` sm-now" style="--w:${k++ * 0.3}s` : ''}">${on(b) && i ? seg(P[i - 1], P[i], kind(all[i - 1], b)) : ''}${node(b, P[i])}${flag(b, P[i], cls === 'sm-tall')}${on(b) ? lab(b, P[i]) : v.plan ? lab(Object.assign({}, b, { label: b.planLabel || b.label }), P[i]) : ''}</g>`;
        });
        /* What is said on the newest beat: the model's reply first, then your message. */
        const i = all.findIndex((b) => b.at === st), nb = all[i], prev = i > 0 ? all[i - 1] : null, lines = [];
        if (nb && !v.done && !v.quiet) {
          if (nb.k === 'goal') lines.push(['Model: ' + v.goal.say, 'm']);
          else if (off(nb)) lines.push(['Model: ' + nb.say, 'off']);
          else { if (prev && off(prev)) lines.push(['Model: ' + prev.say, 'off']); else if (nb.re) lines.push(['Model: ' + nb.re, 'm']); lines.push(['You: ' + nb.say, nb.k]); }
          s += `<g class="sm-beat sm-said" style="--w:${k * 0.3}s">${say(lines, P[i], off(nb))}</g>`;
        }
        if (v.skip && v.skip.at === st) s += `<g class="sm-beat sm-skip" style="--w:${(k + 1) * 0.3}s">${skip(P[v.skip.from], P[v.skip.to])}</g>`;
        /* The bee: it flies from the last turn to the newest one and hovers there. At the goal, honey cells burst. */
        if (i >= 0) {
          const spot = (p) => ({ x: p.x - 28, y: p.y - 31 }), to = spot(P[i]), fromP = i > 0 ? spot(P[i - 1]) : { x: to.x - 60, y: to.y - 20 };
          const beeIn = `<g class="sm-bee-h"><g transform="translate(-21 -18.5) scale(.66)">${BH.art.beeG()}</g></g>`;
          s += BH.reduced() ? `<g class="sm-bee" transform="translate(${to.x} ${to.y})">${beeIn}</g>`
            : `<g class="sm-bee"><animateMotion dur=".9s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".3 .1 .2 1" path="M${fromP.x} ${fromP.y}L${to.x} ${to.y}"/>${beeIn}</g>`;
          if (nb && nb.k === 'goal' && v.done) s += `<g class="sm-spark" transform="translate(${P[i].x} ${P[i].y})">${[0, 1, 2, 3, 4, 5, 6, 7].map((j) => `<path style="--a:${j * 45}deg;--d:${j * 40}ms" d="M0 -5l4.3 2.5v5L0 5l-4.3-2.5v-5z"/>`).join('')}</g>`;
        }
        /* Screen readers hear the map and what is said on this step. */
        return `<svg class="${cls}" viewBox="${vb}" role="img" aria-label="${esc(v.alt + (lines.length ? ' Now: ' + lines.map((l) => l[0]).join(' ') : ''))}">${s}</svg>`;
      };
      const wide = draw('sm-wide', v.quiet ? '0 104 940 150' : '0 0 940 254', all.map((b, i) => ({ x: 50 + i * 84, y: off(b) ? 136 : 192 })), `<path class="sm-base" d="M50 192H${50 + (all.length - 1) * 84}"/>`,
        (b, p) => tx(p.x, p.y + (off(b) ? 42 : 46), b.label, 'sm-l sm-l-' + b.k, 'middle'),
        (lines, p) => `<path class="sm-tail" d="M${p.x} 84V${p.y - R - 5}"/>` + lines.map((l, j) => { const w = l[0].length * 8 + 28, x = Math.max(8, Math.min(932 - w, p.x - w / 2)), y = 48 - (lines.length - 1 - j) * 42; return `<g class="sm-line" style="--j:${j}"><rect x="${x}" y="${y}" width="${w}" height="36" rx="12" class="sm-say sm-say-${l[1]}"/><text x="${x + 14}" y="${y + 23}" class="sm-st sm-st-${l[1]}" textLength="${w - 28}" lengthAdjust="spacingAndGlyphs">${esc(l[0])}</text></g>`; }).join(''),
        (a, b) => { const cx = (a.x + b.x) / 2 + 40, cy = a.y - 60, x2 = b.x - 8, y2 = b.y - 32, mx = 0.25 * (a.x + 22) + 0.5 * cx + 0.25 * x2, my = 0.25 * (a.y - 12) + 0.5 * cy + 0.25 * y2; return `<path class="sm-no" d="M${a.x + 22} ${a.y - 12}Q${cx} ${cy} ${x2} ${y2}"/><path class="sm-no-h" transform="translate(${x2} ${y2}) rotate(${Math.atan2(y2 - cy, x2 - cx) * 180 / Math.PI})" d="M0 0-9-5v10z"/>${tx(mx + 20, my - 10, '✕ ' + v.skip.label, 'sm-l sm-l-off', 'middle')}`; });
      const tall = draw('sm-tall', `0 0 364 ${44 + (all.length - 1) * 58 + 46}`, all.map((b, i) => ({ x: off(b) ? 108 : 44, y: 44 + i * 58 })), `<path class="sm-base" d="M44 44V${44 + (all.length - 1) * 58}"/>`,
        (b, p) => tx(p.x + (flagOf[b.at] ? 60 : 36), p.y + 5, b.label, 'sm-l sm-l-' + b.k),
        (lines, p, isOff) => { const nar = isOff || lines.some((l) => l[1] === 'off'), x = nar ? 204 : 166, B = lines.map((l) => wrap(l[0], nar ? 15 : 21)), H = B.map((L) => 18 + L.length * 18), tot = H.reduce((a, c) => a + c + 6, -6); let y = Math.max(4, p.y - tot / 2); return B.map((L, j) => { const r = `<g class="sm-line" style="--j:${j}"><rect x="${x}" y="${y}" width="${356 - x}" height="${H[j]}" rx="12" class="sm-say sm-say-${lines[j][1]}"/>${L.map((l, m) => tx(x + 10, y + 23 + m * 18, l, 'sm-st sm-st-' + lines[j][1])).join('')}</g>`; y += H[j] + 6; return r; }).join(''); },
        (a, b) => { const cx = 230, cy = (a.y + b.y) / 2 + 40, x1 = a.x + 8, y1 = a.y + 28, x2 = b.x + 30, y2 = b.y - 4, mx = 0.25 * x1 + 0.5 * cx + 0.25 * x2, my = 0.25 * y1 + 0.5 * cy + 0.25 * y2; return `<path class="sm-no" d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}"/><path class="sm-no-h" transform="translate(${x2} ${y2}) rotate(${Math.atan2(y2 - cy, x2 - cx) * 180 / Math.PI})" d="M0 0-9-5v10z"/>${tx(mx + 14, my + 4, '✕ ' + v.skip.label, 'sm-l sm-l-off')}`; });
      return `<figure class="smap">${v.rule ? `<div class="sm-rule">${I('alert', 22)}<span>${esc(v.rule)}</span></div>` : ''}${wide}${tall}${v.done ? `<div class="sm-done">${v.done.map((d, j) => `<span style="--j:${j}">${I('ok', 18)}<b>${esc(d[0])}</b>${esc(d[1])}</span>`).join('')}</div>` : ''}</figure>`;
    }
    return '';
  };

  /* ---------- Play the user: the game, played as a chat. One model reply at a time: pick the message you would send. ---------- */
  const said = (send) => `<span class="two-a">${esc(send[0])}</span>${send[1] ? ` <span class="two-s">${esc(send[1])}</span>` : ''}`;
  const sent = (R) => R.ways.filter((w) => w.ok)[0].say;
  const levelAt = (v, r) => v.levels.filter((l) => l.from <= r).pop();
  /* The ingredients of the task, in the order the page explains them, and how each one is being spent. */
  const inv = (v, s) => { const k = v.task, n = v.rounds.length, over = s.r >= n, used = v.rounds.slice(0, s.r).filter((x) => x.block).map((x) => x.block);
    const st = (on, yes, no) => `<span class="inv-s${on ? ' on' : ''}">${on ? I('ok', 14) + ' ' : ''}${esc(on ? yes : no)}</span>`;
    const row = (icon, num, label, body, state) => `<div class="tc-row">${BH.art.raceIcon(icon, num || '')}<div><small>${esc(label)}</small>${body}${state}</div></div>`;
    return `<section class="g-inv" aria-label="Your ingredients"><h3>Your ingredients, and how you spend them</h3><div class="tcard">
      ${row('start', '', 'Turn 1: initial prompt', `<p class="tc-q">“${esc(k.turn1)}”</p>`, st(s.r >= 1, 'Sent first, exactly as written', 'Not sent yet'))}
            ${row('step', '1', 'Next steps', `<ol class="inv-steps">${k.steps.map((x) => { const R = used.indexOf(x.id) >= 0 && v.rounds.filter((y) => y.block === x.id)[0]; return `<li${R ? ' class="used"' : ''}>${esc(x.as)}${R ? `<span class="inv-s on">${I('ok', 14)} Turn ${R.turn}, in your words: “${esc(sent(R).join(' '))}”</span>` : '<span class="inv-s">Not covered yet</span>'}</li>`; }).join('')}</ol>`, '')}
      ${row('goal', '', 'User goal', `<p>${esc(k.goal)}</p>`, st(over, 'Reached', 'Not reached yet'))}
      ${row('parcel', '', 'Artifact', `<p>${esc(k.artifact)}</p>`, st(s.r >= n - 1, 'Made by the model, after you asked for it', 'Not made yet'))}
      ${row('length', '', 'Reference Turn Count', `<p>${esc(k.turns)}</p>`, st(over, `${n} of ${n} turns used`, `${s.r} of about ${n} turns used`))}</div></section>`; };
  const levelCard = (v, L) => { const k = v.task;
    const show = L.show === 'turn1' ? `<div class="g-line"><small>Turn 1: initial prompt</small><p>“${esc(k.turn1)}”</p></div>`
      : L.show === 'turns' ? `<div class="g-line"><small>Reference Turn Count</small><p>${esc(k.turns)}</p></div>`
      : L.show === 'steps' ? BH.visual({ kind: 'rewrites', alt: 'Each next step as the task writes it, and as you would say it.', from: 'As the task writes it', to: 'The idea, in your words', rows: k.steps.map((x, i) => [i + 1, x.as, x.say]) })
      : L.show === 'goal' ? `<div class="g-line"><small>User goal</small><p>${esc(k.goal)}</p></div><div class="g-line"><small>Artifact</small><p>${esc(k.artifact)}</p></div>` : '';
    return `<div class="g-card"><p class="g-lv">Level ${L.n} of ${v.levels.length}</p><h3 class="g-ask" tabindex="-1">${esc(L.title)}</h3><p class="g-rule">${BH.rich(L.rule)}</p>${show}
      ${L.eg ? `<div class="g-line"><small><span class="two-a">1 Answer the model</span> · <span class="two-s">2 Then steer</span></small><p class="two-say">“${said(L.eg)}”</p></div>` : ''}
      <p class="g-go">${L.unlock ? `<span class="g-new">New move: <b>${esc(L.unlock)}</b></span>` : ''}<button type="button" class="btn pri" data-g="go">Play this level</button></p></div>`; };
  /* The conversation as it reads in the agent's chat: the model's bubbles on the left, yours on the right, and
     under each message you sent, the move it was and why. The box stays scrolled to the newest message. */
  const chat = (v, s, over) => { /* The two colours (answer, steer) only appear once a level has explained them. */
    const eg = v.levels.filter((l) => l.eg)[0], two = over || !eg || s.r > eg.from || (s.r === eg.from && (s.lv || 0) >= eg.n); const R = v.rounds[s.r], b = (who, cls, body) => `<div class="g-b ${cls}"><small>${who}</small><p${cls === 'me' ? ' class="two-say"' : ''}>${body}</p></div>`;
    const rows = v.rounds.slice(0, s.r).map((x) => { const m = sent(x); return (x.model ? b('Model', 'them', esc(x.model)) : '') + b('You', 'me', m[1] && two ? said(m) : esc(m.join(' '))) + `<p class="g-ok">${I('ok', 16)}<span><b>${esc(x.name)}.</b> ${esc(x.why)}</span></p>`; }).join('');
    return `<div class="g-scroll${over ? ' full' : ''}"><div class="g-chat" role="log" aria-label="The conversation so far">${rows}${over ? b('Model', 'them', esc(v.end.model)) : R.model ? b('Model', 'them', esc(R.model)) : `<p class="g-empty">${esc(R.empty)}</p>`}</div></div>`; };
  /* Under the chat, where you would type: the level's rule first, then the messages you can send. */
  const foot = (v, s) => {
    const n = v.rounds.length, over = s.r >= n, R = v.rounds[s.r], L = over ? null : levelAt(v, s.r);
    if (over) return `<div class="g-foot"><p class="g-end"><b>${esc(v.end.title)}</b><span>That is the whole conversation, as you would record it.</span><button type="button" class="btn" data-g="again">Play again</button></p><div class="sm-done">${v.end.done.map((d, j) => `<span style="--j:${j}">${I('ok', 18)}<b>${esc(d[0])}</b>${esc(d[1])}</span>`).join('')}</div></div>`;
    if ((s.lv || 0) < L.n) return `<div class="g-foot">${levelCard(v, L)}</div>`;
    const msg = s.msg, k = R.ways.length, order = R.ways.map((_, i) => (i + R.turn) % k);
    return `<div class="g-foot"><h3 class="g-ask" tabindex="-1">Level ${L.n} · Turn ${R.turn}: what do you send?</h3>
      <div class="g-ways">${order.map((i) => `<button type="button" data-g="w:${i}">${esc(R.ways[i].say.join(' '))}</button>`).join('')}</div>
      <p class="g-msg${msg ? ' ' + esc(msg[1]) : ''}" role="status">${msg ? (msg[1] === 'hard' ? I('alert', 20) : '') + `<span>${esc(msg[0])}</span>` : ''}</p></div>`;
  };
  BH.gameInner = (v, s) => { const n = v.rounds.length, over = s.r >= n;
    const turns = `<ol class="g-turns" aria-hidden="true">${v.rounds.map((x, i) => `<li class="${i < s.r ? 'on' : i === s.r ? 'now' : ''}">${x.turn}</li>`).join('')}<li class="goal${over ? ' on' : ''}">${I('ok', 14)}</li></ol>`;
    return `<div class="g-win" role="group" aria-label="${esc(v.alt)}"><div class="g-bar"><b>${I('chat', 18)} Agent chat</b>${turns}</div>${chat(v, s, over)}${foot(v, s)}</div>${inv(v, s)}`; };
  BH.gamePick = (host, a) => {
    const v = BH.gameData; if (!v) return;
    let s = JSON.parse(host.getAttribute('data-s') || '{"r":0,"lv":0}'); const was = s.r, n = v.rounds.length;
    if (a === 'again') s = { r: 0, lv: 99 };
    else if (a === 'go') { if (s.r < n) s.lv = levelAt(v, s.r).n; }
    else if (s.r >= n || a.indexOf('w:') !== 0) return;
    else { const w = v.rounds[s.r].ways[+a.slice(2)]; if (!w) return; if (w.ok) s = { r: s.r + 1, lv: s.lv }; else s.msg = [w.no, w.kind || 'soft']; }
    host.setAttribute('data-s', JSON.stringify(s));
    /* A wrong pick only changes what is under the chat: the chat itself never jumps. */
    const f0 = host.querySelector('.g-foot');
    if (s.r === was && a.indexOf('w:') === 0 && f0) f0.outerHTML = foot(v, s); else host.innerHTML = BH.gameInner(v, s);
    if (s.r >= n && was < n) host.dispatchEvent(new CustomEvent('bh:won', { bubbles: true }));
    const f = host.querySelector('[data-g="go"], .g-ask, [data-g="again"]'); if (f) f.focus({ preventScroll: true });
  };

  const doDont = (s) => {
    if (!s.do && !s.dont) return '';
    const col = (cls, h, icon, items) => items && items.length ? `<div class="${cls}"><h3>${I(icon, 16)} ${h}</h3><ul>${items.map((x) => `<li>${BH.rich(x)}</li>`).join('')}</ul></div>` : '';
    return `<div class="dd${s.do && s.dont ? '' : ' one'}">${col('do', 'Do', 'ok', s.do)}${col('dont', 'Don’t', 'no', s.dont)}</div>`;
  };
  const moreLink = (m) => m ? `<p class="more">${I('book', 16)} Full rule: <a href="#${esc(m.route)}">${esc(m.label)}</a></p>` : '';
  /* A pointer to another page of the hub that shows the same thing, for example as a worked story. */
  const seeLink = (x) => x ? `<p class="more">${I('arrow', 16)} ${esc(x.text)}: <a href="#${esc(x.route)}">${esc(x.label)}</a></p>` : '';

  /* lead: the picture comes first and fills the card's width; the title and the words sit under it. */
  BH.stepHtml = (s, i, total, lead) => { const vis = BH.visual(s.visual).split('<!--more-->'); return `
    <article class="step${lead ? ' lead' : ''}" data-step="${i}">
      ${lead ? `<div class="step-pic">${vis[0]}</div>` : ''}
      <div class="step-h${s.bare ? ' sr-only' : ''}"><span class="num">${i + 1}</span><div><h2>${esc(s.title)}</h2>${s.text ? `<p>${BH.rich(s.text)}</p>` : ''}</div></div>
      <div class="step-body">
        ${lead ? vis.slice(1).join('') : vis.join('')}
        ${s.two ? `<p class="two-line"><span class="two-a"><i>1</i> <b>${esc(s.two.a[0])}:</b> ${esc(s.two.a[1])}</span>${s.two.s ? `<span class="two-s"><i>2</i> <b>${esc(s.two.s[0])}:</b> ${esc(s.two.s[1])}</span>` : ''}</p>` : ''}
        ${s.plain ? `<ul class="plain">${s.plain.map((x) => `<li><b>${esc(x[0])}</b> ${BH.rich(x[1])}</li>`).join('')}</ul>` : ''}
        ${s.list ? `<ul class="vlist">${s.list.map((x) => `<li><b>${esc(x[0])}</b><span>${BH.rich(x[1])}</span></li>`).join('')}</ul>` : ''}
        ${s.chips ? `<div class="cats">${s.chips.map((c) => `<button type="button" data-copy="${esc(c)}" title="Copy">${esc(c)}</button>`).join('')}</div>` : ''}
        ${doDont(s)}
        ${s.callout ? BH.callout(s.callout) : ''}
        ${s.good || s.bad ? `<div class="gb">${s.good ? `<div class="good"><b>${I('ok', 16)} Good</b>${esc(s.good)}</div>` : ''}${s.bad ? `<div class="bad"><b>${I('no', 16)} Too vague</b>${esc(s.bad)}</div>` : ''}</div>` : ''}
        ${s.tip ? BH.callout({ kind: 'tip', text: s.tip }) : ''}
        ${seeLink(s.see)}
        ${moreLink(s.more)}
      </div>
    </article>`; };

  /* ---------- the step-by-step guide: one step at a time, or all of them ---------- */
  /* opts.lead: the guide's own picture shows the progress (Play the user), so there is no switch, bar or dots:
     one step at a time, with a plain count between Back and Next.
     opts.end: what to show under the last step only, such as the pointer to the next guide. */
  BH.stepper = (host, key, steps, render, opts) => {
    const lead = !!(opts && opts.lead);
    const pos = () => Math.max(0, Math.min(steps.length - 1, BH.state.pos[key] || 0));
    const mode = () => !lead && BH.state.pref.all ? 'all' : 'one';
    const wrap = BH.h('<div class="stepper"></div>');
    host.appendChild(wrap);
    /* The step on screen, so the next paint can move from it: the card slides in from the side you
       are going, its pieces follow one by one, and the bee flies along the progress bar. */
    let shown = null;
    function paint(anim) {
      const at = pos(), n = steps.length, pct = (i) => ((i + 1) / n) * 100;
      if (mode() === 'all') {
        wrap.innerHTML = `${bar('all')}<div class="all">${steps.map((s, i) => render(s, i)).join('')}</div>`;
        BH.$$('.all > .step', wrap).forEach((el, i) => el.style.setProperty('--k', Math.min(i, 5)));
        shown = null;
      } else {
        const from = anim && shown !== null ? shown : at, dir = at > from ? 'next' : at < from ? 'back' : '';
        wrap.innerHTML = `${lead ? '' : `${bar('one')}
          <div class="prog"><div class="barw"><div class="bar"><i style="width:${pct(from)}%"></i></div><span class="bar-bee${dir === 'back' ? ' back' : ''}" style="--p:${pct(from)}">${BH.art.bee()}</span></div><span>Step ${at + 1} of ${n}</span></div>
          <div class="dots" role="list">${steps.map((s, i) => `<button type="button" role="listitem" data-go="${i}" class="${i < at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''} aria-label="Step ${i + 1}: ${esc(s.title || s.name)}" title="${esc(s.title || s.name)}">${i + 1}</button>`).join('')}</div>`}
          ${render(steps[at], at)}
          ${nav(at)}${opts && opts.end && at === n - 1 ? opts.end : ''}`;
        const card = BH.$('.step', wrap);
        if (card) BH.$$('.step-body > *', card).forEach((c, k) => c.style.setProperty('--k', Math.min(k, 6)));
        if (anim && card && !BH.reduced()) card.classList.add('anim', dir === 'back' ? 'from-left' : 'from-right');
        if (from !== at) {
          /* Two frames: the old width is painted first, so the bar and the bee move to the new one. */
          root.requestAnimationFrame(() => root.requestAnimationFrame(() => {
            const fill = BH.$('.bar i', wrap), bee = BH.$('.bar-bee', wrap);
            if (fill) fill.style.width = pct(at) + '%';
            if (bee) { bee.style.setProperty('--p', pct(at)); bee.classList.add('flying'); setTimeout(() => bee.classList.remove('flying', 'back'), 760); }
          }));
          if (at === n - 1) setTimeout(() => BH.burst(BH.$('.last-chip', wrap), 14), 420);
        }
        shown = at;
      }
      BH.enhance(wrap);
    }
    /* A step that is a game is played, not read: Next stays locked until the game is won once. */
    function locked(at) { const v = steps[at] && steps[at].visual; return !!(v && v.kind === 'game' && !(BH.state.won || {})[key]); }
    function nav(at) { const n = steps.length;
      return `<div class="nav-steps">${at > 0 ? `<button class="btn" type="button" data-go="${at - 1}">${I('back', 18)} Back</button>` : '<span></span>'}${lead ? `<span class="step-count">Step ${at + 1} of ${n}</span>` : ''}${at >= n - 1 ? `<span class="chip amber last-chip">${I('ok', 15)} Last step</span>` : locked(at) ? `<span class="step-lock">Finish the game to continue</span>` : `<button class="btn pri" type="button" data-go="${at + 1}">Next ${I('arrow', 18)}</button>`}</div>`; }
    wrap.addEventListener('bh:won', () => {
      BH.state.won = BH.state.won || {}; if (BH.state.won[key]) return; BH.state.won[key] = true; BH.save();
      const old = BH.$('.nav-steps', wrap); if (!old || mode() !== 'one') return;
      old.outerHTML = nav(pos()); const nx = BH.$('.nav-steps .btn.pri', wrap); if (nx) { nx.classList.add('unlocked'); BH.burst(nx, 14); }
    });
    function bar(m) {
      return `<div class="mode"><div class="seg" role="group" aria-label="How to show the steps"><button type="button" data-mode="one" aria-pressed="${m === 'one'}">One at a time</button><button type="button" data-mode="all" aria-pressed="${m === 'all'}">All steps</button></div></div>`;
    }
    wrap.addEventListener('click', (e) => {
      const go = e.target.closest('[data-go]'), m = e.target.closest('[data-mode]');
      if (go) {
        BH.state.pos[key] = +go.getAttribute('data-go'); BH.save(); paint(true);
        const top = wrap.getBoundingClientRect().top;
        if (top < 0 || top > root.innerHeight * .6) wrap.scrollIntoView({ block: 'start', behavior: BH.reduced() ? 'auto' : 'smooth' });
      }
      if (m) { BH.state.pref.all = m.getAttribute('data-mode') === 'all'; BH.save(); paint(false); }
    });
    wrap.addEventListener('keydown', (e) => {
      if (mode() !== 'one' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight' && pos() < steps.length - 1 && !locked(pos())) { BH.state.pos[key] = pos() + 1; BH.save(); paint(true); BH.$('[data-go]', wrap) && BH.$('.nav-steps .btn.pri, .nav-steps .btn', wrap).focus(); }
      if (e.key === 'ArrowLeft' && pos() > 0) { BH.state.pos[key] = pos() - 1; BH.save(); paint(true); }
    });
    paint(false);
    return { go: (i) => { BH.state.pos[key] = i; BH.save(); paint(true); } };
  };

  /* ---------- the decision helper: a few questions, then the answer to select and what to write ---------- */
  BH.flow = (host, key, f) => {
    const box = BH.h(`<section class="flow" aria-labelledby="flow-${esc(key)}"><div class="flow-h"><h2 id="flow-${esc(key)}">${I('bulb', 20)} ${esc(f.title)}</h2><button class="btn sm ghost" type="button" data-restart hidden>${I('redo', 15)} Start over</button></div>${f.intro ? `<p class="in">${esc(f.intro)}</p>` : ''}<div class="trail"></div><div class="body" aria-live="polite"></div></section>`);
    host.appendChild(box);
    let path = [];
    function paint() {
      const id = path.length ? path[path.length - 1].to : f.start;
      const node = f.nodes[id];
      BH.$('.trail', box).innerHTML = path.map((p) => `<span>${esc(p.label)}</span>`).join('');
      BH.$('[data-restart]', box).hidden = !path.length;
      const body = BH.$('.body', box);
      if (node.result) {
        const r = node.result;
        body.innerHTML = `<div class="qa"><div class="res ${esc(r.tone || '')}"><div class="val">${I(r.tone === 'ok' ? 'ok' : r.tone === 'err' ? 'no' : 'flag', 22)} Select: ${esc(r.value)}</div><p>${BH.rich(r.text)}</p>
          ${r.template ? `<div class="tpl"><code>${esc(r.template)}</code><button class="btn sm" type="button" data-copy="${esc(r.template)}">${I('copy', 15)} Copy</button></div>` : ''}
          ${r.fields ? `<div class="fields">${r.fields.map((x) => `<div><b>${esc(x[0])} · example</b><code>${esc(x[1])}</code></div>`).join('')}</div>` : ''}
          ${r.checks ? `<p><b>Before you keep it:</b></p><ul class="checks">${r.checks.map((c) => `<li>${I('ok', 16)}<span>${BH.rich(c)}</span></li>`).join('')}</ul>` : ''}
          ${r.warn ? BH.callout({ kind: 'warn', text: r.warn }) : ''}
          ${node.more ? BH.callout({ kind: 'note', text: node.more }) : ''}
        </div></div>`;
      } else {
        body.innerHTML = `<div class="qa"><h3>${esc(node.q)}</h3>${node.help ? `<p class="help">${BH.rich(node.help)}</p>` : ''}<div class="opts">${node.options.map((o, i) => `<button type="button" data-opt="${i}"><span>${esc(o.label)}</span>${I('arrow', 18)}</button>`).join('')}</div></div>`;
      }
      if (!BH.reduced()) { const qa = BH.$('.qa', body); if (qa) { qa.style.animation = 'none'; void qa.offsetWidth; qa.style.animation = ''; } }
    }
    box.addEventListener('click', (e) => {
      const o = e.target.closest('[data-opt]');
      if (o) {
        const id = path.length ? path[path.length - 1].to : f.start;
        const opt = f.nodes[id].options[+o.getAttribute('data-opt')];
        path.push({ label: opt.label, to: opt.to });
        paint();
        const b = BH.$('.opts button, .res', box); if (b && b.focus) b.setAttribute('tabindex', '-1');
      }
      if (e.target.closest('[data-restart]')) { path = []; paint(); }
    });
    paint();
  };

  /* ---------- after any HTML lands in the page: videos, checklists, table labels, copy buttons ---------- */
  BH.enhance = (el) => {
    BH.$$('.vslot', el).forEach((slot) => {
      const src = slot.getAttribute('data-src');
      const known = BH.videoBySrc(src);
      const prev = slot.previousElementSibling;
      const title = known ? known.title : (prev && /^H[2-4]$/.test(prev.tagName) ? prev.textContent : prev && prev.textContent.length < 80 ? prev.textContent : 'Video');
      slot.outerHTML = BH.video(known || { src, title, note: '' });
    });
    /* Things that rise into view as you scroll. */
    BH.$$('.reveal', el).forEach((x) => {
      if (BH.reduced() || !('IntersectionObserver' in root)) { x.classList.add('in'); return; }
      BH.io = BH.io || new root.IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); BH.io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
      BH.io.observe(x);
    });
    BH.$$('input[data-chk]', el).forEach((c) => {
      const k = c.getAttribute('data-chk');
      c.checked = !!BH.state.chk[k];
      c.setAttribute('aria-label', c.parentElement.textContent.trim().slice(0, 120));
      c.addEventListener('change', () => { BH.state.chk[k] = c.checked; BH.save(); BH.$$('[data-chk-count]').forEach(BH.count); });
    });
    BH.$$('table.stack', el).forEach((t) => {
      const heads = BH.$$('thead th', t).map((th) => th.textContent.trim());
      BH.$$('tbody tr', t).forEach((tr) => BH.$$('td', tr).forEach((td, i) => td.setAttribute('data-l', heads[i] || '')));
    });
    BH.$$('pre', el).forEach((pre) => {
      if (pre.parentElement.classList.contains('copy-box')) return;
      const box = doc.createElement('div'); box.className = 'copy-box';
      pre.replaceWith(box); box.appendChild(pre);
      box.insertAdjacentHTML('beforeend', `<button class="btn sm" type="button" data-copy-pre>${I('copy', 15)} Copy</button>`);
    });
  };
  BH.count = (node) => {
    const page = node.getAttribute('data-chk-count');
    const all = BH.$$(`input[data-chk^="${page}:"]`);
    const on = all.filter((c) => c.checked).length;
    node.textContent = `${on} of ${all.length} ticked`;
  };

  doc.addEventListener('click', (e) => {
    const c = e.target.closest('[data-copy]');
    if (c) { BH.copy(c.getAttribute('data-copy'), c.tagName === 'BUTTON' && c.classList.contains('btn') ? c : null); return; }
    const p = e.target.closest('[data-copy-pre]');
    if (p) BH.copy(p.parentElement.querySelector('pre').textContent, p);
  });
})(window);
