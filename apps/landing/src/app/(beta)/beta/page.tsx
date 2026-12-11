/* eslint-disable @next/next/no-img-element -- plain static images, the page is small */
import type { Metadata } from "next";
import { BetaForm } from "@/components/BetaForm";
import { BetaTryCard } from "@/components/BetaTryCard";
import { BETA_DEADLINE, BETA_SLOTS } from "@/lib/links";

export const metadata: Metadata = {
  title: "Lexica: đăng ký thử trước mọi người",
  description: "Học từ tiếng Anh qua câu tiếng Việt bạn nói hằng ngày. Đăng ký vào nhóm thử đầu tiên của Lexica.",
};

const WHY: [string, string][] = [
  ["Học trong câu bạn thật sự nói", "Từ mới đến cùng cả câu tiếng Việt quen thuộc, không phải một danh sách từ rời."],
  ["Chỉ đếm từ bạn dùng được", "Mỗi từ đi qua bốn bước: hiểu, nhớ, gặp, dùng. App chỉ tính từ đã tới bước cuối."],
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
            <h1 className="b-h b-h1">Biết nghĩa rồi mà tới lúc nói vẫn bí?</h1>
            <p className="b-lead">Lexica dạy những cụm tiếng Anh người ta nói thật, đặt vào câu tiếng Việt bạn hay dùng, rồi cho bạn dùng nó ngay. Mình đang mở nhóm thử đầu tiên.</p>
            <div className="b-ctas">
              <a className="b-btn" href="#thu">Thử một thẻ, 30 giây</a>
              <a className="b-btn is-ghost" href="#dang-ky">Đăng ký thử app</a>
            </div>
            <p className="b-sm">{facts}</p>
          </div>
          <div className="b-visual">
            <figure className="b-shot">
              <img src="/shots/lexica-cham.png" alt="Một thẻ trong Lexica: câu tiếng Việt có cụm how do I get to, bên dưới là nghĩa" />
            </figure>
            <div className="b-gloss" aria-hidden="true"><b>Từ mới nằm trong câu</b>bạn vẫn nói mỗi ngày</div>
          </div>
        </section>

        <section className="b-sec b-try" id="thu">
          <div>
            <h2 className="b-h b-h2">Thử ngay, không cần đăng ký</h2>
            <p className="b-lead">Đây là một thẻ Lexica rút gọn. Đoán nghĩa từ câu, rồi tự dùng nó.</p>
            <p className="b-sm">Trong app có hơn 400 cụm như vậy: đi làm, đi lại, ăn uống, khám bệnh, phỏng vấn, nói chuyện hằng ngày.</p>
          </div>
          <BetaTryCard />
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
                <span>1. Hiểu</span><span>2. Nhớ</span><span>3. Gặp</span><span className="on">4. Dùng</span>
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

        <section className="b-sec">
          <div className="b-note">
            <h2 className="b-h b-h2">Một chút chia sẻ về Lexica</h2>
            <p>Nhiều bạn học tiếng Anh rất chăm, dành nhiều thời gian trong ngày để học nghĩa của nhiều từ vựng. Vậy mà tới lúc cần nói thì chữ lại chạy đi đâu hết.</p>
            <p>Mình nghĩ lý do là do những từ vựng đó được học một mình, tách khỏi câu và khỏi đời sống hằng ngày. Nên Lexica cố gắng làm ngược lại: từ vựng sẽ xuất hiện trong các câu mà chúng ta vẫn nói thường ngày, và chỉ được tính là &ldquo;biết&rdquo; khi bạn dùng được nó thông qua 1 lộ trình cụ thể.</p>
            <p>Đây chỉ mới là khởi đầu của Lexica, nên sản phẩm thật sự rất cần các bạn trải nghiệm và đưa ra những góp ý thật lòng nhất. Nếu bạn cũng từng &ldquo;Biết nghĩa mà không nói được&rdquo;, Lexica rất muốn đồng hành cùng và chứng kiến sự tiến bộ của bạn qua thời gian!</p>
            <p className="b-sign">Lexica</p>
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
