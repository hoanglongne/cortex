'use client';

import { Suspense, useEffect, useState } from 'react';
import CortexSection from '../components/CortexSection';
import LearningSettings, { SettingsCard, ToggleRow } from '../components/LearningSettings';
import DeviceVoiceCard from '../components/DeviceVoiceCard';
import { Emblem } from '../components/brand/Emblem';
import { buttonClass } from '../components/ui';
import { SectionHero } from '../components/ui/SectionHero';
import AuthGate from '../components/AuthGate';
import DeleteAccount from '../components/DeleteAccount';
import { useAuth } from '../context/AuthContext';
import { getSupabaseClient } from '../lib/supabase';
import { useLexicaStore } from '../store/lexicaStore';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { deletePack, packMegabytes, packReady, pronBeta, setPronBeta } from '../lib/pronunciation/model/client';
import { clearProsodyLog, readProsodyLog } from '../lib/pronunciation/prosodyLog';
import { PageSkeleton } from '../components/ui/Skeleton';

function SettingsPageContent() {
    const learnedCount = useLexicaStore(state => state.learnedWords.size);
    const currentStreak = useLexicaStore(state => state.currentStreak);
    const soundEnabled = useLexicaStore(state => state.soundEnabled);
    const toggleSound = useLexicaStore(state => state.toggleSound);
    const learnFirst = useLexicaStore(state => state.learnFirst);
    const toggleLearnFirst = useLexicaStore(state => state.toggleLearnFirst);
    const resetProgress = useLexicaStore(state => state.resetProgress);
    const { click } = useSoundEffects();

    const [showResetDialog, setShowResetDialog] = useState(false);

    return (
        <div className="min-h-screen bg-bg px-4 py-6">
            <div className="mx-auto max-w-xl space-y-5">
                <SectionHero color="var(--topic-social)" title="Cài đặt" back="Tôi" fallback="/me" art={<Emblem pose="chinh" className="h-24 w-24" />} />

                <LearningSettings />

                <SettingsCard title="Âm thanh và ôn tập">
                    <ToggleRow title="Âm thanh" hint="Tiếng kêu nhỏ khi vuốt thẻ và trả lời." on={soundEnabled} onChange={() => { click(); toggleSound(); }} />
                    <ToggleRow
                        title="Học từ mới trước"
                        hint={learnFirst ? 'Phiên mỗi ngày mở bằng từ mới, xong mời ôn 5 từ sắp quên.' : 'Đang tắt: phiên mỗi ngày ôn trước rồi mới học từ mới.'}
                        on={learnFirst}
                        onChange={() => { click(); toggleLearnFirst(); }}
                    />
                    <DeviceVoiceCard />
                    <PronPackSetting />
                </SettingsCard>

                <BackupStatus />
                <CortexSection />

                <SettingsCard title="Xoá dữ liệu">
                    <button type="button" onClick={() => { click(); setShowResetDialog(true); }} className={buttonClass('danger', 'md', 'w-full')}>
                        Xoá toàn bộ tiến trình
                    </button>
                    <DeleteAccount />
                </SettingsCard>
            </div>

            {showResetDialog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setShowResetDialog(false)}>
                    <div role="dialog" aria-modal="true" aria-labelledby="reset-title" className="lx-hard w-full max-w-md rounded-[28px] bg-surface p-5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-start justify-between gap-3">
                            <h2 id="reset-title" className="text-[28px] font-extrabold leading-none tracking-[-0.04em] text-ink">Xoá hết thật à?</h2>
                            <Emblem pose="sai" className="-mt-2 h-20 w-20 shrink-0" />
                        </div>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-ink">
                            <li>{learnedCount} từ đã học</li>
                            <li>Chuỗi {currentStreak} ngày</li>
                            <li>Thống kê và lịch sử học</li>
                            <li>Trình độ đã chọn và lộ trình</li>
                        </ul>
                        <p className="mt-3 text-sm font-bold text-danger">Xoá rồi không lấy lại được.</p>
                        <div className="mt-5 grid grid-cols-2 gap-2.5">
                            <button type="button" onClick={() => setShowResetDialog(false)} className={buttonClass('secondary')}>
                                Giữ lại
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    click();
                                    resetProgress();
                                    setShowResetDialog(false);
                                    window.location.href = '/';
                                }}
                                className={buttonClass('danger')}
                            >
                                Xoá hết
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Wrapper with Suspense boundary
function SettingsPageFallback() {
    return <PageSkeleton />;
}

