/* eslint-disable @next/next/no-img-element -- plain static images, the page is small */
import type { Metadata } from "next";
import { BetaForm } from "@/components/BetaForm";
import { HeroSentence } from "@/components/HeroSentence";
import { BETA_DEADLINE, BETA_SLOTS } from "@/lib/links";

export const metadata: Metadata = {
  title: "Lexica beta: đăng ký thử trước mọi người",
  description: "Lexica cho từ mới đến trong câu tiếng Việt chêm tiếng Anh. Đăng ký vào nhóm thử đầu tiên: dùng sớm, góp ý thật, thấy ý kiến của bạn đổi app.",
};

const GIVES: [string, string][] = [
  ["Dùng bản thử sớm", "Bạn dùng Lexica trước khi mình mở rộng cho mọi người."],
  ["Ý kiến của bạn đổi app thật", "Sửa xong, mình nhắn lại bạn đã giúp sửa gì."],
  ["Nói chuyện 15 phút", "Một số bạn mình hẹn nói chuyện ngắn để hỏi sâu hơn. Không phải ai cũng có; mình sẽ nhắn trước."],
];
const ASKS: [string, string][] = [
  ["Dùng app vài ngày", "Không cần dùng mỗi ngày."],
  ["Trả lời 3 câu hỏi ngắn", "Dùng thấy sao, chỗ nào khó hiểu, ngày mai có muốn dùng lại không."],
  ["Nói thật", "Kể cả điều chưa ổn. Đó là thứ mình cần nhất."],
];

const Marker = ({ children }: { children: React.ReactNode }) => <span className="b-m">{children}</span>;

export default function Beta() {
  const facts = [BETA_SLOTS ? `${BETA_SLOTS} chỗ đợt đầu` : null, BETA_DEADLINE ? `nhận đăng ký đến ${BETA_DEADLINE}` : null, "không thu tiền"].filter(Boolean).join(" · ");
  return (
    <main>
      <div className="b-wrap">
        <header className="b-top">
          
          <img src="/brand/lexica-wordmark-dark.svg" alt="Lexica" />
          <span className="b-mono">beta · nhóm thử đầu tiên</span>
          <a className="b-go" href="#dang-ky">Đăng ký ↓</a>
        </header>

        <section className="b-hero">
          <p className="b-mono">Học từ tiếng Anh cho người Việt</p>
          <h1 className="b-display" aria-live="off">
            <HeroSentence />
          </h1>
          <p className="b-lead">
            Hồi học tiếng Anh mình toàn học kiểu &quot;late = trễ, muộn&quot;, tới lúc kẹt xe cần nhắn sếp thì đầu trống trơn. Lexica cho từ mới đến trong câu tiếng Việt quen thuộc, rồi dần chuyển sang đoạn tiếng Anh dài hơn. App còn đang làm dở, nên mình mở một nhóm thử nhỏ.
          </p>
          <a className="b-cta" href="#dang-ky">Vào danh sách thử</a>
          <p className="b-mono b-facts">{facts}</p>
        </section>

        <section className="b-sec">
          <p className="b-mono">01 · Cách học</p>
          <h2 className="b-display">Một cụm đi từ câu Việt sang câu Anh.</h2>
          <p className="b-sub">Cụm mới đến trước trong câu bạn nói hằng ngày. Quen rồi, câu dài dần sang tiếng Anh.</p>
          <ol className="b-ladder">
            <li><span className="b-mono">1</span><span>Sáng nay kẹt xe, em <Marker>running late</Marker> chừng mười lăm phút.</span></li>
            <li><span className="b-mono">2</span><span>Sáng nay kẹt xe, I&apos;m <Marker>running late</Marker> khoảng mười lăm phút.</span></li>
            <li><span className="b-mono">3</span><span>I&apos;m <Marker>running late</Marker>, I&apos;ll be there in fifteen minutes.</span></li>
          </ol>
          <p className="b-mono b-note">Ví dụ minh hoạ ý tưởng, không phải màn hình app.</p>
        </section>

        <section className="b-sec">
          <p className="b-mono">02 · Bản thử hiện tại</p>
          <h2 className="b-display">App trông như thế này.</h2>
          <div className="b-shots">
            <figure><img src="/shots/lexica-cloze.png" alt="Màn hình Điền đoạn của Lexica: chọn từ điền vào chỗ trống" /></figure>
            <figure><img src="/shots/lexica-detective.png" alt="Một màn hình luyện từ của Lexica" /></figure>
          </div>
          <p className="b-mono b-note">Ảnh chụp từ bản thử, có thể khác khi bạn vào.</p>
        </section>

        <section className="b-sec">
          <p className="b-mono">03 · Nhóm thử</p>
          <h2 className="b-display">Bạn được gì, mình nhờ gì.</h2>
          <div className="b-terms">
            <div>
              <p className="b-mono">Bạn được</p>
              <ol>
                {GIVES.map(([t, d], i) => (
                  <li key={t}><span className="b-mono">{i + 1}</span><span><b>{t}</b><span className="b-d">{d}</span></span></li>
                ))}
              </ol>
            </div>
            <div>
              <p className="b-mono">Mình nhờ bạn</p>
              <ol>
                {ASKS.map(([t, d], i) => (
                  <li key={t}><span className="b-mono">{i + 1}</span><span><b>{t}</b><span className="b-d">{d}</span></span></li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="b-sec" id="dang-ky">
          <div className="b-signup">
            <div>
              <p className="b-mono">04 · Đăng ký</p>
              <h2 className="b-display">Vào danh sách thử.</h2>
              <p className="b-sub">Mình mời theo từng đợt nhỏ, nên đăng ký chưa chắc được mời ngay. Khi tới lượt, mình nhắn bạn.</p>
            </div>
            <BetaForm />
          </div>
        </section>

        <footer className="b-foot">
          <span className="b-mono">Lexica là một phần của Cortex</span>
          <span className="b-mono">Chưa thu tiền ở đợt này</span>
        </footer>
      </div>
    </main>
  );
}
