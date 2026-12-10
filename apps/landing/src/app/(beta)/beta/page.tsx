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
/** Bar heights of the little voice wave (percent). */
const WAVE = [18, 30, 22, 40, 28, 16, 34, 26, 20, 48, 70, 56, 82, 64, 90, 58, 76, 44, 68, 52, 38, 60, 30, 22, 36, 20, 14, 24];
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
          <div className="b-visual" aria-hidden="true">
            <figure className="b-shot">
              <img src="/shots/lexica-cloze.png" alt="" />
            </figure>
            <div className="b-gloss"><b>running late</b>đang bị trễ, sắp tới muộn</div>
            <div className="b-chat b-panel">
              <p className="b-who"><i>S</i>Nhắn sếp, 7:52</p>
              <div className="b-bub me">Sáng nay kẹt xe, em <span className="b-mk">running late</span> chừng mười lăm phút ạ.</div>
              <div className="b-bub them">Ok em, <span className="b-mk">no worries</span>.</div>
            </div>
          </div>
        </section>

        <section className="b-sec">
          <h2 className="b-h b-h2">Vì sao khác</h2>
          <div className="b-bento">
            <div className="b-card b-panel wide">
              <h3>{WHY[0][0]}</h3>
              <p>{WHY[0][1]}</p>
              <div className="b-pic b-lines">
                <span>Mình <span className="b-mk">touch base</span> vào sáng mai nhé?</span>
                <span>Bạn cứ <span className="b-mk">take your time</span>, không gấp đâu.</span>
              </div>
            </div>
            <div className="b-card b-panel">
              <h3>{WHY[1][0]}</h3>
              <p>{WHY[1][1]}</p>
              <div className="b-pic b-steps">
                <span>1. Hiểu</span><span>2. Nhớ</span><span>3. Gặp lại</span><span className="on">4. Dùng</span>
              </div>
            </div>
            <div className="b-card b-panel full">
              <div>
                <h3>{WHY[2][0]}</h3>
                <p>{WHY[2][1]}</p>
              </div>
              <div>
                <div className="b-wave" aria-hidden="true">
                  {WAVE.map((h, i) => <span key={i} className={i > 8 && i < 22 ? "on" : ""} style={{ height: `${h}%` }} />)}
                </div>
                <p className="b-heard">Máy nghe được: <b>&quot;I&apos;m running late&quot;</b></p>
              </div>
            </div>
          </div>
        </section>

      </div>
      <section className="b-band">
        <div className="b-wrap">
          <h2 className="b-h b-h2">Nhóm thử đầu tiên</h2>
          <p className="b-lead">Một nhóm nhỏ dùng Lexica trước mọi người và nói thật với mình. Đổi lại là vài thứ dưới đây.</p>
          <div className="b-two">
            <div className="b-col">
              <p className="b-colh">Bạn được</p>
              {GIVES.map(([t, d]) => (
                <div className="b-item" key={t}><span className="b-tick">✓</span><div><h3>{t}</h3><p>{d}</p></div></div>
              ))}
            </div>
            <div className="b-col dark">
              <p className="b-colh">Mình nhờ bạn</p>
              {ASKS.map(([t, d], i) => (
                <div className="b-item" key={t}><span className="b-tick">{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div className="b-wrap">

        <section className="b-sec" id="dang-ky" style={{ borderTop: 0 }}>
          <div className="b-signup2">
            <div>
              <h2 className="b-h b-h2">Đăng ký thử</h2>
              <p className="b-lead">Chỉ cần tên và cách liên hệ.</p>
              <ol className="b-next">
                <li data-n="1"><b>Bạn đăng ký</b><span>Mất chưa tới một phút.</span></li>
                <li data-n="2"><b>Mình nhắn khi tới lượt</b><span>Qua Zalo hoặc email bạn để lại. Mình mời theo từng đợt nhỏ.</span></li>
                <li data-n="3"><b>Bạn dùng vài ngày rồi góp ý</b><span>Ba câu hỏi ngắn, nói thật là đủ.</span></li>
              </ol>
            </div>
            <div className="b-formcard b-panel">
              <BetaForm />
            </div>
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
