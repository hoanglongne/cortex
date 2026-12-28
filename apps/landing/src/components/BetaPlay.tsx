"use client";

import { useState } from "react";
import { BetaRoots } from "./BetaRoots";
import { BetaRun } from "./BetaRun";
import { BetaSay } from "./BetaSay";
import { BetaTryCard } from "./BetaTryCard";

/** Everything the visitor can try without signing up, in one place: pick one, play it. */
const GAMES = [
  { name: "Đoán nghĩa", hint: "Đoán nghĩa từ câu, rồi tự dùng nó", el: <BetaTryCard /> },
  { name: "Nói thử", hint: "Nói một từ, xem máy nghe ra gì", el: <BetaSay /> },
  { name: "Hành trình", hint: "Leo 3 tầng, sai là mất tim", el: <BetaRun /> },
  { name: "Mổ xẻ từ", hint: "Ghép mảnh, khám phá chuyện trong từ", el: <BetaRoots /> },
];

export function BetaPlay() {
  const [on, setOn] = useState(0);
  return (
    <div className="py">
      <div className="py-tabs" role="tablist" aria-label="Chọn trò để thử">
        {GAMES.map((g, i) => (
          <button key={g.name} type="button" role="tab" id={`py-tab-${i}`} aria-selected={on === i} aria-controls="py-panel" className={on === i ? "on" : ""} onClick={() => setOn(i)}>
            <b>{g.name}</b>
            <span>{g.hint}</span>
          </button>
        ))}
      </div>
      <div className="py-panel t-in" role="tabpanel" id="py-panel" aria-labelledby={`py-tab-${on}`} key={on}>
        {GAMES[on].el}
      </div>
    </div>
  );
}
