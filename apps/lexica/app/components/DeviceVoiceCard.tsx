'use client';

import { useEffect, useState } from 'react';
import { buttonClass } from './ui';
import { deviceVoiceStatus, disableDeviceVoice, enableDeviceVoice, environment, onDeviceVoiceChange, resumeDeviceVoice, synthOnDevice } from '../lib/audio/deviceVoice';
import { capture } from '../lib/productAnalytics';

/** Loads the voice quietly on a later visit, when the learner turned it on before. */
export function DeviceVoiceBoot() {
    useEffect(() => {
        const t = setTimeout(resumeDeviceVoice, 2500);
        return () => clearTimeout(t);
    }, []);
    return null;
}

/** "Giọng tự nhiên trên máy": off by default; a speed test on first use keeps it off on a device that cannot keep up. */
export default function DeviceVoiceCard() {
    const [, bump] = useState(0);
    const [tried, setTried] = useState('');
    const [config] = useState(() => (typeof window === 'undefined' ? null : environment()));
    useEffect(() => onDeviceVoiceChange(() => bump((n) => n + 1)), []);
    const { state, progress, rtf } = deviceVoiceStatus();
    const busy = state === 'loading' || state === 'testing';

    const line =
        state === 'ready'
            ? 'Đang bật. Câu chưa có sẵn được đọc bằng giọng tự nhiên tạo ngay trên máy bạn.'
            : state === 'loading'
              ? `Đang tải giọng${progress ? ` ${Math.round(progress)}%` : ''}…`
              : state === 'testing'
                ? 'Đang thử tốc độ trên máy bạn (tối đa khoảng 80 giây, có thể huỷ)…'
                : state === 'unfit'
                  ? `Máy này chưa đủ nhanh (${rtf === null ? 'quá chậm, không tạo nổi một câu ngắn trong 40 giây' : `cần tạo nhanh hơn thời gian nghe, máy bạn ${rtf.toFixed(1)} lần`}). Lexica vẫn dùng giọng tạo sẵn và giọng máy chủ.`
                  : state === 'error'
                    ? 'Chưa bật được, thử lại sau.'
                    : !config
                      ? 'Máy này chưa đủ mạnh để tạo giọng tại chỗ.'
                      : `Tạo giọng tự nhiên ngay trên máy: không phụ thuộc mạng và máy chủ. Tải một lần khoảng ${config.downloadMB} MB. Máy sẽ thử tốc độ ngay sau khi tải, không đủ nhanh thì tự để tắt.`;

    return (
        <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
                <p className="font-bold leading-tight text-ink">Giọng tự nhiên trên máy</p>
                <p className="mt-0.5 text-sm leading-snug text-muted">{line}</p>
                {state === 'ready' && (
                    <button
                        onClick={async () => {
                            setTried('Đang tạo…');
                            const text = `This sentence is made right here on your device, number ${Math.floor(Math.random() * 90 + 10)}.`;
                            const t = performance.now();
                            const blob = await synthOnDevice(text);
                            if (!blob) return setTried('Chưa tạo được, thử lại.');
                            setTried(`Tạo trong ${((performance.now() - t) / 1000).toFixed(1)} giây`);
                            const a = new Audio(URL.createObjectURL(blob));
                            void a.play().catch(() => undefined);
                        }}
                        className={buttonClass('secondary', 'sm', 'mt-2')}
                    >
                        Nghe thử
                    </button>
                )}
                {tried && state === 'ready' && <span className="ml-2 text-xs text-muted">{tried}</span>}
            </div>
            {config && state !== 'unavailable' && (
                <button
                    onClick={async () => {
                        if (state === 'ready' || busy) {
                            disableDeviceVoice();
                            return;
                        }
                        const r = await enableDeviceVoice();
                        capture('device_voice', { result: r, device: config.device });
                    }}
                    className={buttonClass('secondary', 'sm', 'shrink-0')}
                >
                    {state === 'ready' ? 'Tắt' : busy ? 'Huỷ' : 'Bật'}
                </button>
            )}
        </div>
    );
}
