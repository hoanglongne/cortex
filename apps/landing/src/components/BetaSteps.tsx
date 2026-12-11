"use client";
/* eslint-disable @next/next/no-img-element -- plain static screenshots */

import { useState } from "react";

/** The four steps a word goes through in Lexica (see apps/lexica OnboardingModal), each with a real screenshot. */
const STEPS = [
  {
    name: "Hiểu",
    title: "Hiểu nghĩa ngay trong câu",
    text: [
      "Từ mới xuất hiện giữa một câu tiếng Việt mà bạn có thể nói hằng ngày, nên bạn đoán được nghĩa nhờ ngữ cảnh thay vì phải học thuộc lòng.",
      "Khi bạn bấm “Đã nhớ”, app sẽ hỏi lại một câu ngắn để chắc là bạn hiểu đúng, chứ không phải chỉ lướt qua.",
    ],
    img: "/shots/lexica-hieu.png",
    alt: "Màn hình Lexica: câu tiếng Việt có cụm how do I get to và câu hỏi từ này nghĩa là gì",
  },
  {
    name: "Nhớ",
    title: "Nhớ lại vào những ngày sau",
    text: [
      "Hiểu hôm nay thì chưa đủ. Lexica sẽ nhắc bạn ôn lại từ đó vào những ngày sau, và chỉ khi bạn nhớ đúng ở hai ngày khác nhau thì từ mới được tính là đã nhớ.",
      "Nếu ôn mà trả lời sai, từ sẽ quay lại để bạn ôn thêm, nhưng những gì bạn đã làm được ở các bước sau vẫn được giữ nguyên.",
    ],
    img: "/shots/lexica-nho.png",
    alt: "Màn hình Lexica sau một phiên học: 5 từ mới, nhắc vài ngày nữa ôn đúng hai lần",
  },
  {
    name: "Gặp",
    title: "Gặp lại từ trong hội thoại thật",
    text: [
      "Sau khi học, bạn đọc một đoạn hội thoại tiếng Anh ngắn, chừng một đến hai phút. Những từ bạn đã học được tô màu, để bạn nhận ra chúng khi chúng xuất hiện trong một cuộc nói chuyện thật.",
      "Gặp câu nào chưa hiểu, bạn chỉ cần bấm vào câu đó để xem nghĩa tiếng Việt.",
    ],
    img: "/shots/lexica-gap.png",
    alt: "Màn hình Lexica: đoạn hội thoại tiếng Anh, các cụm đã học được tô màu",
  },
  {
    name: "Dùng",
    title: "Nói ra thành tiếng",
    text: [
      "Bước cuối cùng là nói. Bạn nghe giọng mẫu, đọc to cụm từ, rồi tự nói một câu tiếng Anh trong một tình huống cho sẵn, chẳng hạn rủ ai đó cùng dọn nhà.",
      "Máy sẽ nghe bạn nói và cho bạn biết nó nghe được gì. Chỉ khi nói được như vậy, Lexica mới tính là bạn đã thật sự biết từ đó.",
    ],
    img: "/shots/lexica-dung.png",
    alt: "Màn hình Lexica: luyện nói cụm clean up, có nút nghe mẫu chậm, mẫu thường và nút Nói",
  },
];

export function BetaSteps() {
  const [on, setOn] = useState(0);
  const s = STEPS[on];
  return (
    <div className="s-wrap">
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
            onClick={() => setOn(i)}
          >
            <span className="s-n">{i + 1}</span>
            {x.name}
          </button>
        ))}
      </div>
      <div className="s-panel b-panel" role="tabpanel" id="s-panel" aria-labelledby={`s-tab-${on}`}>
        <div className="s-copy">
          <p className="s-k">Bước {on + 1} / 4</p>
          <h3 className="b-h">{s.title}</h3>
          {s.text.map(t => <p key={t}>{t}</p>)}
          {on < 3 && (
            <button type="button" className="s-next" onClick={() => setOn(on + 1)}>
              Xem bước tiếp theo: {STEPS[on + 1].name} →
            </button>
          )}
        </div>
        <figure className="b-shot s-shot">
          <img key={s.img} src={s.img} alt={s.alt} width={780} height={1180} />
        </figure>
      </div>
    </div>
  );
}
