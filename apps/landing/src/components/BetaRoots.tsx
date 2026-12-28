"use client";

import { useState } from "react";
import { BetaBurst } from "./BetaBurst";

/** A taste of Mổ xẻ từ: pick the right pieces, in order, to rebuild the word, then see the story inside it. */
const WORDS = [
  {
    word: "DISASTER",
    tiles: ["aster", "-ous", "dis-"],
    answer: ["dis-", "aster"],
    parts: [["dis-", "xấu, lệch"], ["aster", "ngôi sao"]],
    story: "Người xưa tin tai hoạ đến khi các vì sao ở thế xấu. Nên disaster, nghĩa đen là “sao xấu”.",
    kin: [["asterisk", "dấu *, “ngôi sao nhỏ”"], ["astronaut", "phi hành gia, “thuỷ thủ giữa các vì sao”"], ["astronomy", "thiên văn học"]],
  },
  {
    word: "INFANT",
    tiles: ["fant", "-ive", "in-"],
    answer: ["in-", "fant"],
    parts: [["in-", "không"], ["fant", "nói"]],
    story: "Infant là em bé, nghĩa đen là “người chưa biết nói”.",
    kin: [["fable", "truyện ngụ ngôn, “điều được kể lại”"], ["fate", "số phận, “điều đã được nói ra”"], ["preface", "lời nói đầu"]],
  },
];

export function BetaRoots() {
  const [w, setW] = useState(0);
  const [got, setGot] = useState<string[]>([]);
  const [bad, setBad] = useState(0);
  const cur = WORDS[w];
  const solved = got.length === cur.answer.length;

  const take = (t: string) => {
    if (solved || got.includes(t)) return;
    if (cur.answer[got.length] === t) setGot([...got, t]);
    else setBad(b => b + 1);
  };
  const other = () => { setW(x => (x + 1) % WORDS.length); setGot([]); setBad(0); };

  return (
    <div className="pl pl-root b-panel">
      <div className="pl-head">
        <b>Mổ xẻ từ</b>
        <span className="pl-word" lang="en">{cur.word}</span>
      </div>
      <p className="pl-q">Chọn đúng các mảnh, theo thứ tự, để ghép lại từ này.</p>
      <div key={`${w}-${bad}`} className={`pl-slots${bad ? " shake" : ""}`}>
        {cur.answer.map((_, i) => (
          <span key={i} className={`pl-slot${got[i] ? " on" : ""}`} lang="en">{got[i] ?? "?"}</span>
        ))}
      </div>
      <div className="pl-tiles">
        {cur.tiles.map(t => (
          <button key={t} type="button" lang="en" className="pl-tile" onClick={() => take(t)} disabled={got.includes(t) || solved}>{t}</button>
        ))}
      </div>
      {bad > 0 && !solved && <p className="t-say">Chưa đúng mảnh, thử lại nhé.</p>}
      {solved && (
        <div className="pl-reveal t-in">
          <BetaBurst />
          <p className="pl-parts">
            {cur.parts.map(([p, m]) => <span key={p}><b lang="en">{p}</b> {m}</span>)}
          </p>
          <p className="pl-why">{cur.story}</p>
          <p className="pl-k">Cùng gốc</p>
          <ul className="pl-kin">
            {cur.kin.map(([k, m]) => <li key={k}><b lang="en">{k}</b> {m}</li>)}
          </ul>
          <button type="button" className="pl-btn" onClick={other}>Mổ từ khác →</button>
        </div>
      )}
    </div>
  );
}
