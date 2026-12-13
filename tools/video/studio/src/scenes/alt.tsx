import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { useAppear, usePop, useTime } from '../anim';
import { useLayout } from '../layout';
import type { Scene, SceneOf } from '../spec';
import { useTheme } from '../theme';
import { itemTimes, revealAt } from '../timing';
import { Inline } from '../ui/Inline';
import { Stage, Struck } from '../ui/Stage';

/**
 * Other ways to draw the same scenes. Variant 3 (`DÁNG: thật`) draws a chat and an email like the apps people know;
 * variant 4 (`DÁNG: trần`) draws no boxes at all: text, lines and colour. Only the kinds listed in ALT have one;
 * any other kind keeps its original drawing. Only CSS the browser build draws is used (see .agents/web-renderer-css-2026-12.md).
 */

const ramp = (t: number, from: number, dur: number) => Math.min(1, Math.max(0, (t - from) / dur));
const APP = { blue: '#0B84FF', grey: '#E9E9EB', text: '#111111', line: '#E3E3E6', red: '#E5484D', green: '#2DA44E' };

/** A marker stroke under text that sweeps in; hard-stop gradient so wrapped lines and the browser build draw it */
function Marker({ children, at, color, low = 0.58 }: { children: ReactNode; at: number; color: string; low?: number }) {
    const t = useTime();
    const k = ramp(t, at, 0.45);
    return (
        <span style={{ background: `linear-gradient(transparent ${low * 100}%, ${color} ${low * 100}%) no-repeat left center`, backgroundSize: `${k * 100}% 100%`, padding: '0 0.12em', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
    );
}

/** Text with a line drawn through it (text-decoration: the browser build draws it, a sized gradient it does not) */
function Strike({ children, at }: { children: ReactNode; at: number; color?: string }) {
    return <Struck at={at}>{children}</Struck>;
}

/* ---------- variant 3: the apps ---------- */

function ChatApp({ scene }: { scene: SceneOf<'chat'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const at = itemTimes(scene);
    const frame = useAppear(scene.start);
    const other = scene.header ?? scene.messages.find(m => !m.me)?.from ?? '';
    return (
        <Stage>
            <div style={{ width: fw(880), background: '#FFFFFF', borderRadius: px(56), boxShadow: `0 ${px(24)}px ${px(70)}px rgba(0,0,0,0.16)`, overflow: 'hidden', color: APP.text, ...pop(frame) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: px(18), padding: `${px(26)}px ${px(34)}px`, borderBottom: `${px(2)}px solid ${APP.line}` }}>
                    <span style={{ width: px(76), height: px(76), borderRadius: '50%', background: C.sky, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: px(38), fontWeight: 800 }}>{(other || '?')[0].toUpperCase()}</span>
                    <div>
                        <div style={{ fontSize: px(38), fontWeight: 700, lineHeight: 1.1 }}>{other || 'Tin nhắn'}</div>
                        <div style={{ fontSize: px(26), color: '#8A8A8E', display: 'flex', alignItems: 'center', gap: px(8) }}>
                            <span style={{ width: px(14), height: px(14), borderRadius: '50%', background: APP.green }} /> đang hoạt động
                        </div>
                    </div>
                </div>
                <div style={{ padding: `${px(30)}px ${px(30)}px ${px(20)}px`, display: 'flex', flexDirection: 'column', gap: px(14) }}>
                    {scene.messages.map((m, i) => (
                        <AppBubble key={i} text={m.text} me={!!m.me} wrong={m.mark === 'wrong'} right={m.mark === 'right'} at={at[i]} />
                    ))}
                </div>
                <div style={{ margin: `${px(8)}px ${px(26)}px ${px(26)}px`, padding: `${px(18)}px ${px(30)}px`, borderRadius: px(60), border: `${px(2)}px solid ${APP.line}`, color: '#A0A0A5', fontSize: px(32) }}>Aa</div>
            </div>
        </Stage>
    );
}

function AppBubble({ text, me, wrong, right, at }: { text: string; me: boolean; wrong: boolean; right: boolean; at: number }) {
    const pop = usePop();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', ...pop(p) }}>
            <div
                style={{
                    maxWidth: '82%',
                    background: me ? APP.blue : APP.grey,
                    color: me ? '#FFFFFF' : APP.text,
                    borderRadius: px(44),
                    [me ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: px(10),
                    padding: `${px(20)}px ${px(32)}px`,
                    fontSize: px(44),
                    lineHeight: 1.25,
                    fontWeight: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: px(12),
                }}
            >
                {wrong ? (
                    <Strike at={at + 0.7} color={me ? '#FFFFFF' : APP.red}>
                        <Inline text={text} from={at} />
                    </Strike>
                ) : (
                    <Inline text={text} from={at} />
                )}
                {right && <span style={{ fontSize: px(40), color: me ? '#FFFFFF' : APP.green }}>✓</span>}
                {wrong && <span style={{ fontSize: px(40), color: me ? '#FFFFFF' : APP.red }}>✗</span>}
            </div>
        </div>
    );
}

function MailApp({ scene }: { scene: SceneOf<'email'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const p = useAppear(scene.start);
    const at = itemTimes(scene);
    const t = useTime();
    const sendAt = (at[at.length - 1] ?? scene.start) + 0.8;
    const row = (k: string, v?: string) =>
        v && (
            <div style={{ display: 'flex', gap: px(18), fontSize: px(34), padding: `${px(18)}px ${px(36)}px`, borderBottom: `${px(2)}px solid ${APP.line}` }}>
                <span style={{ color: '#8A8A8E', width: px(130) }}>{k}</span>
                <span style={{ fontWeight: 600 }}>{v}</span>
            </div>
        );
    return (
        <Stage>
            <div style={{ width: fw(920), background: '#FFFFFF', borderRadius: px(40), boxShadow: `0 ${px(24)}px ${px(70)}px rgba(0,0,0,0.16)`, overflow: 'hidden', color: APP.text, ...pop(p) }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `${px(24)}px ${px(36)}px`, background: '#F6F6F8', borderBottom: `${px(2)}px solid ${APP.line}` }}>
                    <span style={{ fontSize: px(32), fontWeight: 700 }}>Thư mới</span>
                    <span style={{ fontSize: px(28), color: '#8A8A8E' }}>Nháp</span>
                </div>
                {row('Tới', scene.to)}
                {row('Tiêu đề', scene.subject)}
                <div style={{ padding: `${px(30)}px ${px(36)}px`, display: 'flex', flexDirection: 'column', gap: px(16), minHeight: px(260) }}>
                    {scene.lines.map((l, i) => (
                        <MailLine key={i} text={l.text} mark={l.mark} at={at[i]} />
                    ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', padding: `${px(10)}px ${px(36)}px ${px(30)}px` }}>
                    <span style={{ background: APP.blue, color: '#FFFFFF', borderRadius: px(40), padding: `${px(16)}px ${px(46)}px`, fontSize: px(34), fontWeight: 700, opacity: t >= sendAt ? 1 : 0.55 }}>Gửi</span>
                </div>
            </div>
        </Stage>
    );
}

function MailLine({ text, mark, at }: { text: string; mark?: 'wrong' | 'right'; at: number }) {
    const pop = usePop();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ fontSize: px(42), lineHeight: 1.3, fontWeight: 500, display: 'flex', gap: px(14), ...pop(p) }}>
            {mark && <span style={{ color: mark === 'right' ? APP.green : APP.red }}>{mark === 'right' ? '✓' : '✗'}</span>}
            {mark === 'wrong' ? (
                <Strike at={at + 0.7} color={APP.red}>
                    <Inline text={text} from={at} />
                </Strike>
            ) : (
                <Inline text={text} from={at} />
            )}
        </div>
    );
}

/* ---------- variant 4: no boxes ---------- */

function WrongRightBare({ scene }: { scene: SceneOf<'wrong-right'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const [tw, tr, tn] = itemTimes(scene);
    const a = useAppear(tw);
    const b = useAppear(tr);
    const c = useAppear(tn);
    return (
        <Stage style={{ gap: px(54), alignItems: 'flex-start' }}>
            <div style={{ width: fw(960), fontSize: px(58), lineHeight: 1.25, fontWeight: 600, color: C.fgMuted, ...pop(a) }}>
                <span style={{ color: C.danger, fontWeight: 800, marginRight: px(16) }}>✗</span>
                <Strike at={tw + 0.5} color={C.danger}>
                    <Inline text={scene.wrong} from={tw} />
                </Strike>
            </div>
            <div style={{ width: fw(960), fontSize: px(68), lineHeight: 1.25, fontWeight: 800, color: C.fg, ...pop(b) }}>
                <span style={{ color: C.ok, marginRight: px(16) }}>✓</span>
                <Marker at={tr + 0.3} color={C.lime}>
                    <Inline text={scene.right} from={tr} />
                </Marker>
            </div>
            {scene.note && (
                <div style={{ width: fw(960), fontSize: px(42), lineHeight: 1.3, color: C.fgMuted, fontWeight: 500, ...pop(c) }}>
                    <Inline text={scene.note} from={tn} />
                </div>
            )}
        </Stage>
    );
}

function CardBare({ scene }: { scene: SceneOf<'card'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const p = useAppear(scene.start);
    const [first, ...rest] = scene.text.split('\n');
    const n = scene.text.length;
    const size = n <= 20 ? 128 : n <= 40 ? 104 : n <= 80 ? 84 : 70;
    return (
        <Stage>
            <div style={{ width: fw(960), fontSize: px(size), lineHeight: 1.12, fontWeight: 800, color: C.fg, letterSpacing: -px(2), ...pop(p) }}>
                <Marker at={scene.start + 0.35} color={C.lime} low={0.62}>
                    <Inline text={first} from={scene.start} />
                </Marker>
                {rest.length > 0 && (
                    <div style={{ fontSize: px(size * 0.5), fontWeight: 500, color: C.fgMuted, marginTop: px(34), letterSpacing: 0, whiteSpace: 'pre-line' }}>
                        <Inline text={rest.join('\n')} from={scene.start} />
                    </div>
                )}
            </div>
        </Stage>
    );
}

function QuoteBare({ scene }: { scene: SceneOf<'quote'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const a = useAppear(scene.start + 0.1);
    const b = useAppear(scene.start + 0.7);
    const size = scene.text.length > 90 ? 58 : scene.text.length > 50 ? 70 : 84;
    return (
        <Stage style={{ alignItems: 'flex-start', gap: px(10) }}>
            <div style={{ fontSize: px(340), lineHeight: 0.8, fontWeight: 900, color: C.lime, height: px(200), ...pop(a) }}>“</div>
            <div style={{ width: fw(960), fontSize: px(size), lineHeight: 1.18, fontWeight: 800, color: C.fg, ...pop(a) }}>
                <Inline text={scene.text} from={scene.start} />
            </div>
            {scene.by && <div style={{ fontSize: px(44), fontWeight: 600, color: C.fgMuted, marginTop: px(30), ...pop(b) }}>— {scene.by}</div>}
        </Stage>
    );
}

/** Lines of a ruled page: the rule draws in, then the text */
function Ruled({ at, children, n, big }: { at: number; children: ReactNode; n: string; big: boolean }) {
    const C = useTheme();
    const pop = usePop();
    const p = useAppear(at, 16);
    const t = useTime();
    const { px } = useLayout();
    const k = ramp(t, at, 0.4);
    const style: CSSProperties = { position: 'relative', display: 'flex', alignItems: 'baseline', gap: px(26), padding: `${px(big ? 30 : 22)}px 0` };
    return (
        <div style={{ ...style, ...pop(p) }}>
            <div style={{ position: 'absolute', left: 0, bottom: 0, height: px(4), width: `${k * 100}%`, background: C.fg }} />
            <span style={{ fontSize: px(big ? 40 : 34), fontWeight: 700, color: C.fgMuted, fontVariantNumeric: 'tabular-nums' }}>{n}</span>
            <span style={{ fontSize: px(big ? 58 : 48), lineHeight: 1.2, fontWeight: 700, color: C.fg }}>{children}</span>
        </div>
    );
}

function ListBare({ scene }: { scene: SceneOf<'list'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const h = useAppear(scene.start);
    const at = itemTimes(scene);
    const big = scene.items.length <= 3;
    return (
        <Stage style={{ alignItems: 'flex-start', gap: px(20) }}>
            {scene.title && <div style={{ width: fw(1000), color: C.fg, fontSize: px(74), fontWeight: 900, lineHeight: 1.1, marginBottom: px(10), ...pop(h) }}>{scene.title}</div>}
            <div style={{ width: fw(1000) }}>
                {scene.items.map((t, i) => (
                    <Ruled key={i} at={at[i]} n={String(i + 1).padStart(2, '0')} big={big}>
                        <Inline text={t} from={at[i]} />
                    </Ruled>
                ))}
            </div>
        </Stage>
    );
}

function StepsBare({ scene }: { scene: SceneOf<'steps'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const h = useAppear(scene.start);
    const at = itemTimes(scene);
    return (
        <Stage style={{ alignItems: 'flex-start', gap: px(28) }}>
            {scene.title && <div style={{ width: fw(1000), color: C.fg, fontSize: px(66), fontWeight: 900, lineHeight: 1.1, ...pop(h) }}>{scene.title}</div>}
            {scene.steps.map((s, i) => (
                <StepBare key={i} n={i + 1} text={s} at={at[i]} width={fw(1000)} />
            ))}
        </Stage>
    );
}

function StepBare({ n, text, at, width }: { n: number; text: string; at: number; width: number | string }) {
    const C = useTheme();
    const pop = usePop();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ width, display: 'flex', alignItems: 'center', gap: px(30), ...pop(p) }}>
            <span style={{ fontSize: px(150), lineHeight: 0.9, fontWeight: 900, color: C.lime, textShadow: `${px(4)}px ${px(4)}px 0 ${C.ink}`, minWidth: px(100) }}>{n}</span>
            <span style={{ fontSize: px(52), lineHeight: 1.2, fontWeight: 700, color: C.fg }}>
                <Inline text={text} from={at} />
            </span>
        </div>
    );
}

function CompareBare({ scene }: { scene: SceneOf<'compare'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const h = useAppear(scene.start + 0.1);
    const at = itemTimes(scene);
    return (
        <Stage style={{ alignItems: 'flex-start', gap: px(24) }}>
            <div style={{ width: fw(1000), display: 'flex', gap: px(30), fontSize: px(40), fontWeight: 800, letterSpacing: px(2), textTransform: 'uppercase', color: C.fgMuted, paddingBottom: px(16), borderBottom: `${px(5)}px solid ${C.fg}`, ...pop(h) }}>
                <span style={{ flex: 1 }}>{scene.headers[0]}</span>
                <span style={{ flex: 1, color: C.fg }}>{scene.headers[1]}</span>
            </div>
            {scene.rows.map((r, i) => (
                <CompareRow key={i} left={r.left} right={r.right} at={at[i]} width={fw(1000)} />
            ))}
        </Stage>
    );
}

function CompareRow({ left, right, at, width }: { left: string; right: string; at: number; width: number | string }) {
    const C = useTheme();
    const pop = usePop();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ width, display: 'flex', gap: px(30), alignItems: 'baseline', fontSize: px(52), lineHeight: 1.2, ...pop(p) }}>
            <span style={{ flex: 1, color: C.fgMuted, fontWeight: 500 }}>
                <Inline text={left} from={at} />
            </span>
            <span style={{ flex: 1, color: C.fg, fontWeight: 800 }}>
                <Marker at={at + 0.2} color={C.lime}>
                    <Inline text={right} from={at} />
                </Marker>
            </span>
        </div>
    );
}

function NumberBare({ scene }: { scene: SceneOf<'number'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const a = useAppear(scene.start + 0.1, 11);
    const b = useAppear(scene.start + 0.5);
    const c = useAppear(scene.start + 0.8);
    const chars = [...scene.value].length;
    const size = chars <= 3 ? 420 : chars <= 5 ? 300 : chars <= 8 ? 200 : 140;
    return (
        <>
            <AbsoluteFill style={{ background: C.lime }} />
            <Stage style={{ gap: px(30) }}>
                <div style={{ fontSize: px(size), fontWeight: 900, lineHeight: 1, letterSpacing: -px(8), color: C.ink, textAlign: 'center', ...pop(a) }}>{scene.value}</div>
                {scene.label && <div style={{ width: fw(960), fontSize: px(64), fontWeight: 800, lineHeight: 1.15, color: C.ink, textAlign: 'center', ...pop(b) }}>{scene.label}</div>}
                {scene.sub && <div style={{ width: fw(960), fontSize: px(44), fontWeight: 500, color: C.ink, textAlign: 'center', ...pop(c), opacity: pop(c).opacity * 0.7 }}>{scene.sub}</div>}
            </Stage>
        </>
    );
}

function QuizBare({ scene }: { scene: SceneOf<'quiz'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const h = useAppear(scene.start + 0.1);
    const at = itemTimes(scene);
    const reveal = scene.options.some(o => o.mark === 'right');
    const rv = reveal ? revealAt(scene) : Infinity;
    const t = useTime();
    return (
        <Stage style={{ alignItems: 'flex-start', gap: px(34) }}>
            <div style={{ width: fw(1000), fontSize: px(66), fontWeight: 900, lineHeight: 1.15, color: C.fg, ...pop(h) }}>
                <Inline text={scene.question} from={scene.start} />
            </div>
            {scene.options.map((o, i) => (
                <QuizLine key={i} n={i} text={o.text} at={at[i]} on={t >= rv && o.mark === 'right'} dim={t >= rv && o.mark !== 'right'} width={fw(1000)} rvAt={rv} />
            ))}
        </Stage>
    );
}

function QuizLine({ n, text, at, on, dim, width, rvAt }: { n: number; text: string; at: number; on: boolean; dim: boolean; width: number | string; rvAt: number }) {
    const C = useTheme();
    const pop = usePop();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ width, display: 'flex', alignItems: 'baseline', gap: px(26), fontSize: px(54), lineHeight: 1.2, fontWeight: 700, color: C.fg, ...pop(p), opacity: pop(p).opacity * (dim ? 0.4 : 1) }}>
            <span style={{ fontWeight: 900, color: on ? C.ok : C.fgMuted }}>{String.fromCharCode(65 + n)}</span>
            {on ? (
                <Marker at={rvAt} color={C.lime}>
                    {text}
                </Marker>
            ) : (
                <span>{text}</span>
            )}
            {on && <span style={{ color: C.ok }}>✓</span>}
        </div>
    );
}

function ChartBare({ scene }: { scene: SceneOf<'chart'> }) {
    const C = useTheme();
    const pop = usePop();
    const { px, fw } = useLayout();
    const h = useAppear(scene.start + 0.1);
    const at = itemTimes(scene);
    const max = Math.max(...scene.bars.map(b => b.value), 0);
    const top = scene.bars.findIndex(b => b.value === max);
    return (
        <Stage style={{ alignItems: 'flex-start', gap: px(30) }}>
            {scene.title && <div style={{ width: fw(1000), fontSize: px(58), fontWeight: 900, color: C.fg, lineHeight: 1.1, ...pop(h) }}>{scene.title}</div>}
            {scene.bars.map((b, i) => (
                <BarBare key={i} label={b.label} text={b.text} share={max > 0 ? Math.max(0, b.value) / max : 0} at={at[i]} top={i === top} width={fw(1000)} />
            ))}
        </Stage>
    );
}

function BarBare({ label, text, share, at, top, width }: { label: string; text: string; share: number; at: number; top: boolean; width: number | string }) {
    const C = useTheme();
    const pop = usePop();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ width, ...pop(p) }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: px(44), fontWeight: 700, color: C.fg, marginBottom: px(10) }}>
                <span>{label}</span>
                <span style={{ fontWeight: 900 }}>{text}</span>
            </div>
            <div style={{ height: px(26), width: `${Math.max(4, share * 100 * Math.min(1, Math.max(0, p)))}%`, background: top ? C.lime : C.fgMuted, opacity: top ? 1 : 0.5, borderRadius: px(13) }} />
        </div>
    );
}

