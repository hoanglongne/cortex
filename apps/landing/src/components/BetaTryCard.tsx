"use client";

import { useState } from "react";

/**
 * A shortened Lexica card the visitor can play on the beta page, no sign-up.
 * Content is card g018 from apps/lexica/app/data/talkCards.ts.
 */
const MEANINGS = ["Chạm tay chào nhau", "Liên lạc nhanh, cập nhật", "Về lại căn cứ"];
const MEANING_OK = 1;
const USES = ["Can we touch base tomorrow morning?", "Can we touch the base tomorrow morning?", "Can we base touch tomorrow morning?"];
const USE_OK = 0;

export function BetaTryCard() {
  const [meaning, setMeaning] = useState<number | null>(null);
  const [use, setUse] = useState<number | null>(null);
  const step = meaning !== MEANING_OK ? 1 : use !== USE_OK ? 2 : 3;

  return (
    <div className="t-card b-panel">
      <div className="t-head">
        <span className="t-chip">Thẻ thử · rút gọn</span>
        <span className="t-dots" aria-label={`Bước ${Math.min(step, 2)} trên 2`}>
          <i className={step >= 1 ? "on" : ""} /><i className={step >= 2 ? "on" : ""} />
        </span>
      </div>

      <p className="t-vi">
        Đầu tuần mình <mark>touch base</mark> năm phút để xem dự án tới đâu rồi nha.
      </p>

      <p className="t-q">1. Đoán xem <b>touch base</b> nghĩa là gì?</p>
      <div className="t-opts">
        {MEANINGS.map((m, i) => (
          <button
            key={m}
            type="button"
            className={`t-opt${meaning === i ? (i === MEANING_OK ? " ok" : " no") : ""}`}
            onClick={() => setMeaning(i)}
            disabled={meaning === MEANING_OK}
          >
            {m}
          </button>
        ))}
      </div>
      {meaning !== null && meaning !== MEANING_OK && <p className="t-say">Chưa đúng. Đọc lại câu, đoán tiếp nhé.</p>}

      {step >= 2 && (
        <>
          <p className="t-q">2. Giờ tới lượt bạn dùng: <span>rủ đồng nghiệp gọi nhanh sáng mai.</span></p>
          <div className="t-opts">
            {USES.map((u, i) => (
              <button
                key={u}
                type="button"
                lang="en"
                className={`t-opt${use === i ? (i === USE_OK ? " ok" : " no") : ""}`}
                onClick={() => setUse(i)}
                disabled={use === USE_OK}
              >
                {u}
              </button>
            ))}
          </div>
          {use !== null && use !== USE_OK && <p className="t-say">Gần rồi. Cụm này giữ nguyên, không thêm &quot;the&quot;, không đảo chữ.</p>}
        </>
      )}

      {step === 3 && (
        <div className="t-done">
          <p><b>Xong. Bạn vừa hiểu và dùng được một cụm mới.</b> Trong app, bạn còn nói to câu đó và gặp lại nó vài ngày sau.</p>
          <a className="b-btn b-cta" href="#dang-ky">Mình muốn thử cả app</a>
        </div>
      )}
    </div>
  );
}
