import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage from '../components/LegalPage';

export const metadata: Metadata = { title: 'Chính sách riêng tư · Lexica' };

export default function PrivacyPage() {
    return (
        <LegalPage
            title="Chính sách riêng tư"
            updated="12/2026"
            intro={<p>Lexica (trang web và app trên iPhone, Android) giữ ít dữ liệu nhất có thể. Phần lớn việc học của bạn nằm ngay trên máy bạn. Trang này nói rõ Lexica lưu gì, gửi gì đi đâu, và bạn làm gì được với dữ liệu của mình.</p>}
            sections={[
                {
                    title: 'Dữ liệu nằm trên máy bạn',
                    body: (
                        <ul>
                            <li>Tiến độ học (từ đã học, lịch ôn, chuỗi ngày, câu bạn viết, nơi bạn bắt gặp từ) lưu trên máy bạn: trong trình duyệt nếu bạn dùng web, trong app nếu bạn dùng app.</li>
                            <li>Chấm phát âm bằng gói chấm tải về chạy ngay trên máy, giọng bạn không rời máy.</li>
                            <li>Xoá dữ liệu trình duyệt hoặc gỡ app là xoá phần này, trừ khi bạn đã đăng nhập và sao lưu.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Khi bạn đăng nhập',
                    body: (
                        <ul>
                            <li>Email (và mật khẩu đã mã hoá) để đăng nhập.</li>
                            <li>Bản sao lưu tiến độ học, để bạn học tiếp trên máy khác.</li>
                            <li>Dữ liệu Album, Bạn học, thử thách nếu bạn dùng các phần đó.</li>
                            <li>Lưu trên Supabase (máy chủ đặt tại khu vực châu Á – Thái Bình Dương hoặc nơi khác do nhà cung cấp quản lý), có mã hoá khi truyền.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Giọng nói khi luyện nói',
                    body: (
                        <>
                            <p>Để biết bạn nói gì, app dùng một trong các cách sau, tuỳ máy:</p>
                            <ul>
                                <li><b>Nhận dạng của trình duyệt</b> (Chrome, Safari…): trình duyệt có thể gửi đoạn âm thanh tới máy chủ của hãng (Google, Apple) theo chính sách của họ.</li>
                                <li><b>Máy chủ Cortex</b>: đoạn ghi âm được gửi tới dịch vụ nhận dạng giọng nói (ví dụ Google Gemini) để chuyển thành chữ, rồi bỏ đi. Lexica không lưu bản ghi âm. Trong app trên iPhone, đây là cách dùng chính, vì app không có nhận dạng của trình duyệt.</li>
                            </ul>
                            <p>Bản ghi &quot;Giọng bạn&quot; để nghe lại chỉ nằm trong bộ nhớ của trang hoặc app, mất khi đóng.</p>
                            <p>Trên điện thoại, app xin quyền dùng micro. Chỉ phần Luyện nói dùng micro, và micro tự đóng sau một phút không dùng. Bạn tắt quyền này trong Cài đặt của điện thoại bất cứ lúc nào; học các phần khác vẫn được.</p>
                        </>
                    ),
                },
                {
                    title: 'Giọng đọc và câu nhờ máy nhận xét',
                    body: (
                        <ul>
                            <li>Giọng đọc tự nhiên được tạo bằng dịch vụ giọng nói (Google Gemini) hoặc tạo sẵn: văn bản cần đọc (từ, câu của thẻ) được gửi tới dịch vụ đó để tạo âm thanh.</li>
                            <li>Khi bạn dùng &quot;Một câu hôm nay&quot;, nhờ máy xem câu bạn đã dùng, hoặc tạo bài đọc quanh các từ của bạn, <b>câu bạn viết và các từ đó được gửi</b> tới máy chủ Cortex rồi tới dịch vụ AI (Google Gemini) để nhận xét hoặc viết bài. Đừng viết thông tin cá nhân (tên thật, số điện thoại, địa chỉ) vào các ô này.</li>
                            <li>Lexica không dùng các câu này để quảng cáo.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Báo lỗi tự động',
                    body: <p>Khi app bị lỗi, thông tin kỹ thuật (tên lỗi, vị trí trong mã, trang bạn đang mở không kèm phần sau dấu ?, loại trình duyệt, phiên bản app) được gửi tới dịch vụ theo dõi lỗi (Sentry) để nhóm sửa. Không gửi nội dung thẻ, câu bạn viết, giọng nói hay thông tin tài khoản.</p>,
                },
                {
                    title: 'Lớp học',
                    body: (
                        <ul>
                            <li>Khi bạn vào lớp bằng mã của giáo viên, giáo viên thấy <b>con số</b>: số từ đã học, đã nhớ, số lần luyện, nhóm âm hay sai.</li>
                            <li>Giáo viên <b>không</b> thấy câu bạn viết, giọng bạn, hay nội dung bạn tạo ra.</li>
                            <li>Rời lớp bất cứ lúc nào trong trang Lớp học.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Buổi học thử',
                    body: (
                        <ul>
                            <li>Khi bạn mở link học thử của một trung tâm, bạn làm bài xếp lớp mà không cần tài khoản. Lexica tạo một phiên khách ẩn danh, không có hồ sơ, không sao lưu, không đồng bộ.</li>
                            <li>Trung tâm thấy tên bạn, kết quả bài xếp lớp, và số điện thoại <b>chỉ khi bạn tự nhập và tích đồng ý</b>. Không tích thì số không được lưu.</li>
                            <li>Em dưới 16 tuổi: phụ huynh nhập số điện thoại.</li>
                            <li>Người chưa ghi danh bị xoá khỏi danh sách sau 90 ngày. Trung tâm xoá được ngay. Bạn cũng xin xoá được qua trang Góp ý.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Blend: đọc bài, nút Chia sẻ và tiện ích Chrome',
                    body: (
                        <ul>
                            <li>Khi bạn dán chữ vào Blend, việc đổi từ chạy ngay trên máy bạn. Khi bạn dán link báo, máy chủ Lexica tải bài đó một lần để lấy phần chữ, không lưu lại.</li>
                            <li>Trong app, nút Chia sẻ của điện thoại gửi link hoặc chữ bạn chọn sang Blend, và được xử lý giống như bạn dán vào. App chỉ nhận thứ bạn chủ động chia sẻ.</li>
                            <li>Tiện ích Chrome &quot;Lexica Blend&quot; chỉ chạy trên trang bạn bật. Nó đọc chữ trên trang <b>ngay trong trình duyệt</b> để đổi từ, không gửi nội dung trang hay địa chỉ trang đi đâu.</li>
                            <li>Khi bạn mở Lexica trên cùng trình duyệt, tiện ích đọc lịch ôn của bạn (mã từ và ngày ôn tới) và chuyển cho Lexica những từ bạn đã chạm xem nghĩa. Nếu chưa đăng nhập, việc này chỉ diễn ra trên máy bạn.</li>
                            <li>Nếu bạn đã đăng nhập, Lexica cấp cho tiện ích một mã riêng chỉ làm được hai việc: đọc lịch ôn (mã từ và ngày ôn tới) và gửi các từ bạn đã chạm (mã từ và thời điểm), để dùng được trên mọi máy. Mã không đọc được gì khác trong tài khoản. Đăng nhập lại trên máy khác sẽ cấp mã mới và mã cũ hết hiệu lực.</li>
                            <li>Tiện ích không bao giờ chạy trên trang ngân hàng và ví điện tử, email, y tế, cơ quan nhà nước, trang đăng nhập và thanh toán, trang có ô mật khẩu hoặc số thẻ, cũng như ô nhập chữ hay vùng soạn thảo. Bạn không bật lại được ở những trang này. Gỡ tiện ích là xoá hết dữ liệu của nó.</li>
                            <li>Để ước tính số từ bạn gặp mỗi ngày, tiện ích đếm số trang đã đọc và số từ đã đổi trong 7 ngày, chỉ là con số, lưu trên máy bạn.</li>
                            <li>Khi bạn bấm 👍 hoặc 👎 trên một từ được đổi, Lexica gửi đi mã của luật đổi từ và dấu bạn chọn để sửa những chỗ đổi sai. Không gửi câu, đoạn văn hay địa chỉ trang.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Đo cách dùng app',
                    body: (
                        <ul>
                            <li>App gửi sự kiện ẩn danh (ví dụ &quot;xong phiên học&quot;, &quot;đã luyện nói&quot;) tới PostHog để biết phần nào hữu ích, phần nào khó dùng.</li>
                            <li>Sự kiện gắn với một mã ngẫu nhiên của trình duyệt; nếu bạn đăng nhập thì kèm mã tài khoản. Không gửi câu bạn viết hay giọng bạn.</li>
                            <li>Mỗi tuần một lần, app gửi số đo về lịch ôn: lịch hiện tại và cách tính mới đoán bạn nhớ từ đúng đến đâu, kèm danh sách lượt ôn dạng mã từ, đúng/sai và số ngày giữa hai lần ôn. Chỉ có con số, dùng để chỉnh lịch ôn cho người học Lexica.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Khi bạn mua Lexica Plus',
                    body: (
                        <ul>
                            <li>Lexica lưu đơn hàng gắn với tài khoản: mã đơn, gói, số tiền, thời điểm trả và mã giao dịch PayOS gửi về. Đơn được giữ cả khi bạn xoá tài khoản (bỏ liên kết với tài khoản), vì là chứng từ thu tiền.</li>
                            <li>Bạn trả qua PayOS bằng app ngân hàng. Lexica không thấy và không lưu số tài khoản, thẻ hay mật khẩu ngân hàng của bạn.</li>
                        </ul>
                    ),
                },
                {
                    title: 'Góp ý bạn gửi',
                    body: <p>Nội dung góp ý, liên hệ bạn để lại (nếu có), trang bạn đang ở và loại máy, trình duyệt. Chỉ nhóm làm Lexica đọc, để sửa lỗi và trả lời bạn.</p>,
                },
                {
                    title: 'Chúng tôi không làm',
                    body: (
                        <ul>
                            <li>Không bán dữ liệu của bạn.</li>
                            <li>Không chạy quảng cáo, không chia sẻ dữ liệu cho bên quảng cáo.</li>
                            <li>Không dùng giọng nói của bạn để huấn luyện mô hình nếu bạn chưa đồng ý riêng (ví dụ qua trang ghi âm kiểm định).</li>
                        </ul>
                    ),
                },
                {
                    title: 'Quyền của bạn',
                    body: (
                        <>
                            <p>Theo Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân, bạn có quyền xem, sửa, xoá dữ liệu và rút lại đồng ý.</p>
                            <ul>
                                <li>Xoá dữ liệu trên máy: nút xoá tiến trình trong Cài đặt, xoá dữ liệu trang trong trình duyệt, hoặc gỡ app.</li>
                                <li>Xoá tài khoản và dữ liệu trên máy chủ: nút &quot;Xóa tài khoản&quot; trong Cài đặt, hoặc <Link href="/xoa-tai-khoan" className="underline">trang xóa tài khoản</Link>. Có hiệu lực ngay. Nếu không đăng nhập được, gửi yêu cầu qua <Link href="/feedback" className="underline">trang Góp ý</Link>, nhóm xử lý trong 30 ngày.</li>
                            </ul>
                        </>
                    ),
                },
                {
                    title: 'Người dưới 16 tuổi',
                    body: <p>Nếu bạn dưới 16 tuổi, hãy có sự đồng ý của cha mẹ hoặc người giám hộ trước khi tạo tài khoản. Học không cần tài khoản vẫn được.</p>,
                },
                {
                    title: 'Thay đổi',
                    body: <p>Khi chính sách đổi, ngày cập nhật ở đầu trang sẽ đổi theo. Thay đổi lớn sẽ được báo trong app.</p>,
                },
            ]}
        />
    );
}
