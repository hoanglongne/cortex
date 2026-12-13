/* eslint-disable @next/next/no-img-element -- plain static images, the page is small */
import type { Metadata } from "next";
import { BetaForm } from "@/components/BetaForm";
import { BetaMotion } from "@/components/BetaMotion";
import { BetaSteps } from "@/components/BetaSteps";
import { BetaTheme } from "@/components/BetaTheme";
import { BetaTryCard } from "@/components/BetaTryCard";
import { BETA_DEADLINE, BETA_SLOTS, BLEND_URL, LEXICA_URL } from "@/lib/links";

export const metadata: Metadata = {
  title: "Lexica: đăng ký dùng thử",
  description: "Học những cụm tiếng Anh dùng hằng ngày qua câu tiếng Việt quen thuộc, cho tới khi bạn nói được. Đăng ký để được dùng thử Lexica sớm và miễn phí.",
};

/** Real chunks from apps/lexica/app/data/talkCards.ts, for the moving strip. */
const CHUNKS = ["touch base", "heads up", "follow up", "take your time", "on the same page", "get back to", "how do I get to", "I'm running late", "sort out", "come up with", "keep in mind", "run out of", "show up", "I'm full", "a window seat", "fill out"];

const GIVES: [string, string][] = [
  ["Dùng sớm, miễn phí", "Dùng từ ngày đầu mở thử, không mất đồng nào."],
  ["Nhóm hỗ trợ riêng", "Hỏi gì trong nhóm cũng có người trả lời."],
  ["Góp ý được sửa thật", "Bạn góp ý, mình sửa rồi báo lại cho bạn."],
];
const ASKS: [string, string][] = [
  ["Dùng app vài ngày", "Không cần ngày nào cũng học."],
  ["Kể lại trải nghiệm", "Vài câu nhắn trong nhóm là đủ."],
  ["Nói thật lòng", "Kể cả những điều bạn chưa thích."],
];
const PLAY: [string, string, string, string][] = [
  ["/shots/lexica-hanhtrinh.png", "Hành trình", "Leo 7 tầng, chọn vào phòng đánh hay mở kho báu. Trả lời sai là mất tim.", "Trò Hành trình trong Lexica: tầng 3/7, ba trái tim, một câu hỏi bốn đáp án và quyền trợ giúp 50/50"],
  ["/shots/lexica-goctu.png", "Học từ gốc", "Tách một từ khó thành tiền tố, gốc, hậu tố, rồi gặp thêm các từ cùng gốc.", "Màn hình Mổ xẻ từ trong Lexica: từ ABUNDANT tách thành ab-, und-, -ant, gốc und- nghĩa là sóng, kèm các từ cùng gốc"],
  ["/shots/lexica-banhoc.png", "Bạn học", "Học cùng tối đa 5 người bạn, giữ chuỗi ngày học chung và thách đấu nhau.", "Màn hình Bạn học trong Lexica: tuần học của từng bạn, chuỗi đôi và nút Thách đấu"],
  ["/shots/lexica-cau.png", "Một câu hôm nay", "Viết một câu về chính ngày của bạn, dùng từ vừa học.", "Màn hình Một câu hôm nay trong Lexica: câu hỏi và ô viết câu với on the same page"],
];
const DAILY: [string, string][] = [
  ["Ôn", "từ đến hạn"],
  ["Học", "vài từ mới"],
  ["Đọc", "một đoạn ngắn"],
  ["Nói", "thành tiếng"],
];
const FAQ: [string, string][] = [
  ["Đăng ký dùng thử có mất phí không?", "Không. Lexica miễn phí trong suốt thời gian thử nghiệm, và bạn không phải nhập thông tin thanh toán."],
  ["Khi nào thì mình được dùng app?", "Vào ngày mở thử, mình sẽ nhắn cho tất cả mọi người qua Zalo hoặc email đã để lại, kèm đường dẫn vào app và lời mời vào nhóm."],
  ["Nhóm chat chung là gì?", "Là nơi người dùng thử hỏi đáp, báo lỗi và góp ý trực tiếp với người làm Lexica. Nhóm ở Zalo, Telegram hoặc Discord, mình sẽ báo khi gửi lời mời."],
  ["Dùng trên điện thoại hay máy tính?", "Cả hai. Lexica chạy ngay trên trình duyệt, không cần tải từ kho ứng dụng, và bạn có thể thêm ra màn hình chính để mở như app."],
  ["Mới bắt đầu học thì có dùng được không?", "Được. Lexica có cụm từ từ cơ bản tới nâng cao, và một bài kiểm tra khoảng 6 phút để chọn mức hợp với bạn (bỏ qua cũng được)."],
  ["Thông tin của mình được dùng vào việc gì?", "Chỉ để liên hệ khi mở thử và mời bạn vào nhóm. Danh sách sẽ được xoá sau khi đợt dùng thử diễn ra."],
];

