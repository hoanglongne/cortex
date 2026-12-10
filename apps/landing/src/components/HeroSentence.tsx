'use client';

import { useEffect, useState } from 'react';

type Part = string | { m: string };
const SENTENCES: Part[][] = [
  ['Sáng nay kẹt xe, em ', { m: 'running late' }, ' chừng mười lăm phút.'],
  ['Mình ', { m: 'touch base' }, ' vào sáng mai nhé?'],
  ['Không sao đâu, ', { m: 'no worries' }, ', cứ gửi khi nào được.'],
];

/** The hero line: a Vietnamese sentence with the English chunk marked. Rotates slowly; still when the person prefers less motion. */
export function HeroSentence() {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      setOut(true);
      setTimeout(() => {
        setI(n => (n + 1) % SENTENCES.length);
        setOut(false);
      }, 500);
    }, 4200);
    return () => clearInterval(id);
  }, []);

  return (
    <span className={`b-swap${out ? ' is-out' : ''}`}>
      {SENTENCES[i].map((p, k) => (typeof p === 'string' ? <span key={k}>{p}</span> : <span key={k} className="b-m">{p.m}</span>))}
    </span>
  );
}
