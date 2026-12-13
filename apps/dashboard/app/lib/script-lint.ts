/**
 * Checks on a script before building: what the video tool would warn about, plus the mistakes
 * that only show after a build (English left outside { }, so the tool asks for a recording).
 * Also the scene templates the "Chèn cảnh" buttons add.
 */
import { getClipUrls } from './clips';
import { getImages } from './images';
import { SCENE_KINDS, type Scene } from './script';
import { sceneOf } from './video-spec';

export type Issue = { scene: number; at: number; level: 'loi' | 'luu-y'; text: string };

const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

/** A stretch of speech that looks English (no Vietnamese letters, several words) yet is outside { }. */
export const looksEnglish = (text: string) => !VI.test(text) && /[a-z]/i.test(text) && text.split(/\s+/).filter(w => /^[a-z']+[.,?!]?$/i.test(w)).length >= 3;

export function lintScript(scenes: Scene[], title = 'Video'): Issue[] {
    const out: Issue[] = [];
    const library = getImages();
    const clips = getClipUrls();
    scenes.forEach((s, i) => {
        const at = Math.round(s.start);
        const warn: string[] = [];
        sceneOf(s, s.start, s.end, title, warn, library, clips);
        for (const w of warn) out.push({ scene: i + 1, at, level: 'luu-y', text: w.replace(/^cảnh [\d.]+s: /, '') });
        if ([...s.sticker].length > 24) out.push({ scene: i + 1, at, level: 'luu-y', text: `NHÃN dài ${[...s.sticker].length} ký tự; chỉ giữ 24 ký tự đầu.` });
        if (!SCENE_KINDS[s.kind]) return; // already said by sceneOf
        for (const p of s.parts) {
            if (p.lang === 'vi' && looksEnglish(p.text))
                out.push({
                    scene: i + 1,
                    at,
                    level: 'loi',
                    text: `"${p.text.slice(0, 48)}${p.text.length > 48 ? '…' : ''}" trông như tiếng Anh nhưng đang nằm ngoài { }, nên máy sẽ đòi bạn thu giọng. Đặt trong { } để AI đọc.`,
                });
        }
        if (!s.say && !s.screen.length && !s.onScreen) out.push({ scene: i + 1, at, level: 'luu-y', text: 'Cảnh trống (không NÓI, không CHỮ), sẽ bị bỏ qua.' });
    });
    return out;
}

/** A block for one kind of scene, to be added after the last one. */
export const SCENE_TEMPLATES: Record<string, string> = {
    title: 'KIỂU: mở đầu\nCHỮ: Tiêu đề lớn\nCHỮ: dòng phụ',
    chat: 'NÓI: {Where are you?} {Running late, be there in 15.}\nKIỂU: tin nhắn\nCHỮ: Sếp: Where are you?\nCHỮ: ✗ I am so sorry for the inconvenience…\nCHỮ: ✓ Running late, be there in 15.',
    email: 'NÓI: {Hi Anna. Quick reminder about the report.}\nKIỂU: thư\nCHỮ: Tới: Anna\nCHỮ: Tiêu đề: Report\nCHỮ: Hi Anna,\nCHỮ: Quick reminder about the report.',
    dialog: 'NÓI: {Can we meet Friday?} {Friday works for me.}\nKIỂU: hội thoại\nCHỮ: Khách: Can we meet Friday?\nCHỮ: Tôi: Friday works for me.',
    'wrong-right': 'NÓI: {I will discuss the problem.}\nKIỂU: sai đúng\nCHỮ: ✗ I will discuss about the problem.\nCHỮ: ✓ I will discuss the problem.\nCHỮ: discuss = bàn về, không cần "about"',
    list: 'NÓI: {Heads up, I am off tomorrow.} {Let me know if that works.}\nKIỂU: danh sách\nCHỮ: Dùng mỗi ngày:\nCHỮ: Heads up, I am off tomorrow.\nCHỮ: Let me know if that works.',
    compare: 'NÓI: {I will discuss about it.} {I will discuss it.}\nKIỂU: so sánh\nCHỮ: Trước | Sau\nCHỮ: discuss about it | discuss it',
    steps: 'NÓI: {Say hi.} {Ask clearly.} {Say thanks.}\nKIỂU: các bước\nCHỮ: Viết thư trong 3 bước:\nCHỮ: Say hi.\nCHỮ: Ask clearly.\nCHỮ: Say thanks.',
    quiz: 'NÓI: {Running late.} {I am sorry for everything.}\nKIỂU: hỏi đáp\nCHỮ: Câu nào tự nhiên hơn?\nCHỮ: ✓ Running late.\nCHỮ: I am sorry for everything.',
    number: 'KIỂU: số\nCHỮ: 3\nCHỮ: nhãn dưới con số\nCHỮ: chú thích nhỏ (không bắt buộc)',
    quote: 'NÓI: {Short sentences sound confident.}\nKIỂU: trích dẫn\nCHỮ: Short sentences sound confident.\nCHỮ: — ai nói',
    artwork: 'NÓI: {Let us grab a coffee.}\nKIỂU: tranh\nCHỮ: cafe\nCHỮ: Đi cà phê',
    definition: 'NÓI: {Postpone means to delay.}\nKIỂU: từ vựng\nCHỮ: postpone\nCHỮ: /pəʊstˈpəʊn/\nCHỮ: dời lại, hoãn\nCHỮ: VD: We postponed the meeting.',
    checklist: 'NÓI: {Check these three things.}\nKIỂU: kiểm tra\nCHỮ: Trước khi gửi mail:\nCHỮ: ✓ Có lời chào\nCHỮ: ✓ Nêu rõ việc cần\nCHỮ: ✗ Viết hoa toàn bộ',
    timeline: 'NÓI: {First learn the basics. Then practise every day.}\nKIỂU: mốc\nCHỮ: Lộ trình 3 tuần:\nCHỮ: Tuần 1: học 10 từ\nCHỮ: Tuần 2: dùng trong câu\nCHỮ: Tuần 3: nói thành tiếng',
    callout: 'NÓI: {Say it out loud.}\nKIỂU: mẹo\nCHỮ: Mẹo nhỏ\nCHỮ: Đọc to mỗi câu hai lần.',
    grid: 'NÓI: {Sorry. Thanks. Please.}\nKIỂU: lưới\nCHỮ: Ba từ hay dùng:\nCHỮ: Sorry | xin lỗi\nCHỮ: Thanks | cảm ơn\nCHỮ: Please | làm ơn',
    percent: 'NÓI: {Most people forget new words in a day.}\nKIỂU: phần trăm\nCHỮ: 75%\nCHỮ: quên sau 1 ngày\nCHỮ: nếu không ôn lại',
    chart: 'NÓI: {Short messages get answered faster.}\nKIỂU: biểu đồ\nCHỮ: Ví dụ minh hoạ:\nCHỮ: Tin dài: 40\nCHỮ: Tin ngắn: 75',
    outro: 'NÓI: {Save this and try one phrase today.}\nKIỂU: kết\nCHỮ: Lưu lại để dùng\nCHỮ: thử 1 câu ngay hôm nay',
};

/** The script with a scene of that kind added at the end, timed after the last scene. */
export function addScene(script: string, scenes: Scene[], kind: string, seconds = 6): string {
    const block = SCENE_TEMPLATES[kind];
    if (!block) return script;
    const from = scenes.length ? Math.ceil(scenes[scenes.length - 1].end) : 0;
    return `${script.trimEnd()}${script.trim() ? '\n\n' : ''}[${from}-${from + seconds}s]\n${block}\n`;
}
