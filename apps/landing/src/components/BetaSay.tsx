"use client";

import { useEffect, useRef, useState } from "react";
import { speak } from "@/lib/speak";

/**
 * "Nói thử": say one word, the browser's speech recognition says what it heard.
 * Each word comes with the sound Vietnamese speakers often swap it for, so a
 * near miss gets a concrete tip. Works where the browser has recognition
 * (Chrome, Edge, Safari); elsewhere only the model voice plays.
 */
const WORDS = [
  { w: "think", miss: ["sink", "thing", "tink"], tip: "Đặt đầu lưỡi giữa hai hàm răng rồi đẩy hơi ra. Nếu máy nghe ra sink, lưỡi bạn đang nằm sau răng." },
  { w: "three", miss: ["tree", "free", "tea"], tip: "Lưỡi chạm nhẹ răng trên, đẩy hơi chứ không bật. Nếu máy nghe ra tree, bạn đang bật lưỡi như âm t." },
  { w: "sheep", miss: ["ship", "cheap", "chip"], tip: "Kéo dài âm ee, miệng hơi cười. Nếu máy nghe ra ship, nguyên âm của bạn đang bị ngắn." },
];

type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; abort(): void;
};
type Phase = "idle" | "listen" | "ok" | "near" | "off" | "none" | "denied";

function recognizer(): Rec | null {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return C ? new C() : null;
}

export function BetaSay() {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [heard, setHeard] = useState("");
  const [can, setCan] = useState(true);
  const rec = useRef<Rec | null>(null);
  const cur = WORDS[i];

  useEffect(() => {
    const t = setTimeout(() => setCan(Boolean(recognizer())), 0);
    return () => { clearTimeout(t); rec.current?.abort(); };
  }, []);

  const listen = () => {
    if (phase === "listen") { rec.current?.abort(); return; }
    const r = recognizer();
    if (!r) { setCan(false); return; }
    rec.current = r;
    r.lang = "en-US";
    r.interimResults = false;
    r.continuous = false;
    r.maxAlternatives = 5;
    let got = false;
    r.onresult = e => {
      got = true;
      const alts = Array.from(e.results[0] ?? []).map(a => a.transcript.trim().toLowerCase());
      const words = (s: string) => s.replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
      const top = alts[0] ?? "";
      setHeard(top);
      if (words(top).includes(cur.w)) setPhase("ok");
      else if (alts.some(a => words(a).includes(cur.w)) || cur.miss.some(m => words(top).includes(m))) setPhase("near");
      else setPhase("off");
    };
    r.onerror = e => {
      got = true;
      setPhase(e.error === "not-allowed" || e.error === "service-not-allowed" ? "denied" : "none");
    };
    r.onend = () => { if (!got) setPhase("none"); };
    setHeard("");
    setPhase("listen");
    try { r.start(); } catch { setPhase("none"); }
  };

  const pick = (n: number) => { rec.current?.abort(); setI(n); setPhase("idle"); setHeard(""); };

  return (
    <div className="say b-panel">
      <div className="say-words" role="tablist" aria-label="Chọn từ để nói">
        {WORDS.map((x, n) => (
          <button key={x.w} type="button" role="tab" aria-selected={i === n} lang="en" className={i === n ? "on" : ""} onClick={() => pick(n)}>{x.w}</button>
        ))}
      </div>
      <p className="say-word" lang="en">{cur.w}</p>
      <div className="say-act">
        <button type="button" className="b-btn is-ghost" onClick={() => speak(cur.w)}>Nghe mẫu</button>
        <button type="button" className={`say-mic${phase === "listen" ? " is-on" : ""}`} onClick={listen} disabled={!can} aria-label={phase === "listen" ? "Dừng nghe" : "Bấm rồi nói"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
          {phase === "listen" ? "Đang nghe…" : "Bấm rồi nói"}
        </button>
      </div>
      <div className="say-out" aria-live="polite">
        {!can ? (
          <p>Trình duyệt này chưa nghe được giọng nói. Bạn mở trang bằng Chrome để thử nhé, còn giờ vẫn bấm Nghe mẫu được.</p>
        ) : phase === "ok" ? (
          <p className="t-in"><b>Máy nghe ra: <span lang="en">{heard}</span> ✓</b> Chuẩn rồi!</p>
        ) : phase === "near" ? (
          <p className="t-in"><b>Máy nghe ra: <span lang="en">{heard || "gần đúng"}</span></b> {cur.tip}</p>
        ) : phase === "off" ? (
          <p className="t-in"><b>Máy nghe ra: <span lang="en">{heard}</span></b> Thử nói chậm và rõ hơn một chút. {cur.tip}</p>
        ) : phase === "none" ? (
          <p className="t-in">Máy chưa nghe thấy gì. Bấm mic, đợi chữ “Đang nghe…” rồi nói to và rõ.</p>
        ) : phase === "denied" ? (
          <p className="t-in">Trình duyệt chưa cho dùng micro. Bấm biểu tượng ổ khoá cạnh địa chỉ trang để cho phép, rồi thử lại.</p>
        ) : (
          <p>Nghe mẫu trước, rồi bấm mic và nói từ này.</p>
        )}
      </div>
      <p className="say-note">Giọng nói được gửi tới dịch vụ nhận dạng của trình duyệt (trên Chrome là máy chủ Google). Lexica không ghi âm và không lưu lại.</p>
    </div>
  );
}
