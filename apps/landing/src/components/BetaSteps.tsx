"use client";
/* eslint-disable @next/next/no-img-element -- plain static screenshots */

import { useEffect, useRef, useState } from "react";

const AUTO_MS = 7000;

/** The four steps a word goes through in Lexica (see apps/lexica OnboardingModal), each with a real screenshot. */
const STEPS = [
  {
    name: "Hiểu",
    title: "Hiểu nghĩa ngay trong câu",
    text: ["Đoán nghĩa nhờ câu tiếng Việt quen thuộc, rồi trả lời một câu hỏi nhanh để chắc là bạn hiểu đúng."],
    img: "/shots/lexica-hieu.png",
    alt: "Màn hình Lexica: câu tiếng Việt có cụm how do I get to và câu hỏi từ này nghĩa là gì",
  },
  {
    name: "Nhớ",
    title: "Nhớ lại vào những ngày sau",
    text: ["Lexica nhắc bạn ôn lại vào những ngày sau. Nhớ đúng ở hai ngày khác nhau mới được tính."],
    img: "/shots/lexica-nho.png",
    alt: "Màn hình Lộ trình 30 ngày trong Lexica: các ngày đã học được đánh dấu, số từ ở mỗi bước",
  },
  {
    name: "Gặp",
    title: "Gặp lại ở khắp nơi",
    text: ["Nhận ra từ đã học trong những đoạn hội thoại ngắn trong app, hay khi bắt gặp nó ngoài đời: tin nhắn, video, bài đọc."],
    img: "/shots/lexica-gap.png",
    alt: "Màn hình Bắt gặp trong Lexica: danh sách từ đã học, đánh dấu khi gặp lại ngoài đời",
  },
  {
    name: "Dùng",
    title: "Nói ra thành tiếng",
    text: [
      "Nghe giọng mẫu rồi nói to. Lexica ghi lại những âm bạn hay nói sai, như think với sink, rồi vẽ khẩu hình hai âm cạnh nhau để bạn thấy lưỡi đặt sai ở đâu.",
    ],
    img: "/shots/lexica-phatam.png",
    alt: "Màn hình Lexica: những âm hay sai trong 14 ngày và hình so sánh khẩu hình giữa âm th trong think và âm s trong sink",
  },
];

export function BetaSteps() {
  const [on, setOn] = useState(0);
  // Plays through the steps on its own while on screen, until the visitor clicks
  const [auto, setAuto] = useState(true);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // With reduced motion it never counts as "seen", so it never plays on its own
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || !seen) return;
    const t = setTimeout(() => setOn(i => (i + 1) % STEPS.length), AUTO_MS);
    return () => clearTimeout(t);
  }, [auto, seen, on]);
  const pick = (i: number) => {
    setAuto(false);
    setOn(i);
  };
  const s = STEPS[on];
  return (
    <div className="s-wrap" ref={box}>
      <div className="s-tabs" role="tablist" aria-label="Bốn bước của một từ">
        {STEPS.map((x, i) => (
          <button
            key={x.name}
            type="button"
            role="tab"
            id={`s-tab-${i}`}
            aria-selected={on === i}
            aria-controls="s-panel"
            className={`s-tab${on === i ? " on" : ""}`}
            onClick={() => pick(i)}
          >
            <span className="s-n">{i + 1}</span>
            {x.name}
            {auto && seen && on === i && <span key={on} className="s-bar" style={{ animationDuration: `${AUTO_MS}ms` }} />}
          </button>
        ))}
      </div>
      <div className="s-panel b-panel" role="tabpanel" id="s-panel" aria-labelledby={`s-tab-${on}`}>
        <div className="s-copy s-anim" key={`c${on}`}>
          <p className="s-k">Bước {on + 1} / 4</p>
          <h3 className="b-h">{s.title}</h3>
          {s.text.map(t => <p key={t}>{t}</p>)}
          {on < 3 && (
            <button type="button" className="s-next" onClick={() => pick(on + 1)}>
              Xem bước tiếp theo: {STEPS[on + 1].name} →
            </button>
          )}
        </div>
        <figure className="b-shot s-shot s-anim" key={`f${on}`}>
          <img src={s.img} alt={s.alt} width={780} height={1180} />
        </figure>
      </div>
    </div>
  );
}
