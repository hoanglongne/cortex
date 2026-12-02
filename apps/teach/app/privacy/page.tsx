import type { Metadata } from 'next';
import LegalPage from '../components/LegalPage';

export const metadata: Metadata = { title: 'Chính sách riêng tư · Cortex cho lớp' };

/**
 * Teach's own privacy page (issue #177): the center decides about its students'
 * data (controller), Cortex keeps and processes it for the center (processor).
 * A draft to be read by someone who knows Decree 13/2023 before real centers use it.
 */
export default function PrivacyPage() {
    return (
        <LegalPage
            title="Chính sách riêng tư"
            updated="12/2026"
            intro={
                <p>
                    Cortex cho lớp là công cụ để giáo viên và trung tâm theo dõi lớp học từ vựng. Trang này nói Cortex lưu gì, ai thấy gì, và ai chịu trách nhiệm với dữ liệu của học viên. Việc học của học viên nằm trong app Lexica; chính sách của Lexica nói về phần đó.
                </p>
            }
            sections={[
                {
                    title: 'Ai chịu trách nhiệm với dữ liệu nào',
                    body: (
                        <ul>
                            <li>
                                <b>Trung tâm (hoặc giáo viên tự mở lớp)</b> là bên kiểm soát dữ liệu của học viên trong lớp mình, theo Nghị định 13/2023/NĐ-CP: trung tâm quyết định mở lớp, mời ai, giao bài gì, gửi gì cho phụ huynh.
                            </li>
                            <li>
                                <b>Cortex</b> là bên xử lý: lưu và tính toán dữ liệu đó cho trung tâm, không dùng vào việc khác ngoài các mục dưới đây.
                            </li>
                            <li>Với dữ liệu tài khoản của chính giáo viên và quản lý (email, tên trung tâm), Cortex là bên kiểm soát.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Tài khoản giáo viên và trung tâm',
                    body: (
                        <ul>
                            <li>Email (và mật khẩu đã mã hoá) để đăng nhập.</li>
                            <li>Tên trung tâm, các lớp, lịch học, người dạy trong trung tâm.</li>
                            <li>Lưu trên Supabase (cùng hệ thống với Lexica), có mã hoá khi truyền.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Giáo viên thấy gì về học viên',
                    body: (
                        <ul>
                            <li>Biệt danh học viên tự đặt khi vào lớp, và các con số học: số từ đã học, đã nhớ, ngày học, điểm bài kiểm tra, nhóm âm hay sai.</li>
                            <li>Bài viết và câu trả lời nói <b>chỉ khi học viên tự bấm nộp cho lớp</b>.</li>
                            <li>Điểm danh do giáo viên ghi.</li>
                            <li>Giáo viên không thấy câu học viên viết riêng, giọng nói, hay thông tin tài khoản của học viên.</li>
                            <li>Các dự báo (ví dụ &quot;em có thể bỏ học&quot;) được tính tự động từ các con số trên. Đây là gợi ý để giáo viên để ý, không dùng để quyết định thay giáo viên.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Báo cáo cho phụ huynh',
                    body: (
                        <ul>
                            <li>Giáo viên tạo một link riêng cho phụ huynh của từng em. Ai có link thì xem được báo cáo tuần của em đó, nên chỉ gửi link cho đúng phụ huynh.</li>
                            <li>Tạo link mới là link cũ hết hiệu lực.</li>
                            <li>Báo cáo chỉ gồm số ngày học, vài ví dụ từ đã học, điểm, điểm danh và lời nhắn của giáo viên.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Buổi học thử',
                    body: (
                        <ul>
                            <li>Khách học thử nhập tên, làm bài xếp trình độ, không cần tài khoản.</li>
                            <li>Số điện thoại chỉ được lưu khi khách tự nhập và tích đồng ý. Em dưới 16 tuổi: phụ huynh nhập.</li>
                            <li>Khách chưa ghi danh bị xoá tự động sau 90 ngày. Giáo viên xoá được ngay.</li>
                            <li>Trung tâm chỉ dùng số điện thoại để liên lạc về việc học, không chuyển cho bên khác.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Báo lỗi và đo cách dùng',
                    body: (
                        <ul>
                            <li>
                                Khi trang bị lỗi, thông tin kỹ thuật (tên lỗi, vị trí trong mã, đường dẫn trang không kèm phần sau dấu ?, loại trình duyệt) được gửi tới dịch vụ theo dõi lỗi (Sentry). Không gửi tên học viên, nội dung lớp hay email.
                            </li>
                            <li>Trang gửi sự kiện ẩn danh (ví dụ &quot;đã tạo lớp&quot;, &quot;đã giao bài&quot;, &quot;dự báo này sai&quot;) tới PostHog để biết phần nào hữu ích. Không gửi tên, email hay nội dung bài.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Chúng tôi không làm',
                    body: (
                        <ul>
                            <li>Không bán dữ liệu, không chạy quảng cáo.</li>
                            <li>Không dùng dữ liệu học viên của trung tâm này cho trung tâm khác.</li>
                            <li>Không liên lạc trực tiếp với học viên hay phụ huynh thay trung tâm.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Quyền của học viên, phụ huynh và trung tâm',
                    body: (
                        <ul>
                            <li>Học viên rời lớp bất cứ lúc nào trong Lexica; giáo viên cũng mời em ra khỏi lớp được. Tiến độ học của em vẫn nằm trong Lexica.</li>
                            <li>Học viên hoặc phụ huynh muốn xem, sửa, xoá dữ liệu trong lớp: liên hệ trung tâm trước, vì trung tâm là bên quyết định. Cortex hỗ trợ trung tâm làm việc đó.</li>
                            <li>Trung tâm muốn ngừng dùng và xoá toàn bộ dữ liệu: gửi yêu cầu qua mục Liên hệ dưới đây, nhóm xử lý trong 30 ngày.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Thay đổi',
                    body: <p>Khi chính sách đổi, ngày cập nhật ở đầu trang đổi theo. Thay đổi lớn sẽ được báo cho quản lý trung tâm.</p>,
                },
            ]}
        />
    );
}
