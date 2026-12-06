import { useTime } from '../anim';

/** Text whose words arrive one by one. The words all take their place from the start (clear until their turn), so nothing jumps. */
export function Words({ text, from, step = 0.12, maxSpan = 1.5 }: { text: string; from: number; step?: number; maxSpan?: number }) {
    const t = useTime();
    const words = text.split(/(\s+)/);
    const n = words.filter(w => w.trim()).length;
    const dt = Math.min(step, maxSpan / Math.max(1, n));
    let k = 0;
    return (
        <>
            {words.map((w, i) => {
                if (!w.trim()) return w;
                const at = from + dt * k++;
                return (
                    <span key={i} style={{ opacity: Math.min(1, Math.max(0, (t - at) / 0.15)) }}>
                        {w}
                    </span>
                );
            })}
        </>
    );
}