export default function Beta() {
  const facts = ["Miễn phí trong thời gian thử nghiệm", BETA_SLOTS ? `${BETA_SLOTS} chỗ cho đợt đầu` : null, BETA_DEADLINE ? `nhận đăng ký tới ${BETA_DEADLINE}` : null].filter(Boolean).join(" · ");
  return (
    <main>
      <BetaMotion />
      <div className="b-wrap">
        <header className="b-top">
          <span>
            <img className="b-logo-d" src="/brand/lexica-wordmark-dark.svg" alt="Lexica" />
            <img className="b-logo-l" src="/brand/lexica-wordmark-light.svg" alt="Lexica" />
          </span>
          <div className="b-top-r">
            <BetaTheme />
            <a className="b-btn is-small" href="#dang-ky">Đăng ký</a>
          </div>
        </header>

        <section className="b-hero">
          <div>
            <h1 className="b-h b-h1">Biết nghĩa rồi mà tới lúc nói vẫn bí?</h1>
            <p className="b-lead">Lexica dạy bạn những cụm tiếng Anh người ta nói hằng ngày, ngay trong câu tiếng Việt quen thuộc, cho tới khi bạn nói được.</p>
            <div className="b-ctas">
              <a className="b-btn" href="#thu">Thử một thẻ, chỉ 30 giây</a>
              <a className="b-btn is-ghost" href="#dang-ky">Đăng ký dùng thử</a>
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
      </div>

      <div className="b-marq" aria-hidden="true">
        <div className="b-marq-in">
          {[0, 1].map(k => (
            <span key={k}>
              {CHUNKS.map(c => <span key={c} className="b-chunk">{c}</span>)}
            </span>
          ))}
        </div>
      </div>

      <div className="b-wrap">
        <section className="b-sec b-rv" id="video">
          <h2 className="b-h b-h2">Xem Lexica trong <span className="b-hl">90 giây</span></h2>
          <p className="b-lead">Một vòng qua những gì bạn sẽ làm trong app: học từ qua câu chêm, luyện nói, ôn lại và học cùng bạn bè.</p>
          <div className="v-frame">
            <video src="/video/lexica-intro.mp4" poster="/video/lexica-intro.jpg" controls playsInline muted preload="none" width={1280} height={720} aria-label="Video giới thiệu Lexica, 90 giây, không có tiếng" />
          </div>
        </section>

        <section className="b-sec b-try b-rv" id="thu">
          <div>
            <h2 className="b-h b-h2">Thử ngay <span className="b-hl">một thẻ</span></h2>
            <p className="b-lead">Đoán nghĩa từ câu, rồi tự dùng nó. Không cần đăng ký.</p>
          </div>
          <BetaTryCard />
        </section>

        <section className="b-sec b-rv" id="cach-hoc">
          <h2 className="b-h b-h2">4 bước để một từ thành <span className="b-hl">của bạn</span></h2>
          <p className="b-lead b-narrow">Lexica chỉ tính là bạn biết một từ khi bạn nói được nó.</p>
          <BetaSteps />
        </section>

        <section className="b-sec b-rv" id="choi">
          <h2 className="b-h b-h2">Học mà như <span className="b-hl">chơi</span></h2>
          <p className="b-lead">Ngoài bài học mỗi ngày còn có 17 trò chơi, phần học từ gốc và bạn học cùng. Từ nào bạn chơi sai sẽ quay lại phần ôn.</p>
          <div className="g-row">
            {PLAY.map(([src, t, d, alt]) => (
              <figure className="g-item" key={t}>
                <div className="b-shot g-shot"><img src={src} alt={alt} loading="lazy" /></div>
                <figcaption><b>{t}</b><span>{d}</span></figcaption>
              </figure>
            ))}
          </div>
          <p className="b-sm g-hint">Vuốt sang để xem thêm →</p>
        </section>

        <section className="b-sec b-rv" id="blend">
          <div className="bl">
            <div>
              <p className="bl-k">Lexica Blend · tiện ích cho Chrome</p>
              <h2 className="b-h b-h2">Đọc báo tiếng Việt, gặp lại <span className="b-hl">từ của bạn</span></h2>
              <p className="b-lead">Bật Blend trên trang bạn hay đọc, như VnExpress hay Tuổi Trẻ. Những từ bạn đang học sẽ hiện bằng tiếng Anh ngay trong câu, chạm vào là thấy nghĩa và nghe phát âm.</p>
              <ul className="bl-list">
                <li>Tự chọn đổi ít hay nhiều từ trên mỗi trang.</li>
                <li>Từ bạn chạm vào sẽ quay lại trong lượt ôn tiếp theo của Lexica.</li>
                <li>Chạy ngay trên máy bạn, không gửi nội dung trang đi đâu.</li>
              </ul>
              {BLEND_URL ? (
                <a className="b-btn" href={BLEND_URL} target="_blank" rel="noopener">Cài Lexica Blend cho Chrome</a>
              ) : (
                <a className="b-btn" href={`${LEXICA_URL}/blend?from=beta`} target="_blank" rel="noopener">Thử Blend ngay trên web</a>
              )}
              <p className="b-sm">{BLEND_URL ? "Miễn phí, cài trên Chrome ở máy tính." : "Bản cài cho Chrome sắp có trên Chrome Web Store. Trong lúc chờ, bạn dán một đoạn văn tiếng Việt vào bản web để thử."}</p>
            </div>
            <figure className="bl-win">
              <div className="bl-bar" aria-hidden="true"><i /><i /><i /></div>
              <img src="/shots/lexica-blend.png" alt="Lexica Blend trên một bài viết tiếng Việt: các từ anxious, feasible, maintain hiện bằng tiếng Anh trong câu, thẻ nghĩa của feasible đang mở" loading="lazy" width={1280} height={800} />
            </figure>
          </div>
        </section>

        <section className="b-sec b-daily b-rv">
          <figure className="b-shot">
            <img src="/shots/lexica-homnay.png" alt="Màn hình Hôm nay của Lexica: 10 thẻ mới đang chờ mở, 9 từ cần ôn, nút Mở phiên hôm nay và bốn phần Ôn, Học, Đọc, Nói" />
          </figure>
          <div>
            <h2 className="b-h b-h2">Mỗi ngày chỉ cần <span className="b-hl">10 phút</span></h2>
            <p className="b-lead">Mở app, bấm “Mở phiên hôm nay” rồi cứ thế đi theo. Lexica tự xếp bài cho bạn theo bốn phần:</p>
            <ol className="d-flow">
              {DAILY.map(([t, d], i) => (
                <li key={t} style={{ animationDelay: `${i * 0.6}s` }}><b>{t}</b><span>{d}</span></li>
              ))}
            </ol>
            <div className="d-stats">
              <div><b>400+</b><span>cụm từ đời thường</span></div>
              <div><b>30</b><span>ngày lộ trình</span></div>
              <div><b>0đ</b><span>khi dùng thử</span></div>
            </div>
          </div>
        </section>

        <section className="b-sec b-rv">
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
          <h2 className="b-h b-h2">Nhóm dùng thử đầu tiên</h2>
          <p className="b-lead">Đăng ký trước, đến ngày mở thử mình nhắn bạn và mời vào nhóm chat chung để hỗ trợ.</p>
          <div className="b-two b-rv">
            <div className="b-col">
              <p className="b-colh">Bạn sẽ có</p>
              {GIVES.map(([t, d]) => (
                <div className="b-item" key={t}><span className="b-tick">✓</span><div><h3>{t}</h3><p>{d}</p></div></div>
              ))}
            </div>
            <div className="b-col dark">
              <p className="b-colh">Mình mong bạn giúp</p>
              {ASKS.map(([t, d], i) => (
                <div className="b-item" key={t}><span className="b-tick">{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="b-wrap">
        <section className="b-sec" id="dang-ky" style={{ borderTop: 0 }}>
          <div className="b-signup2 b-rv">
            <div>
              <h2 className="b-h b-h2">Đăng ký <span className="b-hl">dùng thử</span></h2>
              <p className="b-lead">Chỉ cần tên và Zalo hoặc email.</p>
              <ol className="b-next">
                <li data-n="1"><b>Đăng ký hôm nay</b><span>Mất chưa tới một phút.</span></li>
                <li data-n="2"><b>Nhận tin nhắn ngày mở thử</b><span>Kèm đường dẫn vào app.</span></li>
                <li data-n="3"><b>Vào nhóm và bắt đầu học</b><span>Có người hỗ trợ suốt đợt thử.</span></li>
              </ol>
            </div>
            <div className="b-formcard b-panel">
              <BetaForm />
            </div>
          </div>
        </section>

        <section className="b-sec b-rv">
          <h2 className="b-h b-h2">Câu hỏi thường gặp (FAQ)</h2>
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
