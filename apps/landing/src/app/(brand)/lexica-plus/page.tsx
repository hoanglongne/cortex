import type { Metadata } from "next";
import { Hand, Note, Squiggle } from "@/components/brand/doodle";
import { Button } from "@/components/brand/ui";
import { LEXICA_URL } from "@/lib/links";

export const metadata: Metadata = {
  title: "Lexica Plus",
  description: "Học từ, ôn và luyện nói vẫn miễn phí. Plus thêm lượt AI mỗi ngày cho bài đọc, chữa câu, nhận dạng giọng và giọng đọc.",
};

const PLANS: [string, string, string][] = [
  ["1 tháng", "79.000đ", "Thử trước"],
  ["3 tháng", "199.000đ", "Khoảng 66.000đ mỗi tháng"],
  ["1 năm", "649.000đ", "Khoảng 54.000đ mỗi tháng"],
];

const ROWS: [string, string, string][] = [
  ["Học từ, ôn, Album, trò chơi", "Đủ", "Đủ"],
  ["Luyện nói, chấm phát âm trên máy", "Không giới hạn", "Không giới hạn"],
  ["Sao lưu, đồng bộ nhiều máy", "Có", "Có"],
  ["Bài đọc viết riêng cho từ của bạn", "2 mỗi ngày", "5 mỗi ngày"],
  ["AI chữa câu của bạn", "5 mỗi ngày", "30 mỗi ngày"],
  ["Nhận dạng giọng trên máy chủ", "10 mỗi ngày", "50 mỗi ngày"],
  ["Giọng tự nhiên cho câu chưa có sẵn", "Dùng giọng làm sẵn và giọng máy", "50 mỗi ngày"],
];

const FAQ: [string, string][] = [
  ["Hết hạn thì sao?", "Bạn quay về gói miễn phí. Từ đã học, tiến độ và sao lưu vẫn còn nguyên."],
  ["Có tự trừ tiền không?", "Không. Mỗi lần mua là một lần trả, hết hạn thì thôi."],
  ["Học viên trong lớp có phải mua không?", "Không. Khi đang ở trong lớp có giáo viên giao bài, bạn tự có Plus. Rời lớp thì hết."],
];

export default function LexicaPlus() {
  const buy = `${LEXICA_URL}/plus`;
  return (
    <main className="mx-auto max-w-3xl px-5 py-14 md:py-20">
      <Hand className="block -rotate-1">lexica plus</Hand>
      <h1 className="mt-2 font-serif text-4xl font-semibold leading-[1.08] md:text-6xl">Học vẫn miễn phí. Plus là thêm lượt AI.</h1>
      <p className="mt-6 text-lg leading-relaxed text-ink-2">
        Mọi thứ để học và nhớ từ đều miễn phí. Plus chỉ bán phần tốn tiền máy chủ: bài đọc riêng, chữa câu, nhận dạng giọng và giọng đọc, với hạn mức mỗi ngày cao hơn.
      </p>
      <Squiggle className="mt-6" />

      <div className="mt-8 overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="font-serif">
              <th className="py-2 pr-3" />
              <th className="py-2 pr-3">Miễn phí</th>
              <th className="py-2">Plus</th>
            </tr>
          </thead>
          <tbody className="text-ink-2">
            {ROWS.map(([a, b, c]) => (
              <tr key={a} className="border-t border-ink/10">
                <td className="py-2 pr-3">{a}</td>
                <td className="py-2 pr-3">{b}</td>
                <td className="py-2 font-semibold text-ink">{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 font-serif text-2xl font-semibold">Giá</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {PLANS.map(([n, p, d]) => (
          <li key={n}>
            <Note tone="sun" tilt={0} className="!p-5">
              <p className="font-serif text-lg font-semibold">{n}</p>
              <p className="mt-1 font-serif text-3xl font-semibold">{p}</p>
              <p className="mt-1 text-sm text-ink-2">{d}</p>
            </Note>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Button href={buy}>Xem Plus trong Lexica</Button>
      </div>

      <h2 className="mt-12 font-serif text-2xl font-semibold">Hay hỏi</h2>
      <dl className="mt-4 space-y-5">
        {FAQ.map(([q, a]) => (
          <div key={q}>
            <dt className="font-serif text-lg font-semibold">{q}</dt>
            <dd className="mt-1 leading-relaxed text-ink-2">{a}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
