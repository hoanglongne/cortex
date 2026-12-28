"use client";

import { useState } from "react";
import { speak } from "@/lib/speak";

/** Real chunks from apps/lexica/app/data/talkCards.ts, each with its everyday meaning. */
const CHUNKS: [string, string][] = [
  ["touch base", "liên lạc nhanh, cập nhật"],
  ["heads up", "báo trước một tiếng"],
  ["follow up", "hỏi lại, theo dõi tiếp"],
  ["take your time", "cứ từ từ"],
  ["on the same page", "cùng hiểu một ý"],
  ["get back to", "trả lời lại sau"],
  ["how do I get to", "đi tới … bằng cách nào"],
  ["I'm running late", "mình tới trễ một chút"],
  ["sort out", "giải quyết, thu xếp"],
  ["come up with", "nghĩ ra"],
  ["keep in mind", "lưu ý, nhớ giùm"],
  ["run out of", "hết sạch"],
  ["show up", "có mặt, xuất hiện"],
  ["I'm full", "mình no rồi"],
  ["a window seat", "ghế cạnh cửa sổ"],
  ["fill out", "điền vào (mẫu đơn)"],
];

/** The moving strip under the hero. Each chunk is a button: tap to hear it and see what it means. */
export function BetaChunks() {
  const [on, setOn] = useState<number | null>(null);
  const tap = (i: number) => { setOn(i); speak(CHUNKS[i][0]); };
  return (
    <div className="b-marq-box">
      <div className="b-marq">
        <div className="b-marq-in">
          {[0, 1].map(k => (
            <span key={k} aria-hidden={k === 1 || undefined}>
              {CHUNKS.map(([c], i) => (
                <button key={c} type="button" lang="en" tabIndex={k === 1 ? -1 : undefined} className={`b-chunk c${i % 4}${on === i ? " is-on" : ""}`} onClick={() => tap(i)}>
                  {c}
                </button>
              ))}
            </span>
          ))}
        </div>
      </div>
      <p className="b-marq-cap" aria-live="polite">
        {on === null ? "Chạm vào một cụm để nghe đọc" : <><b lang="en">{CHUNKS[on][0]}</b> = {CHUNKS[on][1]} <span aria-hidden="true">🔊</span></>}
      </p>
    </div>
  );
}
