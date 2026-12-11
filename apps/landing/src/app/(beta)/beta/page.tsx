/* eslint-disable @next/next/no-img-element -- plain static images, the page is small */
import type { Metadata } from "next";
import { BetaForm } from "@/components/BetaForm";
import { BetaMotion } from "@/components/BetaMotion";
import { BetaSteps } from "@/components/BetaSteps";
import { BetaTryCard } from "@/components/BetaTryCard";
import { BETA_DEADLINE, BETA_SLOTS } from "@/lib/links";

export const metadata: Metadata = {
  title: "Lexica: đăng ký dùng thử",
  description: "Học những cụm tiếng Anh dùng hằng ngày qua câu tiếng Việt quen thuộc, cho tới khi bạn nói được. Đăng ký để được dùng thử Lexica sớm và miễn phí.",
};

/** Real chunks from apps/lexica/app/data/talkCards.ts, for the moving strip. */
const CHUNKS = ["touch base", "heads up", "follow up", "take your time", "on the same page", "get back to", "how do I get to", "I'm running late", "sort out", "come up with", "keep in mind", "run out of", "show up", "I'm full", "a window seat", "fill out"];

const GIVES: [string, string][] = [
  ["Dùng Lexica sớm và miễn phí", "Bạn được dùng app ngay từ ngày đầu mở thử, trước khi Lexica ra mắt chính thức, và không phải trả gì trong suốt thời gian thử nghiệm."],
  ["Có nhóm riêng để hỏi và được hỗ trợ", "Mình sẽ mời bạn vào một nhóm chat chung (Zalo, Telegram hoặc Discord, mình sẽ báo cụ thể sau). Gặp chỗ nào khó hiểu hay bị lỗi, bạn cứ hỏi trong nhóm là sẽ có người trả lời."],
  ["Góp ý của bạn được sửa thật", "Những gì bạn góp ý sẽ được đưa vào các bản cập nhật, và mình sẽ báo lại trong nhóm khi phần đó đã được sửa."],
];
const ASKS: [string, string][] = [
  ["Dùng app trong vài ngày", "Không cần ngày nào cũng học, chỉ cần dùng đủ lâu để cảm nhận xem Lexica có thật sự giúp được bạn hay không."],
  ["Kể lại trải nghiệm của bạn", "Chỗ nào dễ dùng, chỗ nào khó hiểu, và bạn có muốn quay lại học tiếp không. Vài câu nhắn trong nhóm là đủ."],
  ["Nói thật lòng", "Kể cả những điều bạn chưa thích. Đó lại chính là những góp ý giúp Lexica tốt lên nhiều nhất."],
];
const FAQ: [string, string][] = [
  ["Đăng ký dùng thử có mất phí không?", "Không. Lexica hoàn toàn miễn phí trong thời gian thử nghiệm, và bạn không phải nhập thông tin thanh toán ở bất kỳ bước nào."],
  ["Khi nào thì mình được dùng app?", "Vào ngày Lexica mở thử, mình sẽ nhắn cho tất cả những ai đã đăng ký qua Zalo hoặc email bạn để lại, kèm đường dẫn vào app và lời mời vào nhóm hỗ trợ. Bạn không cần làm gì thêm, chỉ cần để ý tin nhắn là được."],
  ["Nhóm chat chung là gì?", "Đó là nơi những người dùng thử hỏi đáp, báo lỗi và góp ý trực tiếp với người làm ra Lexica. Nhóm sẽ ở trên Zalo, Telegram hoặc Discord, mình sẽ báo cụ thể khi gửi lời mời cho bạn."],
  ["Mình dùng Lexica trên điện thoại hay máy tính?", "Cả hai đều được. Lexica chạy ngay trên trình duyệt, nên bạn dùng được trên iPhone, Android hay máy tính mà không cần tải gì từ kho ứng dụng. Nếu muốn, bạn có thể thêm Lexica ra màn hình chính để mở nhanh như một app bình thường."],
  ["Mình mới bắt đầu học tiếng Anh thì có dùng được không?", "Được. Lexica có các cụm từ cho nhiều trình độ, từ cơ bản tới nâng cao. Bạn có thể làm một bài kiểm tra ngắn khoảng 6 phút để app chọn mức phù hợp, hoặc bỏ qua và bắt đầu học ngay."],
  ["Thông tin mình để lại được dùng vào việc gì?", "Chỉ để liên hệ với bạn khi Lexica mở thử và mời bạn vào nhóm hỗ trợ. Thông tin không được dùng vào việc nào khác, và toàn bộ danh sách sẽ được xoá sau khi đợt dùng thử diễn ra."],
];

