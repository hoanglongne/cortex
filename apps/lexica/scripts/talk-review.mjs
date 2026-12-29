// Writes docs/LEXICA_TALK_REVIEW.md: every bundled Giao tiếp card in one table, for a native speaker to go through.
// Also docs/LEXICA_TALK_REVIEW_TOP.md (and .csv, to open in a spreadsheet): only the doubtful ones, as short questions.
//   node --experimental-strip-types scripts/talk-review.mjs
import { writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { TOP } from './talk-review-top.mjs';
// The app's files import each other without an extension; Node needs one.
registerHooks({ resolve: (name, ctx, next) => next(/^\.\.?\/.*[^.]$/.test(name) && !/\.\w+$/.test(name) ? `${name}.ts` : name, ctx) });
const { TALK_CARDS: ALL_CARDS, TALK_RETIRED } = await import('../app/data/talkCards.ts');
// Phrases no longer dealt (too easy, #339) are left out: a reviewer need not spend time on them.
const TALK_CARDS = ALL_CARDS.filter((c) => !TALK_RETIRED.has(c.id));
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const LEVELS = [['beginner', 'Cơ bản'], ['intermediate', 'Trung cấp'], ['advanced', 'Nâng cao']];
let out = `# Duyệt thẻ Giao tiếp đi kèm app (issue #218)

Tạo bằng \`node --experimental-strip-types scripts/talk-review.mjs\` (chạy trong \`apps/lexica\`). **Không sửa file này bằng tay**: sửa thẻ trong \`app/data/talkCards.ts\` rồi tạo lại.

${TALK_CARDS.length} thẻ đang được phát (${TALK_RETIRED.size} thẻ quá dễ đã ngừng phát, không cần duyệt). Thẻ do AI soạn, chưa có người bản ngữ duyệt.

## Người duyệt xem gì
Mỗi thẻ có 6 chỗ cần xem, ghi vào cột cuối nếu có lỗi (bằng "OK" nếu ổn):
1. **Cụm** có thật sự người bản ngữ nói không, và đúng giọng (thân mật, công sở, Mỹ hay Anh)?
2. **Nghĩa** tiếng Việt đúng với nghĩa trong câu?
3. **Câu dùng thật** (tiếng Việt chêm tiếng Anh) nghe tự nhiên không?
4. **Tình huống** có rõ để người học biết nói gì?
5. **Câu mẫu** tiếng Anh đúng ngữ pháp, tự nhiên, có chứa cụm?
6. **Vì sao đáng học** có đúng không, và người đã học tiếng Anh ở trường có thấy cụm này quá dễ không?

Mức độ: Nâng cao là cụm ít gặp hoặc có sắc thái.
`;
for (const [lv, label] of LEVELS) {
    const cards = TALK_CARDS.filter((c) => c.level === lv);
    if (cards.length === 0) continue;
    out += `\n## ${label} (${cards.length})\n\n| Id | Cụm | Nghĩa | Vì sao đáng học | Câu dùng thật | Tình huống | Câu mẫu | Duyệt |\n|---|---|---|---|---|---|---|---|\n`;
    for (const c of cards) out += `| ${c.id} | **${cell(c.word)}** | ${cell(c.translationHint)} | ${cell(c.note)} | ${cell(c.scenario)} | ${cell(c.situation.prompt)} | ${cell(c.situation.model)} | |\n`;
}
writeFileSync(new URL('../../../docs/LEXICA_TALK_REVIEW.md', import.meta.url), out);
console.log('written', TALK_CARDS.length);

const byId = new Map(TALK_CARDS.map((c) => [c.id, c]));
const count = TOP.reduce((n, [, rows]) => n + rows.length, 0);
let top = `# Giao tiếp: ${count} cụm cần hỏi người giỏi tiếng Anh trước (issue #218)

Tạo cùng lúc với \`LEXICA_TALK_REVIEW.md\`. **Không sửa file này bằng tay**: câu hỏi nằm ở \`apps/lexica/scripts/talk-review-top.mjs\`. Bản để điền câu trả lời là \`LEXICA_TALK_REVIEW_TOP.csv\`, mở bằng Google Sheets hay Excel.

Chọn bằng cách đọc cả ${TALK_CARDS.length} cụm. Câu hỏi viết bằng tiếng Anh để người không biết tiếng Việt cũng trả lời được.

**For the reviewer:** these phrases are taught to Vietnamese adults learning English. For each one, read the phrase and our example, then answer the question. Write "OK" if we are right; if not, write what you would say instead. About 30 minutes. If you are unsure, write "not sure".
`;
const csv = [['No', 'Id', 'Phrase', 'Our example', 'Question', 'Your answer']];
let no = 0;
for (const [title, rows] of TOP) {
    top += `\n## ${title} (${rows.length})\n\n| No | Id | Phrase | Our example | Question | Your answer |\n|---|---|---|---|---|---|\n`;
    for (const [id, question] of rows) {
        const c = byId.get(id);
        if (!c) throw new Error(`${id} is no longer dealt: take it out of talk-review-top.mjs`);
        const row = [++no, id, c.word, c.situation.model, question, ''];
        csv.push(row);
        top += `| ${row[0]} | ${id} | **${cell(c.word)}** | ${cell(c.situation.model)} | ${cell(question)} | |\n`;
    }
}
writeFileSync(new URL('../../../docs/LEXICA_TALK_REVIEW_TOP.md', import.meta.url), top);
// The byte order mark makes Excel read it as UTF-8.
writeFileSync(new URL('../../../docs/LEXICA_TALK_REVIEW_TOP.csv', import.meta.url), `\uFEFF${csv.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')}\r\n`);
console.log('top', count);
