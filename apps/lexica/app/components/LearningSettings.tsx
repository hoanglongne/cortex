'use client';

import { useRouter } from 'next/navigation';
import { useLexicaStore } from '../store/lexicaStore';
import { getAllCards, getCard, useContentVersion } from '../lib/content/repository';
import { ARCHETYPE_OPTIONS, scenarioFor } from '../lib/content/persona';
import { BRANCH_LABEL } from '../lib/journey/path';
import { newCardsLeft } from '../lib/journey/talkLeft';
import { BRANCH_PROMISE } from '../lib/journey/branchInfo';
import BranchCompare from './BranchCompare';
import PaceChooser from './PaceChooser';
import { Toggle } from './ui/Toggle';
import { buttonClass } from './ui';
import { LEVEL_COLOR, LevelSteps } from './brand/LevelArt';
import { levelDef } from '../lib/levels';
import { saveThemePref } from './ThemeSync';
import { parseThemePref, THEME_KEY, THEME_LABEL, THEME_PREFS, type ThemePref } from '../lib/theme';
import { useEffect, useState } from 'react';

const pick = (on: boolean) => `lx-press min-h-11 rounded-xl border-2 border-[var(--outline)] px-2 text-sm font-extrabold ${on ? 'bg-ink text-bg' : 'bg-surface text-ink'}`;

/** One group of settings: a white block with a big title. */
export function SettingsCard({ title, children, ...rest }: { title: string; children: React.ReactNode; 'data-testid'?: string }) {
    return (
        <section className="lx-hard space-y-4 rounded-[24px] bg-surface p-4" {...rest}>
            <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">{title}</h2>
            {children}
        </section>
    );
}

/** A setting that is on or off. */
export function ToggleRow({ title, hint, on, onChange }: { title: string; hint: string; on: boolean; onChange: () => void }) {
    return (
        <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
                <p className="font-bold leading-tight text-ink">{title}</p>
                <p className="mt-0.5 text-sm leading-snug text-muted">{hint}</p>
            </div>
            <Toggle on={on} label={title} onChange={onChange} />
        </div>
    );
}

/** What each theme looks like, small: paper, dark, half and half. */
function ThemeSwatch({ pref }: { pref: ThemePref }) {
    const half = (dark: boolean) => <span className="flex-1" style={{ background: dark ? '#16150F' : '#FBF6E9' }} />;
    return (
        <span aria-hidden className="relative flex h-14 w-full overflow-hidden rounded-xl border-2 border-[var(--outline)]">
            {pref !== 'dark' && half(false)}
            {pref !== 'light' && half(true)}
            <span className="absolute left-1/2 top-1/2 h-6 w-9 -translate-x-1/2 -translate-y-1/2 rounded-md border-2 border-black" style={{ background: 'var(--topic-love)' }} />
        </span>
    );
}