export default function Beta() {
  const facts = ["Miễn phí trong thời gian thử nghiệm", BETA_SLOTS ? `${BETA_SLOTS} chỗ cho đợt đầu` : null, BETA_DEADLINE ? `nhận đăng ký tới ${BETA_DEADLINE}` : null].filter(Boolean).join(" · ");
  return (
    <main>
      <BetaMotion />
      <div className="b-wrap">
        <header className="b-top">
          <img src="/brand/lexica-wordmark-dark.svg" alt="Lexica" />
          <a className="b-btn is-small" href="#dang-ky">Đăng ký</a>
        </header>

        <section className="b-hero">
          <div>
            <h1 className="b-h b-h1">Biết nghĩa rồi mà tới lúc nói vẫn bí?</h1>
            <p className="b-lead">Lexica giúp bạn học những cụm tiếng Anh người ta vẫn dùng hằng ngày, đặt ngay trong những câu tiếng Việt quen thuộc, để bạn hiểu nhanh, nhớ lâu và nói ra được khi cần.</p>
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
        <section className="b-sec b-try b-rv" id="thu">
          <div>
            <h2 className="b-h b-h2">Thử ngay một thẻ, không cần đăng ký</h2>
            <p className="b-lead">Đây là phiên bản rút gọn của một thẻ học trong Lexica. Bạn đọc câu, đoán nghĩa của cụm từ được tô sáng, rồi thử dùng nó trong một tình huống cụ thể.</p>
            <p className="b-sm">Trong app hiện có hơn 400 cụm từ như vậy, xoay quanh công việc, đi lại, ăn uống, khám bệnh, phỏng vấn và những cuộc trò chuyện hằng ngày.</p>
          </div>
          <BetaTryCard />
        </section>

        <section className="b-sec b-rv" id="cach-hoc">
          <h2 className="b-h b-h2">Học một từ cho tới khi nói được</h2>
          <p className="b-lead b-narrow">Lexica không tính là bạn đã biết một từ chỉ vì bạn từng nhìn thấy nó. Mỗi từ sẽ đi qua bốn bước, và chỉ khi bạn nói được thì app mới tính là xong. Bấm vào từng bước để xem trong app trông như thế nào.</p>
          <BetaSteps />
        </section>

        <section className="b-sec b-daily b-rv">
          <figure className="b-shot">
            <img src="/shots/lexica-xong.png" alt="Màn hình Lexica cuối buổi học: +9 bước tiến hôm nay, số từ ở các bước Hiểu, Nhớ, Gặp, Dùng" />
          </figure>
          <div>
            <h2 className="b-h b-h2">Mỗi ngày chỉ cần khoảng 10 phút</h2>
            <p className="b-lead">Bạn không phải tự nghĩ hôm nay nên học gì. Chỉ cần bấm “Bắt đầu hôm nay”, Lexica sẽ dẫn bạn đi lần lượt qua bốn phần: ôn lại từ cũ, học từ mới, đọc một đoạn hội thoại ngắn và luyện nói.</p>
            <p className="b-lead">Cuối buổi, bạn thấy rõ hôm nay mình đã tiến thêm bao nhiêu bước, và có bao nhiêu từ đang ở mỗi bước.</p>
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
          <p className="b-lead">Bạn đăng ký từ bây giờ. Đến ngày Lexica mở thử, mình sẽ liên hệ với bạn và mời bạn vào một nhóm chat chung, nơi bạn được hỗ trợ trong lúc dùng app và góp ý trực tiếp với người làm ra nó.</p>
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
              <h2 className="b-h b-h2">Đăng ký dùng thử</h2>
              <p className="b-lead">Bạn chỉ cần để lại tên và Zalo hoặc email, mất chưa tới một phút.</p>
              <ol className="b-next">
                <li data-n="1"><b>Bạn đăng ký ngay hôm nay</b><span>Điền tên và cách liên hệ vào form bên cạnh là xong.</span></li>
                <li data-n="2"><b>Mình liên hệ khi Lexica mở thử</b><span>Đến ngày mở thử, mình sẽ nhắn cho tất cả mọi người đã đăng ký, kèm đường dẫn vào app.</span></li>
                <li data-n="3"><b>Bạn vào nhóm và bắt đầu học</b><span>Bạn được thêm vào nhóm chat chung để được hỗ trợ trong suốt thời gian dùng thử.</span></li>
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
