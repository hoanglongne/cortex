import type { Metadata } from "next";
import { Hand, Squiggle } from "@/components/brand/doodle";
import { BetaForm } from "@/components/BetaForm";
import { BETA_DEADLINE, BETA_SLOTS } from "@/lib/links";

export const metadata: Metadata = {
  title: "Thử beta Lexica",
  description: "Lexica là app học từ tiếng Anh qua câu tiếng Việt chêm tiếng Anh. Đăng ký vào nhóm thử đầu tiên: dùng sớm, góp ý thật, và thấy ý kiến của bạn đổi app.",
};

const GIVES: [string, string][] = [
  ["Dùng bản thử sớm", "Bạn dùng Lexica trước khi mình mở rộng cho mọi người."],
  ["Ý kiến của bạn đổi app thật", "Sửa xong, mình nhắn lại bạn đã giúp sửa gì."],
  ["Nói chuyện 15 phút", "Một số bạn mình hẹn nói chuyện ngắn để hỏi sâu hơn. Không phải ai cũng có, mình sẽ nhắn trước."],
];

const ASKS = ["Dùng app vài ngày.", "Trả lời 3 câu hỏi ngắn: dùng thấy sao, chỗ nào khó hiểu, ngày mai có muốn dùng lại không.", "Nói thật, kể cả điều chưa ổn."];

export default function Beta() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14 md:py-20">
      <Hand className="block -rotate-1">nhóm thử đầu tiên</Hand>
      <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.08] md:text-6xl">Thử Lexica trước mọi người.</h1>
      <p className="mt-6 text-lg leading-relaxed text-ink-2">
        Hồi học tiếng Anh mình toàn học kiểu &quot;late = trễ, muộn&quot;. Tới lúc kẹt xe cần nhắn sếp thì đầu trống trơn. Lexica cho từ mới đến trong câu tiếng Việt chêm tiếng Anh, kiểu &quot;em running late chừng mười lăm phút&quot;, để lúc cần, cụm đó tự ra.
      </p>
      <p className="mt-4 leading-relaxed text-ink-2">
        App còn đang làm dở, nên mình mở một nhóm thử nhỏ
        {BETA_SLOTS ? `, khoảng ${BETA_SLOTS} người ở đợt đầu` : ""}. Mình không thu tiền gì ở đợt này.
        {BETA_DEADLINE ? ` Nhận đăng ký đến ${BETA_DEADLINE}.` : ""}
      </p>
      <Squiggle className="mt-6" />

      <h2 className="mt-10 font-serif text-2xl font-semibold">Bạn được gì</h2>
      <ul className="mt-4 space-y-4">
        {GIVES.map(([t, d]) => (
          <li key={t}>
            <p className="font-semibold">{t}</p>
            <p className="mt-0.5 leading-relaxed text-ink-2">{d}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-serif text-2xl font-semibold">Mình nhờ bạn</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink-2">
        {ASKS.map(a => (
          <li key={a}>{a}</li>
        ))}
      </ul>

      <h2 className="mt-12 font-serif text-3xl font-semibold">Đăng ký</h2>
      <p className="mt-2 mb-6 text-ink-2">Mình mời theo từng đợt nhỏ, nên đăng ký chưa chắc được mời ngay. Mình sẽ nhắn bạn khi tới lượt.</p>
      <BetaForm />
    </main>
  );
}
