/**
 * What the regulars of Chợ Đêm tell you as they warm to you (design 2.9): three
 * short chapters each, opened by affinity. Each ends on a line of English they
 * picked up at your stall, so the story is about words doing something.
 */
import { affinityBefore, REGULAR_IDS, type Night, type RegularId } from './market';

/** Affinity that opens chapter 1, 2, 3. */
export const CHAPTER_AT = [1, 3, 6] as const;

export interface Chapter { title: string; text: string; en: string; vi: string }

export const STORIES: Record<RegularId, readonly [Chapter, Chapter, Chapter]> = {
    tu: [
        { title: 'Nồi xôi đầu hẻm', text: 'Cô bán xôi hai mươi ba năm, khách Tây tới là cô chỉ biết giơ ngón tay. Bữa nay có ông khách ăn xong cứ đứng cười hoài. Cô bí quá, nói đại câu con chỉ.', en: 'It’s on the house.', vi: 'Món này cô mời.' },
        { title: 'Tấm bảng mới', text: 'Con gái cô vẽ cho tấm bảng hai thứ tiếng. Nó viết “sticky rice”, cô bắt nó viết thêm một dòng. Sáng sau khách xếp hàng tới tận tiệm sửa xe.', en: 'Once it’s gone, it’s gone.', vi: 'Hết là hết, không có nữa đâu.' },
        { title: 'Ông khách quay lại', text: 'Ông khách bữa đó dẫn nguyên gia đình qua, chìa cho cô coi tấm hình chụp nồi xôi, đóng khung treo trong bếp nhà ổng. Cô quay đi lau mắt, đổ thừa khói bếp.', en: 'You made my day.', vi: 'Anh làm tôi vui cả ngày.' },
    ],
    kevin: [
        { title: 'Tiếng Việt của Kevin', text: 'Anh về thăm bà nội, mà bà nói gì anh cũng “dạ” hết. Bà hỏi ăn cơm chưa, anh dạ. Bà hỏi có vợ chưa, anh cũng dạ. Giờ cả xóm đang chờ coi mắt vợ anh.', en: 'It’s a long story.', vi: 'Chuyện dài lắm.' },
        { title: 'Bà nội học ngược', text: 'Bà bắt anh dạy lại tiếng Anh để “nói chuyện cho công bằng”. Bà học đúng một câu, rồi đem ra xài với anh mỗi khi anh xin đi chơi khuya.', en: 'Nice try.', vi: 'Khôn đó, mà không được đâu.' },
        { title: 'Vé một chiều', text: 'Vé về của anh là tuần trước. Anh ra tới sân bay, nghe bà gọi hỏi tối ăn gì, thế là quay xe. Sếp bên kia hỏi chừng nào về, anh trả lời đúng một câu.', en: 'I’m already home.', vi: 'Tôi đang ở nhà rồi.' },
    ],
    na: [
        { title: 'Bài thuyết trình đầu tiên', text: 'Em bị bốc thăm thuyết trình bằng tiếng Anh. Em học thuộc cả bài, đứng lên quên sạch, chỉ nhớ đúng câu chị bán cho em hôm trước. Cả lớp cười, mà cười kiểu dễ thương.', en: 'Bear with me for a second.', vi: 'Chờ em một chút nha.' },
        { title: 'Câu hỏi khó', text: 'Có bạn hỏi vặn em một câu em chịu luôn. Hồi trước chắc em im re, cúi mặt. Lần này em nhìn thẳng, nói một câu, rồi về tra thiệt.', en: 'Let me get back to you on that.', vi: 'Để mình tìm hiểu rồi trả lời bạn sau.' },
        { title: 'Đi xa', text: 'Em đậu học bổng trao đổi một kỳ rồi chị! Em run quá trời. Bữa cuối ghé sạp, em không mua gì hết, em chỉ muốn nói lại cho chị nghe một câu, không vấp chữ nào.', en: 'I couldn’t have done it without you.', vi: 'Không có chị là em không làm được đâu.' },
    ],
    ba: [
        { title: 'Cuốc xe hai trăm ngàn', text: 'Khách Tây đưa chú hai trăm cho cuốc xe năm chục. Chú móc tiền thối mà ổng xua tay lia lịa. Chú không biết ổng cho thiệt hay ổng tưởng giá vậy, đành hỏi cho chắc.', en: 'Are you sure about that?', vi: 'Anh chắc chưa?' },
        { title: 'Kẹt xe', text: 'Bữa mưa kẹt cứng, cô khách phía sau sắp trễ máy bay, thở ngắn thở dài. Chú quẹo vô hẻm, qua ba con hẻm nữa, vừa chạy vừa ngoái lại nói câu mới học.', en: 'I know a shortcut.', vi: 'Tôi biết đường tắt.' },
        { title: 'Năm sao', text: 'Cổ kịp chuyến bay. Tối đó chú nhận được lời nhắn dài thòng, nhờ thằng cháu đọc giùm. Nó đọc xong nói chú nổi tiếng rồi. Chú kêu nó dạy cách trả lời.', en: 'Anytime. Safe flight!', vi: 'Lúc nào cũng được. Bay an toàn nha!' },
    ],
    linh: [
        { title: 'Email lúc 11 giờ đêm', text: 'Sếp chị gửi email lúc 11 giờ đêm, ghi “ASAP”. Chị soạn ba bản, bản nào cũng muốn nghỉ việc. Cuối cùng chị gửi đúng một dòng rồi đi ngủ.', en: 'I’ll look into it first thing tomorrow.', vi: 'Sáng mai tôi xem đầu tiên.' },
        { title: 'Người cướp ý tưởng', text: 'Anh kia trong phòng đem ý tưởng của chị ra trình bày như của ảnh. Cả phòng gật gù. Chị đặt ly cà phê xuống, nói nhẹ hều, mà ảnh đỏ mặt tới chiều.', en: 'As I mentioned last week…', vi: 'Như tôi đã nói tuần trước…' },
        { title: 'Bàn đàm phán', text: 'Chị xin tăng lương. Sếp nói “để xem ngân sách”. Hồi trước chị sẽ dạ rồi về khóc. Lần này chị im lặng năm giây, nói một câu. Tháng sau chị đãi em chầu ốc.', en: 'I was hoping for something closer to that.', vi: 'Tôi mong một con số gần mức đó hơn.' },
    ],
};

export const chaptersOpen = (affinity: number): number => CHAPTER_AT.filter((a) => affinity >= a).length;

/** Chapters a night opened, for its closing screen. */
export function newChapters(n: Night): { id: RegularId; chapter: Chapter }[] {
    return REGULAR_IDS.flatMap((id) => STORIES[id].slice(chaptersOpen(affinityBefore(n, id)), chaptersOpen(n.affinity[id] ?? 0)).map((chapter) => ({ id, chapter })));
}
