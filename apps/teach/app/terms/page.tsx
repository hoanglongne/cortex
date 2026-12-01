import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage from '../components/LegalPage';

export const metadata: Metadata = { title: 'Điều khoản sử dụng · Cortex cho lớp' };

/** Teach's terms (issue #177). A draft to be read by someone with legal knowledge before real centers use it. */
export default function TermsPage() {
    return (
        <LegalPage
            title="Điều khoản sử dụng"
            updated="12/2026"
            intro={<p>Khi tạo tài khoản và dùng Cortex cho lớp, bạn (giáo viên hoặc trung tâm) đồng ý với các điều dưới đây.</p>}
            sections={[
                {
                    title: 'Dịch vụ',
                    body: (
                        <ul>
                            <li>Cortex cho lớp giúp mở lớp, giao bài trong Lexica, điểm danh, theo dõi tiến độ và gửi báo cáo cho phụ huynh.</li>
                            <li>Dịch vụ đang thử nghiệm: có thể đổi, có lúc gián đoạn, và các dự báo có thể chưa đúng. Đừng dùng nó làm nơi lưu hồ sơ duy nhất của trung tâm.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Gói miễn phí',
                    body: <p>Mỗi trung tâm tự đăng ký được dùng miễn phí cho 30 học viên. Khi có gói trả phí, giá và hạn mức sẽ được báo trước; không có khoản thu nào tự động.</p>,
                },
                {
                    title: 'Trách nhiệm của trung tâm',
                    body: (
                        <ul>
                            <li>
                                Trung tâm là bên kiểm soát dữ liệu học viên trong lớp mình (xem <Link href="/privacy" className="underline">Chính sách riêng tư</Link>). Trung tâm cần báo cho học viên, và phụ huynh với em dưới 16 tuổi, rằng lớp dùng Cortex và Lexica.
                            </li>
                            <li>Chỉ gửi link báo cáo cho đúng phụ huynh của em đó.</li>
                            <li>Chỉ dùng số điện thoại khách học thử để liên lạc về việc học.</li>
                            <li>Giữ mật khẩu riêng; mời người dạy bằng chức năng mời, không dùng chung tài khoản.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Không được làm',
                    body: (
                        <ul>
                            <li>Tạo tài khoản hàng loạt, dùng công cụ tự động để làm đầy hệ thống, hay thử vượt quyền vào lớp của trung tâm khác.</li>
                            <li>Đưa nội dung trái pháp luật, quấy rối hay lừa đảo vào tên lớp, bài giao, tin nhắn.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Ngừng dùng',
                    body: <p>Trung tâm ngừng dùng bất cứ lúc nào và xin xoá dữ liệu qua mục Liên hệ. Cortex có thể khoá tài khoản vi phạm mục 4, và sẽ báo cho quản lý trung tâm trước khi xoá dữ liệu, trừ khi luật bắt buộc khác.</p>,
                },
                {
                    title: 'Thay đổi',
                    body: <p>Khi điều khoản đổi, ngày cập nhật ở đầu trang đổi theo. Thay đổi lớn sẽ được báo cho quản lý trung tâm trước khi có hiệu lực.</p>,
                },
            ]}
        />
    );
}