function DialogBare({ scene }: { scene: SceneOf<'dialog'> }) {
    const C = useTheme();
    const { px, fw } = useLayout();
    const at = itemTimes(scene);
    return (
        <Stage style={{ gap: px(40), alignItems: 'stretch' }}>
            {scene.lines.map((l, i) => (
                <DialogLine key={i} who={l.who} text={l.text} me={!!l.me} at={at[i]} width={fw(1000)} wrong={l.mark === 'wrong'} right={l.mark === 'right'} lime={C.lime} />
            ))}
        </Stage>
    );
}

function DialogLine({ who, text, me, at, width, wrong, right, lime }: { who: string; text: string; me: boolean; at: number; width: number | string; wrong: boolean; right: boolean; lime: string }) {
    const C = useTheme();
    const pop = usePop();
    const p = useAppear(at, 16);
    const { px } = useLayout();
    return (
        <div style={{ width, textAlign: me ? 'right' : 'left', ...pop(p) }}>
            <div style={{ fontSize: px(32), fontWeight: 800, letterSpacing: px(2), textTransform: 'uppercase', color: C.fgMuted, marginBottom: px(6) }}>{who}</div>
            <div style={{ fontSize: px(58), lineHeight: 1.2, fontWeight: 700, color: C.fg }}>
                {wrong ? (
                    <Strike at={at + 0.7} color={C.danger}>
                        <Inline text={text} from={at} />
                    </Strike>
                ) : right ? (
                    <Marker at={at + 0.3} color={lime}>
                        <Inline text={text} from={at} />
                    </Marker>
                ) : (
                    <Inline text={text} from={at} />
                )}
            </div>
        </div>
    );
}

/** Which kinds have a drawing in which variant */
export const ALT: Record<number, Partial<Record<Scene['type'], ComponentType<{ scene: any }>>>> = {
    3: { chat: ChatApp, email: MailApp },
    4: { 'wrong-right': WrongRightBare, card: CardBare, quote: QuoteBare, list: ListBare, steps: StepsBare, compare: CompareBare, number: NumberBare, quiz: QuizBare, chart: ChartBare, dialog: DialogBare },
};