/** Learning settings: branch, pace, example style, level, device voice. Moved from "Tôi" to /settings (issue #146). */
export default function LearningSettings() {
    const router = useRouter();
    const path = useLexicaStore((s) => s.path);
    const cardProgress = useLexicaStore((s) => s.cardProgress);
    const knownWords = useLexicaStore((s) => s.knownWords);
    const setPath = useLexicaStore((s) => s.setPath);
    const userArchetype = useLexicaStore((s) => s.userArchetype);
    const setUserArchetype = useLexicaStore((s) => s.setUserArchetype);
    const mySentenceOff = useLexicaStore((s) => s.mySentencePrompt.off);
    const setMySentenceOff = useLexicaStore((s) => s.setMySentenceOff);

    const level = useLexicaStore((s) => s.selectedLevel);
    // The choice is shown by what it does: the same phrase, in the life just picked.
    useContentVersion();
    const sample = getCard('g909');
    const styled = getAllCards().filter((c) => c.branch === 'talk' && c.scenarios?.student).length;

    const [theme, setTheme] = useState<ThemePref>('light');
    useEffect(() => {
        // After mount (the server cannot read localStorage), one tick later
        const t = setTimeout(() => {
            try { setTheme(parseThemePref(localStorage.getItem(THEME_KEY))); } catch { /* private mode */ }
        }, 0);
        return () => clearTimeout(t);
    }, []);

    const changeLevel = () => {
        const store = useLexicaStore.getState();
        if (!store.hasSeenWelcome) store.skipToManual();
        store.setSelectedLevel(null);
        router.push('/');
    };

    return (
        <>
            <SettingsCard title="Giao diện" data-testid="theme-setting">
                <div className="grid grid-cols-3 gap-2.5">
                    {THEME_PREFS.map((p) => (
                        <button key={p} type="button" onClick={() => { setTheme(p); saveThemePref(p); }} aria-pressed={theme === p} className="lx-press text-center">
                            <ThemeSwatch pref={p} />
                            <span className={`mt-2 inline-block whitespace-nowrap rounded-full border-2 px-2.5 py-0.5 text-sm font-extrabold ${theme === p ? 'border-ink bg-ink text-bg' : 'border-transparent text-ink'}`}>{THEME_LABEL[p]}</span>
                        </button>
                    ))}
                </div>
            </SettingsCard>

            {path && (
                <SettingsCard title="Lộ trình">
                    <div>
                        <div className="grid grid-cols-2 gap-2">
                            {(['talk', 'cert'] as const).map((b) => (
                                <button key={b} type="button" onClick={() => setPath({ ...path, branch: b })} aria-pressed={path.branch === b} className={pick(path.branch === b)}>
                                    {BRANCH_LABEL[b]}
                                </button>
                            ))}
                        </div>
                        <p className="mt-2 text-sm text-muted">{BRANCH_PROMISE[path.branch]}</p>
                    </div>
                    <BranchCompare />
                    <PaceChooser value={path.pace || 10} onChange={(n) => setPath({ ...path, pace: n })} compareTo={path.pace} available={newCardsLeft(path.branch, cardProgress, knownWords)} />
                </SettingsCard>
            )}

            <SettingsCard title="Từ và câu">
                <div className="flex items-center gap-3">
                    {level && level !== 'all' && (
                        <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-[var(--outline)]" style={{ background: LEVEL_COLOR[level] }}>
                            <LevelSteps level={level} className="h-7 w-10" />
                        </span>
                    )}
                    <p className="min-w-0 flex-1 font-bold leading-tight text-ink">
                        Độ khó
                        <span className="block text-sm font-medium text-muted">{level && level !== 'all' ? levelDef(level).label : 'Mọi trình độ'}</span>
                    </p>
                    <button type="button" onClick={changeLevel} className={buttonClass('secondary', 'sm')}>Đổi</button>
                </div>
                <div>
                    <p className="font-bold text-ink">Câu ví dụ theo kiểu</p>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {ARCHETYPE_OPTIONS.map((opt) => {
                            const on = (userArchetype ?? 'casual') === opt.id;
                            return (
                                <button key={opt.id} type="button" onClick={() => setUserArchetype(opt.id)} aria-pressed={on} className={pick(on)}>
                                    {opt.label}
                                </button>
                            );
                        })}
                    </div>
                    {sample && (
                        <p data-testid="style-sample" className="mt-3 rounded-2xl border-2 border-[var(--outline)] bg-bg p-3.5 font-medium leading-snug text-ink">
                            {scenarioFor(sample, userArchetype ?? 'casual')}
                        </p>
                    )}
                    <p className="mt-2 text-sm text-muted">{styled} cụm Giao tiếp đã có câu riêng. Cụm khác giữ câu đời thường.</p>
                </div>
                <ToggleRow title="Gợi ý viết câu của bạn" hint="Cuối phiên, thỉnh thoảng gợi ý một câu gắn từ với đời bạn." on={!mySentenceOff} onChange={() => setMySentenceOff(!mySentenceOff)} />
            </SettingsCard>
        </>
    );
}
