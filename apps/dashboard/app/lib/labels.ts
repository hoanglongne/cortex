import type { ChannelKind, ChannelStatus, ContentFormat, ContentStatus, DecisionGroup, Platform, QuoteKind, Signal, Source, Stage, Workstream } from './types';

export const WORKSTREAM: Record<Workstream, string> = {
    phong_van: 'Phỏng vấn',
    noi_dung: 'Nội dung',
    giao_vien: 'Giáo viên',
    san_pham: 'Sản phẩm',
    khac: 'Khác',
};

export const STAGE: Record<Stage, string> = {
    danh_sach: 'Trong danh sách',
    da_moi: 'Đã mời',
    da_pv: 'Đã phỏng vấn',
    dang_dung: 'Đang dùng thử',
    da_bo: 'Đã bỏ',
    tu_choi: 'Từ chối',
};

export const SIGNAL: Record<Signal, string> = {
    tich_cuc: 'Thấy cần',
    trung_tinh: 'Lưng chừng',
    tieu_cuc: 'Không cần / câu chêm "kỳ"',
};

export const SOURCE: Record<Source, string> = {
    pv: 'Phỏng vấn',
    fb: 'Facebook',
    gv: 'Giáo viên',
    tt: 'TikTok',
    th: 'Threads',
    yt: 'YouTube',
    ig: 'Instagram',
    khac: 'Khác',
};

export const PLATFORM: Record<Platform, string> = {
    facebook: 'Facebook',
    tiktok: 'TikTok',
    threads: 'Threads',
    youtube: 'YouTube',
    instagram: 'Instagram',
    khac: 'Khác',
};

export const DECISION_GROUP: Record<DecisionGroup, string> = {
    dinh_vi: 'Định vị',
    gia: 'Giá',
    paywall: 'Gói trả phí',
    san_pham: 'Sản phẩm',
    kenh: 'Kênh',
    van_hanh: 'Vận hành',
    khac: 'Khác',
};

export const FORMAT: Record<ContentFormat, string> = {
    bai_viet: 'Bài viết',
    anh: 'Ảnh / carousel',
    video_ngan: 'Video ngắn',
    video_dai: 'Video dài',
};

export const CONTENT_STATUS: Record<ContentStatus, string> = {
    y_tuong: 'Ý tưởng',
    dang_lam: 'Đang làm',
    cho_duyet: 'Chờ duyệt',
    san_sang: 'Sẵn sàng đăng',
    da_dang: 'Đã đăng',
    luu_tru: 'Lưu trữ',
};

export const CHANNEL_KIND: Record<ChannelKind, string> = {
    nhom: 'Nhóm',
    trang: 'Trang',
    tai_khoan: 'Tài khoản',
    kenh: 'Kênh',
};

export const CHANNEL_STATUS: Record<ChannelStatus, string> = {
    thu: 'Đang thử',
    dang_dung: 'Dùng đều',
    dung: 'Đã dừng',
};

export const QUOTE_KIND: Record<QuoteKind, string> = {
    comment: 'Comment',
    phong_van: 'Phỏng vấn',
    tin_nhan: 'Tin nhắn',
    khac: 'Khác',
};
