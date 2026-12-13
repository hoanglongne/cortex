"use client";

import { useState } from "react";
import { BetaBurst } from "./BetaBurst";

/** A three-floor taste of Hành trình (apps/lexica /play): pick the right line, a wrong one costs a heart. */
const FLOORS: { q: string; opts: string[]; ok: number; why: string }[] = [
  {
    q: "Sếp hỏi ý kiến về kế hoạch mới. Bạn muốn nghĩ thêm một đêm rồi trả lời:",
    opts: ["Let me sleep on it.", "Let me sleep with it.", "Let me bed on it."],
    ok: 0,
    why: "sleep on it: để mình suy nghĩ thêm, thường là qua một đêm, rồi mới quyết.",
  },
  {
    q: "11 giờ đêm, bạn thân nhắn rủ đi ăn lẩu. Bạn chơi luôn:",
    opts: ["I'm up!", "I'm down!", "I'm under!"],
    ok: 1,
    why: "I'm down: mình tham gia. Còn I'm up chỉ có nghĩa là mình còn thức.",
  },
  {
    q: "Đồng nghiệp lỡ xoá mất file, mặt tái mét. Bạn trấn an:",
    opts: ["It's the end of the world.", "It's not the last of the earth.", "It's not the end of the world."],
    ok: 2,
    why: "It's not the end of the world: có gì to tát đâu, đâu phải tận thế.",
  },
];

export function BetaRun() {
  const [floor, setFloor] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [pick, setPick] = useState<number | null>(null);
  const done = floor >= FLOORS.length;
  const dead = hearts === 0;
  const f = FLOORS[Math.min(floor, FLOORS.length - 1)];

  const answer = (i: number) => {
    if (pick !== null) return;
    setPick(i);
    if (i !== f.ok) setHearts(h => h - 1);
  };
  const next = () => { setPick(null); setFloor(x => x + 1); };
  const again = () => { setPick(null); setFloor(0); setHearts(3); };

  return (
    <div className="pl pl-run b-panel">
      <div className="pl-head">
        <b>Hành trình</b>
        <span className="pl-hearts" aria-label={`Còn ${hearts} tim`}>
          {[0, 1, 2].map(i => <i key={i} className={i < hearts ? "" : "lost"}>♥</i>)}
        </span>
      </div>
      <div className="pl-bar" aria-hidden="true"><i style={{ width: `${(Math.min(floor, 3) / 3) * 100}%` }} /></div>

      {done ? (
        <div className="pl-end t-in">
          <BetaBurst />
          <p className="pl-big">Qua cả 3 tầng!</p>
          <p className="b-sm">Trong app, Hành trình có 7 tầng, phòng tinh anh, kho báu và vật phẩm như Khiên hay Mắt thần.</p>
          <button type="button" className="pl-btn" onClick={again}>Chơi lại</button>
        </div>
      ) : dead && pick !== null ? (
        <div className="pl-end t-in">
          <p className="pl-big">Hết tim rồi!</p>
          <p className="b-sm">{f.why}</p>
          <button type="button" className="pl-btn" onClick={again}>Leo lại từ tầng 1</button>
        </div>
      ) : (
        <div key={floor} className="t-in">
          <p className="pl-k">Tầng {floor + 1} / 3</p>
          <p className="pl-q">{f.q}</p>
          <div className="t-opts">
            {f.opts.map((o, i) => (
              <button
                key={o}
                type="button"
                lang="en"
                className={`t-opt${pick !== null && i === f.ok ? " ok" : ""}${pick === i && i !== f.ok ? " no" : ""}`}
                onClick={() => answer(i)}
                disabled={pick !== null}
              >
                {o}
              </button>
            ))}
          </div>
          {pick !== null && (
            <div className="t-in">
              <p className="pl-why">{pick === f.ok ? "Chuẩn! " : "Mất một tim. "}{f.why}</p>
              <button type="button" className="pl-btn" onClick={next}>{floor === 2 ? "Về đích" : "Lên tầng tiếp"} ↑</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
