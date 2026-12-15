"use client";

import { useEffect, useRef, useState } from "react";
import { speak } from "@/lib/speak";

/**
 * Hero demo of Lexica's idea: a Vietnamese paragraph where phrases turn into
 * English as the visitor raises the level, like Blend does on real pages.
 * Plays through the levels on its own until the visitor touches it.
 */
type Swap = { vi: string; en: string; lv: 1 | 2 | 3 };
const TEXT: (string | Swap)[] = [
  "Sáng thứ Hai mình ",
  { vi: "ngủ quên", en: "overslept", lv: 1 },
  ", chạy tới công ty thì đã trễ mười phút. Sếp chỉ cười: “",
  { vi: "Không sao đâu", en: "No worries", lv: 1 },
  ", ",
  { vi: "cứ từ từ", en: "take your time", lv: 2 },
  ".” Họp xong, cả nhóm đã ",
  { vi: "thống nhất", en: "on the same page", lv: 2 },
  ": chiều nay phải ",
  { vi: "chốt cho xong", en: "wrap it up", lv: 3 },
  ". Mình thì ",
  { vi: "cạn sạch năng lượng", en: "running on empty", lv: 3 },
  ", nhưng vẫn ",
  { vi: "cố hết sức", en: "give it my best shot", lv: 1 },
  ".",
];
const LEVELS = ["Tắt", "Nhẹ", "Vừa", "Nhiều"];
const SWAPS = TEXT.filter((t): t is Swap => typeof t !== "string");

export function BetaBlendDemo() {
  const [level, setLevel] = useState(0);
  const [auto, setAuto] = useState(true);
  const [picked, setPicked] = useState<Swap | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => { setAuto(false); setLevel(2); }, 0);
      return () => clearTimeout(t);
    }
  }, []);
  useEffect(() => {
    if (!auto) return;
    // Climb Tắt → Nhiều, rest a moment on Nhiều, then start over
    const t = setTimeout(() => setLevel(l => (l + 1) % 4), level === 3 ? 3200 : 1500);
    return () => clearTimeout(t);
  }, [auto, level]);

  const choose = (l: number) => { setAuto(false); setLevel(l); };
  const tap = (s: Swap) => { setAuto(false); setPicked(s); speak(s.en); };
  const shown = SWAPS.filter(s => s.lv <= level).length;

  return (
    <div className="bh b-panel" ref={box}>
      <div className="bh-top">
        <span className="bh-k">Cách Lexica dạy: kéo thử mức tiếng Anh</span>
        <span className="bh-n">{shown}/{SWAPS.length} cụm</span>
      </div>
      <div className="bh-seg" role="radiogroup" aria-label="Mức tiếng Anh trong đoạn văn">
        {LEVELS.map((l, i) => (
          <button key={l} type="button" role="radio" aria-checked={level === i} className={level === i ? "on" : ""} onClick={() => choose(i)}>
            {l}
          </button>
        ))}
        <i className="bh-thumb" style={{ transform: `translateX(${level * 100}%)` }} aria-hidden="true" />
      </div>
      <p className="bh-p">
        {TEXT.map((t, i) => {
          if (typeof t === "string") return <span key={i}>{t}</span>;
          const en = t.lv <= level;
          return en ? (
            <button key={`${i}-en`} type="button" lang="en" className={`bh-w${picked === t ? " is-on" : ""}`} onClick={() => tap(t)} aria-label={`${t.en}, nghĩa là ${t.vi}. Bấm để nghe`}>
              {t.en}
            </button>
          ) : (
            <span key={`${i}-vi`} className="bh-vi">{t.vi}</span>
          );
        })}
      </p>
      <p className="bh-cap" aria-live="polite">
        {picked ? (
          <><b lang="en">{picked.en}</b> = {picked.vi} <span aria-hidden="true">🔊</span></>
        ) : (
          "Chạm vào chữ tiếng Anh để nghe đọc và xem nghĩa."
        )}
      </p>
    </div>
  );
}
