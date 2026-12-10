/* eslint-disable @next/next/no-img-element -- plain static images, the page is small */
import type { Metadata } from "next";
import { BetaForm } from "@/components/BetaForm";
import { BETA_DEADLINE, BETA_SLOTS } from "@/lib/links";

export const metadata: Metadata = {
  title: "Lexica: đăng ký thử trước mọi người",
  description: "Học từ tiếng Anh qua câu tiếng Việt bạn nói hằng ngày. Đăng ký vào nhóm thử đầu tiên của Lexica.",
};

const WHY: [string, string][] = [
  ["Học trong câu bạn thật sự nói", "Từ mới đến cùng cả câu tiếng Việt quen thuộc, không phải một danh sách từ rời."],
  ["Chỉ đếm từ bạn dùng được", "Mỗi từ đi qua bốn bước: hiểu, nhớ, gặp lại, dùng. App chỉ tính từ đã tới bước cuối."],
  ["Nói thành tiếng", "Bạn nghe mẫu, nói, rồi xem máy nghe được gì để biết chỗ cần sửa."],
];
const GIVES: [string, string][] = [
  ["Dùng bản thử sớm", "Bạn dùng Lexica trước khi mình mở cho mọi người."],
  ["Ý kiến của bạn đổi app thật", "Sửa xong, mình nhắn lại bạn đã giúp sửa gì."],
  ["Nói chuyện 15 phút", "Một số bạn mình hẹn nói chuyện ngắn. Mình sẽ nhắn trước."],
];
const ASKS: [string, string][] = [
  ["Dùng app vài ngày", "Không cần dùng mỗi ngày."],
  ["Trả lời 3 câu hỏi ngắn", "Dùng thấy sao, chỗ nào khó hiểu, ngày mai có muốn dùng lại không."],
  ["Nói thật", "Kể cả điều chưa ổn. Đó là thứ mình cần nhất."],
];
const FAQ: [string, string][] = [
  ["Có mất tiền không?", "Không. Đợt thử này mình không thu tiền."],
  ["Thông tin của mình dùng vào đâu?", "Chỉ để mình nhắn mời bạn thử. Mình xoá hết sau khi đợt thử beta diễn ra."],
  ["Bao giờ mình được mời?", "Mình mời theo từng đợt nhỏ và nhắn qua Zalo hoặc email bạn để lại. Đăng ký chưa chắc được mời ngay."],
];

export default function Beta() {
  const facts = [BETA_SLOTS ? `${BETA_SLOTS} chỗ đợt đầu` : null, BETA_DEADLINE ? `nhận đăng ký đến ${BETA_DEADLINE}` : null, "không thu tiền"].filter(Boolean).join(" · ");
  return (
    <main>
      <div className="b-wrap">
        <header className="b-top">
          <img src="/brand/lexica-wordmark-dark.svg" alt="Lexica" />
          <a className="b-btn is-small" href="#dang-ky">Đăng ký</a>
        </header>

        <section className="b-hero">
          <div>
            <h1 className="b-h b-h1">Học từ tiếng Anh qua câu tiếng Việt bạn nói hằng ngày.</h1>
            <p className="b-lead">Lexica cho từ mới đến trong câu tiếng Việt quen thuộc, rồi dần chuyển sang đoạn tiếng Anh dài hơn. Mình đang mở nhóm thử đầu tiên.</p>
            <a className="b-btn" href="#dang-ky">Đăng ký thử</a>
            <p className="b-sm">{facts}</p>
          </div>
          <figure className="b-shot">
            <img src="/shots/lexica-cloze.png" alt="Màn hình Điền đoạn của Lexica: chọn từ điền vào chỗ trống" />
          </figure>
        </section>

        <section className="b-sec">
          <h2 className="b-h b-h2">Vì sao khác</h2>
          <div className="b-three">
            {WHY.map(([t, d]) => (
              <div key={t}>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="b-sec">
          <h2 className="b-h b-h2">Nhóm thử</h2>
          <div className="b-two">
            <div>
              <p className="b-sm">Bạn được</p>
              {GIVES.map(([t, d]) => (
                <article key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
            <div>
              <p className="b-sm">Mình nhờ bạn</p>
              {ASKS.map(([t, d]) => (
                <article key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="b-sec" id="dang-ky">
          <div className="b-formwrap">
            <h2 className="b-h b-h2">Đăng ký thử</h2>
            <p className="b-lead">Chỉ cần tên và cách liên hệ. Mình nhắn bạn khi tới lượt.</p>
            <BetaForm />
          </div>
        </section>

        <section className="b-sec">
          <h2 className="b-h b-h2">Hỏi nhanh</h2>
          <div className="b-faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="b-foot">
          <p className="b-sm">Lexica là một phần của Cortex.</p>
        </footer>
      </div>
    </main>
  );
}
