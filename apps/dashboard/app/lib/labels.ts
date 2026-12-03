import type { DecisionGroup, Platform, Signal, Source, Stage, Workstream } from './types';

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
    khac: 'Khác',
};

export const PLATFORM: Record<Platform, string> = {
    facebook: 'Facebook',
    tiktok: 'TikTok',
    threads: 'Threads',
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
