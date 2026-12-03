"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlipHorizontal2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import type { Scene } from "../lib/script";

/**
 * Full-screen scrolling text to read from while filming on a phone. Shows only what is
 * said (NÓI), optionally the on-screen text as a reminder. Keeps the screen awake where
 * the browser allows it.
 */
export function Teleprompter({
  title,
  scenes,
  onClose,
}: {
  title: string;
  scenes: Scene[];
  onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [speed, setSpeed] = useState(40); // pixels per second
  const [size, setSize] = useState(40);
  const [mirror, setMirror] = useState(false);
  const [hints, setHints] = useState(false);

  // Scroll while playing
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = 0;
    let carry = 0;
    const step = (now: number) => {
      const el = box.current;
      if (el) {
        carry += ((now - last) / 1000) * speed;
        const whole = Math.floor(carry);
        if (whole) {
          el.scrollTop += whole;
          carry -= whole;
        }
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1) {
          setPlaying(false);
          return;
        }
      }
      last = now;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  // 3-2-1 before starting
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);
  const countdown = () => {
    clearTimers();
    setCount(3);
    timers.current = [
      setTimeout(() => setCount(2), 700),
      setTimeout(() => setCount(1), 1400),
      setTimeout(() => {
        setCount(null);
        setPlaying(true);
      }, 2100),
    ];
  };

  // Keep the phone screen on while this is open
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: {
        request: (t: "screen") => Promise<{ release: () => Promise<void> }>;
      };
    };
    nav.wakeLock
      ?.request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      void lock?.release().catch(() => {});
      document.body.style.overflow = prev;
    };
  }, []);

  const toggle = useCallback(() => {
    if (playing) setPlaying(false);
    else if (count === null) countdown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, count]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Close only the teleprompter, not the drawer underneath
        e.stopImmediatePropagation();
        onClose();
      }
      if (e.key === " ") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose, toggle]);

  const restart = () => {
    clearTimers();
    setPlaying(false);
    setCount(null);
    box.current?.scrollTo({ top: 0 });
  };

  const ctl =
    "h-11 min-w-11 px-3 rounded-xl border-2 border-white/80 flex items-center justify-center gap-1.5 text-sm font-bold";

  return (
    <div
      className="fixed inset-0 z-50 bg-ink text-white flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`Teleprompter: ${title}`}
    >
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/20 flex-wrap shrink-0">
        <button
          onClick={toggle}
          className={`${ctl} bg-lime text-ink border-lime`}
          aria-label={playing ? "Tạm dừng" : "Bắt đầu"}
        >
          {playing ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}{" "}
          {playing ? "Dừng" : "Chạy"}
        </button>
        <button onClick={restart} className={ctl} aria-label="Về đầu">
          <RotateCcw className="w-4 h-4" />
        </button>
        <span className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setSpeed((s) => Math.max(10, s - 10))}
            className={ctl}
            aria-label="Chậm hơn"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-xs w-14 text-center tabular-nums">
            tốc độ {speed / 10}
          </span>
          <button
            onClick={() => setSpeed((s) => Math.min(200, s + 10))}
            className={ctl}
            aria-label="Nhanh hơn"
          >
            <Plus className="w-4 h-4" />
          </button>
        </span>
        <span className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setSize((s) => Math.max(24, s - 4))}
            className={ctl}
            aria-label="Chữ nhỏ hơn"
          >
            A-
          </button>
          <button
            onClick={() => setSize((s) => Math.min(80, s + 4))}
            className={ctl}
            aria-label="Chữ to hơn"
          >
            A+
          </button>
        </span>
        <button
          onClick={() => setMirror((m) => !m)}
          className={`${ctl} ${mirror ? "bg-white text-ink" : ""}`}
          aria-label="Lật gương"
          title="Dùng với kính teleprompter"
        >
          <FlipHorizontal2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => setHints((h) => !h)}
          className={`${ctl} ${hints ? "bg-white text-ink" : ""}`}
        >
          Chữ trên hình
        </button>
        <button
          onClick={onClose}
          className={`${ctl} ml-auto`}
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="relative flex-1 min-h-0">
        {/* Reading line: the text crossing it is what to say now */}
        <div
          className="pointer-events-none absolute z-10 left-0 right-0 top-[30vh] h-0.5 bg-lime/60"
          aria-hidden
        />
        <div
          ref={box}
          className="h-full overflow-y-auto"
          onClick={toggle}
          style={mirror ? { transform: "scaleX(-1)" } : undefined}
        >
          <div
            className="px-5 sm:px-10 max-w-3xl mx-auto"
            style={{ paddingTop: "calc(30vh + 8px)", paddingBottom: "70vh" }}
          >
            {scenes.length === 0 && (
              <p className="text-xl">Kịch bản chưa có dòng NÓI: nào.</p>
            )}
            {scenes.map((s, i) => (
              <div
                key={i}
                className="mb-[1.2em]"
                style={{ fontSize: size, lineHeight: 1.35 }}
              >
                {s.say && <p className="font-bold">{s.say}</p>}
                {hints && s.onScreen && (
                  <p
                    className="mt-2 text-lime"
                    style={{ fontSize: Math.max(16, size * 0.45) }}
                  >
                    Chữ: {s.onScreen}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {count !== null && count > 0 && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[160px] font-extrabold text-lime tabular-nums">
            {count}
          </span>
        </div>
      )}
      <p className="text-center text-xs text-white/60 py-1.5 shrink-0">
        Chạm vào chữ hoặc bấm phím cách để chạy / dừng. Dòng xanh là chỗ đang
        đọc.
      </p>
    </div>
  );
}
