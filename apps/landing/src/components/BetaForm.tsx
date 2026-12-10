'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Note } from '@/components/brand/doodle';

const LEVELS: [string, string][] = [
  ['moi-bat-dau', 'Mới bắt đầu'],
  ['co-ban', 'Cơ bản, nói được vài câu'],
  ['kha', 'Khá, đọc và nói tương đối ổn'],
  ['gioi', 'Giỏi, chỉ muốn nói tự nhiên hơn'],
];
const DEVICES = ['iPhone', 'Android', 'Máy tính', 'Khác'];

const field = 'mt-1.5 h-12 w-full rounded-xl border border-ink/25 bg-white px-4 text-base text-ink focus:border-moss focus:outline-none';

/** The sign-up form for the first beta group. Goes through beta_waitlist_join (migration 0018): nothing else is open. */
export function BetaForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    // A hidden field only a bot fills in: pretend it worked
    if (String(f.get('website') ?? '')) return setState('done');
    setError('');
    setState('sending');
    const src = new URLSearchParams(window.location.search).get('src');
    const text = (k: string) => String(f.get(k) ?? '').trim();
    const { error: err } = await supabase.rpc('beta_waitlist_join', {
      p_name: text('name'),
      p_contact: text('contact'),
      p_goal: text('goal') || null,
      p_level: text('level') || null,
      p_device: text('device') || null,
      p_src: src,
      p_consent: f.get('consent') === 'on',
    });
    if (err) {
      setState('idle');
      setError(/too many/i.test(err.message) ? 'Hôm nay có quá nhiều người đăng ký cùng lúc. Bạn thử lại sau một lúc nhé.' : 'Chưa gửi được. Bạn kiểm tra lại các ô rồi thử lại, hoặc đợi một lát.');
      return;
    }
    setState('done');
  }

  if (state === 'done')
    return (
      <Note tone="moss" tilt={-1} className="!p-7">
        <p className="font-serif text-2xl font-semibold">Cảm ơn bạn, mình nhận được rồi.</p>
        <p className="mt-2 leading-relaxed text-ink-2">
          Mình mời theo từng đợt nhỏ và sẽ nhắn bạn qua cách liên hệ bạn để lại khi tới lượt. Trong lúc chờ, bạn có câu hỏi gì cứ nhắn lại mình.
        </p>
      </Note>
    );

  return (
    <form onSubmit={submit} className="space-y-5">
      <label className="block">
        <span className="text-sm font-medium text-ink-2">Tên bạn muốn mình gọi</span>
        <input name="name" required maxLength={80} autoComplete="given-name" className={field} />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-ink-2">Zalo hoặc email để mình nhắn khi tới lượt</span>
        <input name="contact" required minLength={3} maxLength={120} autoComplete="email" className={field} />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-ink-2">Bạn học tiếng Anh để làm gì (không bắt buộc)</span>
        <input name="goal" maxLength={200} placeholder="ví dụ: nhắn tin với sếp, đi du lịch" className={field} />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-ink-2">Bạn thấy tiếng Anh của mình ở mức nào (không bắt buộc)</span>
        <select name="level" defaultValue="" className={field}>
          <option value="">Chọn một mức</option>
          {LEVELS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="text-sm font-medium text-ink-2">Bạn dùng thiết bị nào (không bắt buộc)</span>
        <select name="device" defaultValue="" className={field}>
          <option value="">Chọn một loại</option>
          {DEVICES.map(d => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>
      {/* Honeypot: people never see it */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <label className="flex items-start gap-3">
        <input name="consent" type="checkbox" required className="mt-1 h-5 w-5 accent-[#2f6b4f]" />
        <span className="text-sm leading-relaxed text-ink-2">
          Mình đồng ý để Lexica dùng thông tin này để liên hệ mời mình thử. Thông tin không dùng vào việc khác và được xoá sau khi đợt thử beta diễn ra.
        </span>
      </label>
      {error && <p className="text-sm text-pen">{error}</p>}
      <button type="submit" disabled={state === 'sending'} className="h-12 w-full rounded-full bg-ink text-sm font-semibold text-paper transition-colors hover:bg-moss-strong disabled:opacity-50">
        {state === 'sending' ? 'Đang gửi…' : 'Đăng ký thử beta'}
      </button>
    </form>
  );
}
