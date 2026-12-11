'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

const LEVELS: [string, string][] = [
  ['moi-bat-dau', 'Mới bắt đầu'],
  ['co-ban', 'Cơ bản, nói được vài câu'],
  ['kha', 'Khá, đọc và nói tương đối ổn'],
  ['gioi', 'Giỏi, chỉ muốn nói tự nhiên hơn'],
];
const DEVICES = ['iPhone', 'Android', 'Máy tính', 'Khác'];

const field = 'b-field';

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
      setError(/too many/i.test(err.message) ? 'Đang có quá nhiều người đăng ký cùng lúc. Bạn đợi một lát rồi thử lại nhé.' : 'Chưa gửi được. Bạn kiểm tra lại các ô đã điền rồi thử lại, hoặc đợi một lát nhé.');
      return;
    }
    setState('done');
  }

  if (state === 'done')
    return (
      <div className="b-done" role="status">
        <p className="b-h">Cảm ơn bạn đã đăng ký!</p>
        <p>Đến ngày Lexica mở thử, mình sẽ nhắn cho bạn qua Zalo hoặc email bạn vừa để lại, kèm lời mời vào nhóm hỗ trợ chung.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="b-form">
      <label className="b-l">
        <span>Tên bạn muốn mình gọi</span>
        <input name="name" required maxLength={80} autoComplete="given-name" className={field} />
      </label>
      <label className="b-l">
        <span>Zalo hoặc email</span>
        <input name="contact" required minLength={3} maxLength={120} autoComplete="email" className={field} />
      </label>
      <details className="b-more">
        <summary>Kể thêm một chút về bạn (không bắt buộc)</summary>
        <div className="b-inner">
          <label className="b-l">
            <span>Bạn học tiếng Anh để làm gì</span>
            <input name="goal" maxLength={200} placeholder="ví dụ: nhắn tin với sếp, đi du lịch" className={field} />
          </label>
          <label className="b-l">
            <span>Tiếng Anh của bạn ở mức nào</span>
            <select name="level" defaultValue="" className={field}>
              <option value="">Chọn một mức</option>
              {LEVELS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="b-l">
            <span>Bạn dùng thiết bị nào</span>
            <select name="device" defaultValue="" className={field}>
              <option value="">Chọn một loại</option>
              {DEVICES.map(d => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        </div>
      </details>
      {/* Honeypot: people never see it */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="b-hp" />
      <label className="b-check">
        <input name="consent" type="checkbox" required />
        <span>Mình đồng ý để Lexica dùng thông tin này để liên hệ khi mở thử và mời mình vào nhóm hỗ trợ. Thông tin không được dùng vào việc khác và sẽ được xoá sau khi đợt dùng thử diễn ra.</span>
      </label>
      {error && <p className="b-err">{error}</p>}
      <button type="submit" disabled={state === 'sending'} className="b-btn">
        {state === 'sending' ? 'Đang gửi…' : 'Đăng ký dùng thử'}
      </button>
    </form>
  );
}
