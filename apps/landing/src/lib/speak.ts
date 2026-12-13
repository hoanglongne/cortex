/** Reads an English phrase aloud with the browser's own voice. Returns false when the browser has none. */
export function speak(text: string): boolean {
  try {
    const s = window.speechSynthesis;
    if (!s) return false;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.95;
    const voices = s.getVoices();
    const v = voices.find(x => x.lang === "en-US") ?? voices.find(x => x.lang.startsWith("en"));
    if (v) u.voice = v;
    s.speak(u);
    return true;
  } catch {
    return false;
  }
}