export default function SettingsPage() {
    return (
        <Suspense fallback={<SettingsPageFallback />}>
            <SettingsPageContent />
        </Suspense>
    );
}

/** Sign-in prompt that turns on cloud backup (lib/cloudSync.ts). */
function BackupStatus() {
    const { user, loading } = useAuth();
    if (loading || !getSupabaseClient()) return null;

    if (user) {
        return (
            <p className="lx-soft rounded-[18px] bg-surface px-4 py-3 text-sm text-ink [overflow-wrap:anywhere]">
                Đã đăng nhập bằng <b>{user.email}</b>. Tiến trình được tự động sao lưu.
            </p>
        );
    }

    return (
        <AuthGate
            reason="Đăng nhập để sao lưu tiến trình học và tiếp tục trên máy khác."
            redirectPath="/settings"
        />
    );
}

/** Testers only (phone scoring is behind a flag): the downloaded scoring pack, and turning the test off. */
function PronPackSetting() {
    const [state, setState] = useState<'hidden' | 'none' | 'ready'>('hidden');
    const [logCount, setLogCount] = useState(0);
    const [beta] = useState(() => pronBeta());
    useEffect(() => {
        void packReady().then((ok) => {
            setLogCount(readProsodyLog().length);
            // Shown to whoever downloaded the pack; the measuring log only to testers.
            if (ok || pronBeta()) setState(ok ? 'ready' : 'none');
        });
    }, []);
    if (state === 'hidden') return null;
    return (
        <div>
            <p className="font-bold leading-tight text-ink">Gói chấm phát âm</p>
            <p className="mt-1 text-sm text-muted">
                {state === 'ready' ? `Đã tải (khoảng ${packMegabytes()}MB). Xoá gói thì Luyện nói không còn hiện từng âm, tải lại được ở trang Luyện nói.` : 'Chưa tải gói chấm. Tải ở trang Luyện nói.'}
            </p>
            {beta && <p className="mt-1 text-xs text-subtle">Sổ đo ghi các con số về nhấn âm, ngữ điệu, tốc độ của mỗi lần nói (không có âm thanh), để kiểm lại ngưỡng.</p>}
            <div className="mt-3 flex flex-wrap gap-2">
                {state === 'ready' && (
                    <button
                        onClick={async () => {
                            await deletePack();
                            setState('none');
                        }}
                        className={buttonClass('secondary', 'sm')}
                    >
                        Xoá gói chấm
                    </button>
                )}
                {beta && (
                    <>
                        <button
                            onClick={() => {
                                const blob = new Blob([JSON.stringify(readProsodyLog(), null, 1)], { type: 'application/json' });
                                const a = document.createElement('a');
                                a.href = URL.createObjectURL(blob);
                                a.download = `lexica-so-do-phat-am-${new Date().toISOString().slice(0, 10)}.json`;
                                a.click();
                                URL.revokeObjectURL(a.href);
                            }}
                            className={buttonClass('secondary', 'sm')}
                        >
                            Tải sổ đo ({logCount} lần nói)
                        </button>
                        <button
                            onClick={async () => {
                                await deletePack();
                                clearProsodyLog();
                                setPronBeta(false);
                                setState('hidden');
                            }}
                            className={buttonClass('secondary', 'sm')}
                        >
                            Tắt thử nghiệm
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
