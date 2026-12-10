'use client';

import { useState } from 'react';
import Link from 'next/link';

export interface SimModel { name: string; android: string; ios: string }
export interface SimStep {
  name: string;
  tag?: string;
  see?: string;
  do?: string;
  fields?: string[];
  notes?: string[];
  videosLabel?: string;
  models?: SimModel[];
}
export interface SimTrack { title: string; summary: string; steps: SimStep[] }
export interface TaskSimData {
  prompt: string;
  promptHelp: string;
  locales: { id: string; label: string; track: string }[];
  tracks: Record<string, SimTrack>;
}

const TAG_LABEL: Record<string, string> = {
  phone: 'On your phone',
  reference: 'Reference',
  rate: 'In the task',
  finish: 'Finish',
};

/**
 * Task simulation: first ask the CB their locale (which decides the task type),
 * then walk them through that track's steps, first to last. CA and AU share the
 * three-model track; UK uses the two-model SxS track. The "run the conversations"
 * step embeds each model's Android + iOS walkthrough.
 */
export default function TaskSimulation({ data, basePath = '' }: { data: TaskSimData; basePath?: string }) {
  const [localeId, setLocaleId] = useState<string | null>(null);
  const locale = data.locales.find((l) => l.id === localeId) ?? null;
  const track = locale ? data.tracks[locale.track] : null;

  // Self-hosted clips are repo-relative and need the basePath; CDN clips are absolute.
  const vsrc = (src: string) => (/^https?:\/\//.test(src) ? src : `${basePath}/${src}`);

  if (!locale || !track) {
    return (
      <div className="sim">
        <section className="sim-pick">
          <h2 className="sim-prompt">{data.prompt}</h2>
          <p className="sim-help">{data.promptHelp}</p>
          <div className="sim-locales">
            {data.locales.map((l) => (
              <button key={l.id} type="button" className="sim-loc" onClick={() => setLocaleId(l.id)}>
                {l.label}
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="sim">
      <div className="sim-head">
        <div className="sim-head-main">
          <span className="sim-eyebrow">Simulating a {locale.label} task</span>
          <h2 className="sim-track-title">{track.title}</h2>
          <p className="sim-summary">{track.summary}</p>
        </div>
        <button type="button" className="sim-change" onClick={() => setLocaleId(null)}>
          ↺ Change locale
        </button>
      </div>

      <ol className="sim-steps">
        {track.steps.map((s, i) => (
          <li key={i} className={`sim-step${s.tag ? ' is-' + s.tag : ''}`}>
            <div className="sim-num" aria-hidden="true">{i + 1}</div>
            <div className="sim-body">
              <div className="sim-step-head">
                <h3 className="sim-step-name">{s.name}</h3>
                {s.tag && <span className={`sim-chip ${s.tag}`}>{TAG_LABEL[s.tag] ?? s.tag}</span>}
              </div>
              {s.see && (
                <p className="sim-line">
                  <span className="sim-k">You see</span>
                  <span dangerouslySetInnerHTML={{ __html: s.see }} />
                </p>
              )}
              {s.do && (
                <p className="sim-line">
                  <span className="sim-k do">You do</span>
                  <span dangerouslySetInnerHTML={{ __html: s.do }} />
                </p>
              )}
              {s.fields && s.fields.length > 0 && (
                <ul className="sim-fields">
                  {s.fields.map((f, j) => (
                    <li key={j} dangerouslySetInnerHTML={{ __html: f }} />
                  ))}
                </ul>
              )}
              {s.notes && s.notes.length > 0 && (
                <ul className="sim-notes">
                  {s.notes.map((n, j) => (
                    <li key={j} dangerouslySetInnerHTML={{ __html: n }} />
                  ))}
                </ul>
              )}
              {s.models && s.models.length > 0 && (
                <div className="sim-vidwrap">
                  {s.videosLabel && <p className="sim-vidlabel">{s.videosLabel}</p>}
                  <div className="sim-models">
                    {s.models.map((mo) => (
                      <div key={mo.name} className="sim-model">
                        <p className="sim-model-name">{mo.name}</p>
                        <div className="sim-vids">
                          <figure className="sim-vid">
                            <figcaption>Android</figcaption>
                            <video className="hub-video" controls preload="metadata" playsInline>
                              <source src={vsrc(mo.android)} type="video/mp4" />
                              <a href={vsrc(mo.android)}>Download the Android walkthrough</a>
                            </video>
                          </figure>
                          <figure className="sim-vid">
                            <figcaption>iOS</figcaption>
                            <video className="hub-video" controls preload="metadata" playsInline>
                              <source src={vsrc(mo.ios)} type="video/mp4" />
                              <a href={vsrc(mo.ios)}>Download the iOS walkthrough</a>
                            </video>
                          </figure>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      <p className="sim-deeper">
        Go deeper: <Link href="/guidelines/">Task guide</Link> · <Link href="/taxonomy/">Issue taxonomy</Link> ·{' '}
        <Link href="/examples/">Rated examples</Link> · <Link href="/qc-guide/">QC guide</Link>
      </p>
    </div>
  );
}
