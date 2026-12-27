import { useEffect, useState } from 'react';
import { PLACES } from '../data/experience';
import SmartLink from './SmartLink';

// Flat versions of the projects' own marks, both MIT:
// nand2tetris/web-ide web/public/favicon.svg and lfnovo/open-notebook docs/assets/hero.svg
// FIRST is in words, the way it asks for them: its name in italic capitals, with the registered marks.
const MARKS = {
  nand2tetris: (
    <svg className="pmark pmark-n2t" viewBox="2.5 1.5 24 27" aria-hidden="true">
      <path className="a" d="M3 2h4.5a4.5 4.5 0 0 1 0 9H3zM12.8 6.5a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0z" />
      <path className="b" d="M3 21h7v7H3zM11 21h7v7h-7zM11 13h7v7h-7zM19 13h7v7h-7z" />
      <path className="c" d="M26 10h-6v-1l5 -4v-1l-1 -1h-2.5l-.5 1h-1v-1l1 -1h4l1 1v2l-5 4h5v1" />
    </svg>
  ),
  'open-notebook': (
    <svg className="pmark pmark-on" viewBox="24 90 192 70" aria-hidden="true">
      <rect className="a" x="24" y="90" width="56" height="70" rx="16" />
      <rect className="b" x="92" y="90" width="56" height="70" rx="16" />
      <rect className="c" x="160" y="90" width="56" height="70" rx="16" />
    </svg>
  ),
  first: (
    <span className="place-name" aria-hidden="true">
      <i>FIRST</i>® LEGO® League
    </span>
  ),
};

// The name is from the Game of Life that used to move here: whoever stopped that wants this still too.
const PAUSED = 'life-paused';

// Tabbing to a logo runs the line to it, or it could be out of sight.
function runTo(e) {
  if (!e.target.matches(':focus-visible')) return;
  const li = e.target.closest('li');
  for (const run of e.currentTarget.getAnimations({ subtree: true })) {
    if (run.animationName !== 'drift') continue;
    const part = Math.max(0, li.offsetLeft - window.innerWidth * 0.15) / li.parentElement.offsetWidth;
    const { duration, delay } = run.effect.getComputedTiming();
    run.currentTime = (part + 1) * duration + delay; // a round on, as it stands still below 0
  }
}

// One slow line of logos across the window. It is drawn twice, so it can run on without a gap; the
// copy is for the eye only. The employers' logos are drawn by the styles (`.elogo` in site.css).
// A mark that has no text of its own has its name next to it.
export default function LogoLine() {
  const [paused, setPaused] = useState(false);
  // The choice is remembered; read it after hydration so the prerendered markup still matches.
  useEffect(() => {
    try {
      if (localStorage.getItem(PAUSED) === '1') setPaused(true);
    } catch {
      // Storage blocked: the line just starts moving.
    }
  }, []);
  const toggle = () => {
    setPaused(!paused);
    try {
      localStorage.setItem(PAUSED, paused ? '0' : '1');
    } catch {
      // Storage blocked: the choice lasts for this page view only.
    }
  };
  return (
    <div className={`drift${paused ? ' paused' : ''}`}>
      <div className="tape" onFocus={runTo}>
        {[false, true].map((copy) => (
          <ul key={String(copy)} className="tape-set" aria-label="Places and projects" aria-hidden={copy || undefined}>
            {PLACES.map((p) => (
              <li key={p.id}>
                <SmartLink className="place" href={p.href} showExternal={false} tabIndex={copy ? -1 : undefined}>
                  {MARKS[p.id] ?? <span className={`elogo elogo-${p.id}`} />}
                  {p.label && (
                    <span className="place-name" aria-hidden="true">
                      {p.label}
                    </span>
                  )}
                  <span className="sr-only">
                    {p.how} {p.name}: {p.what}, {p.when}
                  </span>
                </SmartLink>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <div className="drift-foot">
        <button type="button" className="hold" aria-label="Pause animation" aria-pressed={paused} onClick={toggle}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={paused ? 'M8 5.5v13l10.5 -6.5z' : 'M7.5 6h3v12h-3zM13.5 6h3v12h-3z'} />
          </svg>
        </button>
      </div>
    </div>
  );
}
