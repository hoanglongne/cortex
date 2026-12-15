/**
 * Hand the script work to an AI without sending anything anywhere: build one block of text to
 * paste into any AI (guide + original request + current script + open change requests), and
 * take the script out of what the AI sends back. Plan: .agents/nang-cap-video-plan-2026-12.md
 */
import type { Issue } from './script-lint';

export type Revision = { id: string; text: string; done: boolean };

const block = (name: string, body: string) => `=== ${name} ===\n${body.trim() || '(trống)'}\n`;

export function buildBrief(input: { guide: string; title: string; hook: string; brief: string; script: string; issues: Issue[]; revisions: Revision[] }): string {
    const open = input.revisions.filter(r => !r.done);
    const hasScript = input.script.trim().length > 0;
    const task = !hasScript
        ? 'Chưa có kịch bản. Nếu yêu cầu gốc còn thiếu, hỏi tôi tối đa 5 câu (mỗi câu kèm mặc định) rồi viết. Nếu đã đủ, viết luôn.'
        : open.length
          ? 'Đã có kịch bản. Sửa theo CÁC YÊU CẦU CHỈNH SỬA, chỉ đổi đúng chỗ được yêu cầu, và trả lại TOÀN BỘ kịch bản trong một khối mã kèm một dòng liệt kê đã đổi gì.'
          : 'Đã có kịch bản và không có yêu cầu chỉnh sửa. Đọc lại, báo các lỗi hoặc điểm yếu bạn thấy (nếu có) và hỏi tôi muốn sửa gì.';
    return [
        'Bạn là AI viết kịch bản video cho dashboard Lexica. Làm đúng theo HƯỚNG DẪN dưới đây. Không bịa số liệu, trích dẫn hay chuyện thật.\n',
        block('VIỆC CẦN LÀM BÂY GIỜ', task),
        block('YÊU CẦU GỐC', input.brief),
        block('TIÊU ĐỀ VÀ CÂU MỞ', `Tiêu đề: ${input.title}\nCâu mở: ${input.hook || '(chưa có)'}`),
        block('KỊCH BẢN HIỆN TẠI', input.script),
        block('LỖI KIỂM TRA HIỆN TẠI', input.issues.length ? input.issues.map(i => `- ${i.level === 'loi' ? 'Lỗi' : 'Lưu ý'}, cảnh ${i.scene} (${i.at}s): ${i.text}`).join('\n') : 'Không có.'),
        block('CÁC YÊU CẦU CHỈNH SỬA CHƯA XONG', open.map((r, i) => `${i + 1}. ${r.text}`).join('\n') || 'Không có.'),
        block('HƯỚNG DẪN', input.guide),
    ].join('\n');
}

/** The script in an AI's answer: the first fenced block, or the whole text when there is none. */
export function extractScript(answer: string): string {
    const fenced = [...answer.matchAll(/```[^\n`]*\n([\s\S]*?)```/g)].map(m => m[1]);
    // A fence that holds scenes ([0-5s]) is the script; otherwise take the first one
    const script = fenced.find(f => /^\s*\[\s*\d/m.test(f)) ?? fenced[0] ?? answer;
    return script.trim();
}

export const newRevisionId = () => Math.random().toString(36).slice(2, 10);
