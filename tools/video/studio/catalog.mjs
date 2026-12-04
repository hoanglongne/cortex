#!/usr/bin/env node
/**
 * Catalog: one picture per kind of scene, with how to write it in a script.
 *
 *   node catalog.mjs [--phone ../out/bat-dau.mp4]   → ../catalog/*.png + ../catalog/README.md
 *
 * The phone scene needs a screen recording (record.mjs); without --phone it is left out.
 * Add a kind of scene: an entry in ENTRIES below, then run this again.
 */
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './render.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const OUT = resolve(here, '../catalog');

/** kind, the KIỂU name in scripts, the script lines, the scene, when to take the picture */
const ENTRIES = [
    ['card', '(không ghi)', 'CHỮ: Running late,\nCHỮ: be there in 15.', { type: 'card', text: 'Running late,\nbe there in 15.' }],
    ['title', 'mở đầu', 'KIỂU: mở đầu\nCHỮ: Kẹt xe, nhắn sếp sao?\nCHỮ: 2 câu là đủ', { type: 'title', title: 'Kẹt xe, nhắn sếp sao?', subtitle: '2 câu là đủ' }],
    [
        'chat',
        'tin nhắn',
        'KIỂU: tin nhắn\nCHỮ: Sếp: Where are you?\nCHỮ: ✗ I\'m so sorry for the inconvenience…\nCHỮ: ✓ Running late, be there in 15.',
        { type: 'chat', header: 'Sếp', messages: [{ text: 'Where are you?', from: 'Sếp' }, { text: "I'm so sorry for the inconvenience…", me: true, mark: 'wrong' }, { text: 'Running late, be there in 15.', me: true, mark: 'right' }] },
    ],
    [
        'email',
        'thư',
        'KIỂU: thư\nCHỮ: Tới: anna@client.com\nCHỮ: Tiêu đề: Next week\nCHỮ: ✗ I look forward to meet you.\nCHỮ: ✓ I look forward to meeting you.',
        { type: 'email', to: 'anna@client.com', subject: 'Next week', lines: [{ text: 'I look forward to meet you.', mark: 'wrong' }, { text: 'I look forward to meeting you.', mark: 'right' }] },
    ],
    [
        'dialog',
        'hội thoại',
        'KIỂU: hội thoại\nCHỮ: Lễ tân: Here\'s the form.\nCHỮ: Bạn: Do I need to fill this out?',
        { type: 'dialog', lines: [{ who: 'Lễ tân', text: "Here's the form." }, { who: 'Bạn', text: 'Do I need to fill this out?', me: true }] },
    ],
    ['wrong-right', 'sai đúng', 'KIỂU: sai đúng\nCHỮ: ✗ I very like it.\nCHỮ: ✓ I really like it.\nCHỮ: very không đứng trước động từ', { type: 'wrong-right', wrong: 'I very like it.', right: 'I really like it.', note: 'very không đứng trước động từ' }],
    ['list', 'danh sách', 'KIỂU: danh sách\nCHỮ: 3 cách báo trễ:\nCHỮ: Running late\nCHỮ: Heads up\nCHỮ: Be there in 15', { type: 'list', title: '3 cách báo trễ', items: ['Running late', 'Heads up', 'Be there in 15'] }],
    ['illustration', 'hình', 'KIỂU: hình\nCHỮ: ket-xe.svg\nCHỮ: Kẹt xe, sắp trễ họp', { type: 'illustration', svg: 'minh-hoa.svg', caption: 'Kẹt xe, sắp trễ họp', recolor: true }],
    ['outro', 'kết', 'KIỂU: kết\nCHỮ: running late · heads up\nCHỮ: Lưu lại, dùng liền', { type: 'outro', text: 'running late · heads up', sub: 'Lưu lại, dùng liền' }],
    ['phone', '(lệnh demo)', 'node studio/record.mjs flows/bat-dau.ts\npython lexvid.py demo out/bat-dau.flow.json', { type: 'phone', video: 'phone.mp4', steps: [{ at: 0.3, label: 'Vòng tròn chỉ chỗ bấm', x: 0.5, y: 0.62 }] }],
];

export async function catalog({ phone } = {}) {
    mkdirSync(OUT, { recursive: true });
    const assets = mkdtempSync(join(tmpdir(), 'catalog-'));
    copyFileSync(resolve(here, 'samples/minh-hoa.svg'), join(assets, 'minh-hoa.svg'));
    if (phone) copyFileSync(resolve(phone), join(assets, 'phone.mp4'));
    const rows = [];
    for (const [type, kieu, lines, scene] of ENTRIES) {
        if (type === 'phone' && !phone) continue;
        const at = type === 'phone' ? 3.2 : 3.6;
        const spec = {
            format: 'lexica-video/2',
            title: 'Thư viện cảnh',
            duration: 4,
            tag: 'câu chêm',
            scenes: [{ ...scene, start: 0, end: 4, ...(type === 'phone' ? { steps: scene.steps.map(s => ({ ...s, at: 2.4 })), videoStart: 0 } : {}) }],
            captions: [],
        };
        const file = `${type}.png`;
        await render({ spec, out: join(OUT, file), assets, still: at, quiet: true, scale: 0.4 });
        rows.push({ type, kieu, lines, file });
        process.stdout.write(`  ${type}`);
    }
    process.stdout.write('\n');
    const md = [
        '# Thư viện cảnh',
        '',
        'Mỗi kiểu cảnh một ảnh mẫu (khung 9:16, chụp lúc cảnh đã hiện đủ). Trong kịch bản, viết dòng `KIỂU:` rồi các dòng `CHỮ:` như cột bên phải. Cách viết đầy đủ: `../README.md`.',
        '',
        '_Tạo lại: `cd tools/video/studio && node catalog.mjs --phone <video quay app>.mp4`._',
        '',
        ...rows.flatMap(r => [`## ${r.kieu} \`${r.type}\``, '', `<img src="${r.file}" width="270" alt="${r.type}">`, '', '```', r.lines, '```', '']),
    ].join('\n');
    writeFileSync(join(OUT, 'README.md'), md);
    return rows.length;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const i = process.argv.indexOf('--phone');
    catalog({ phone: i > 0 ? process.argv[i + 1] : undefined })
        .then(n => console.log(`✓ ${n} cảnh → ${OUT}`))
        .catch(e => {
            console.error(`✗ ${e.message}`);
            process.exit(1);
        });
}
