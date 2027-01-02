// Makes the Chrome Web Store images for Lexica Blend (issue #141):
//   screenshot-1280x800.png: a demo article (no news brand) with words replaced,
//     styled by the extension's own content.css, and the meaning card open;
//   screenshot-talk-1280x800.png: the same for Giao tiếp, on one of Lexica's own ready texts,
//     swapped by the extension's real matcher and rules;
//   promo-440x280.png: the small promo tile.
// Usage (from apps/lexica): node extension/store/make.mjs
// Needs Playwright with a Chromium (the repo's e2e setup).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';
import { tipFacts, tipHtml, TIP_CSS } from '../../app/lib/dial/tipCard.ts';
import { topicOf, TOPICS } from '../../app/lib/engagement/collection.ts';
import { TOPIC_BLOCK } from '../../app/lib/brand.ts';
import { compileRules, findHits } from '../../app/lib/dial/match.ts';
import { hitText } from '../../app/lib/dial/prefs.ts';
import { DIAL_RULES_TALK } from '../../app/lib/dial/rulesTalk.ts';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = new URL('.', import.meta.url).pathname;
const css = fs.readFileSync(`${here}../src/content.css`, 'utf8');
const logo = fs.readFileSync(`${here}../../public/icon-192.png`).toString('base64');

// The meaning card is the extension's own (app/lib/dial/tipCard.ts), built from the real card data.
const load = (file) => {
    const js = ts.transpileModule(fs.readFileSync(`${here}../../app/data/${file}`, 'utf8'), {
        compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
    }).outputText;
    const mod = { exports: {} };
    new Function('exports', 'module', 'require', js)(mod.exports, mod, (name) => (file === 'talkCards.ts' ? load(`${name.split('/').pop()}.ts`) : {}));
    return mod.exports;
};
const tipFor = (card, en, vi, what) => {
    const topic = topicOf(card);
    return tipHtml({ en, vi, card: tipFacts(card, { label: TOPICS.find((t) => t.id === topic).label, color: TOPIC_BLOCK[topic] }), note: `Lexica sẽ thêm ${what} vào bộ thẻ học.` });
};
const tipMarkup = tipFor(load('vocabCards.ts').VOCAB_DATABASE.find((c) => c.word.toLowerCase() === 'feasible'), 'feasible', 'khả thi', 'từ này');

const w = (en, due = false) => `<span class="lx-dial${due ? ' lx-due' : ''}">${en}</span>`;

const page = (title, by, body, tipAt) => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>
${css}
body{margin:0;background:#FBF8F1;color:#1d1c19;font-family:Georgia,'Times New Roman',serif}
header{border-bottom:1px solid #e5e0d4;padding:18px 0;text-align:center;font:600 14px/1 system-ui,sans-serif;letter-spacing:.14em;color:#6f6a60}
main{width:720px;margin:0 auto;padding:40px 0}
h1{font:800 40px/1.15 system-ui,sans-serif;letter-spacing:-.02em;margin:0 0 10px}
.by{font:14px system-ui,sans-serif;color:#7a756a;margin-bottom:28px}
p{font-size:20px;line-height:1.75;margin:0 0 22px}
</style></head><body>
<header>GÓC ĐỌC · BÀI VIẾT MẪU</header>
<main>
<h1>${title}</h1>
<div class="by">${by}</div>
${body}
</main>
<div class="lx-tip" id="tip" style="left:${tipAt[0]}px!important;top:${tipAt[1]}px!important"></div>
</body></html>`;

const article = page('Một năm làm việc từ xa: những điều tôi học được', 'Bài viết minh hoạ cho Lexica Blend', `<p>Khi công ty quyết định triển khai làm việc từ xa, nhiều người ${w('anxious')} rằng năng suất sẽ giảm. Thực tế cho thấy đây là phương án ${w('feasible', true)}, miễn là mỗi người chủ động sắp xếp thời gian và ${w('maintain')} liên lạc với đồng nghiệp.</p>
<p>Điều ${w('necessary')} nhất là một lịch làm việc rõ ràng. Tôi phải thừa nhận những tuần đầu khá ${w('struggle')}: ranh giới giữa việc và nhà rất mờ, và tôi khó giữ ${w('focus')}.</p>
<p>Sau vài tháng, tôi nhận ra ${w('benefit')} lớn nhất không nằm ở thời gian tiết kiệm được, mà ở chất lượng của những giờ làm việc ${w('focus')}. Những cuộc họp ${w('brief')}, minh bạch về mục tiêu giúp cả nhóm hợp tác ${w('effective')} hơn.</p>`, [600, 300]);

// Giao tiếp: a ready text of Lexica's own, with the phrases the extension really swaps there.
const read = JSON.parse(fs.readFileSync(`${here}../../app/data/reads.json`, 'utf8')).reads.find((r) => r.id === 'tk-het-tien');
const talkIndex = compileRules(DIAL_RULES_TALK);
const TALK_TIP = 'g507';
let talkHit = null;
const talkBody = read.paragraphs.map((text) => {
    let out = '', last = 0;
    for (const h of findHits(text, talkIndex)) {
        if (h.cardId === TALK_TIP) talkHit = h;
        out += text.slice(last, h.start) + w(hitText('replace', text.slice(h.start, h.end), h.en).text, h.cardId === TALK_TIP);
        last = h.end;
    }
    return `<p>${out}${text.slice(last)}</p>`;
}).join('\n');
if (!talkHit) throw new Error(`${TALK_TIP} is not in ${read.id} any more: pick another phrase for the picture`);
const talkArticle = page(read.title, 'Bài đọc sẵn trong Lexica, nhánh Giao tiếp', talkBody, [600, 400]);
const talkTip = tipFor(load('talkCards.ts').TALK_CARDS.find((c) => c.id === TALK_TIP), talkHit.en, talkHit.vi, 'cụm này');

const promo = `<!doctype html><html><head><meta charset="utf-8"><style>
${css}
body{margin:0;width:440px;height:280px;background:#101012;color:#F4F2EA;font-family:system-ui,-apple-system,sans-serif;position:relative;overflow:hidden}
img{position:absolute;left:28px;top:30px;width:64px;height:64px;border-radius:16px}
h1{position:absolute;left:28px;top:112px;margin:0;font-size:30px;line-height:1.15;font-weight:800;letter-spacing:-.02em}
.sub{position:absolute;left:28px;bottom:26px;font:700 12px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#9C9AA3}
.card{position:absolute;right:-18px;top:30px;transform:rotate(6deg);background:#FF7BA0;color:#16150F;border:2px solid #000;box-shadow:4px 4px 0 #000;border-radius:18px;width:150px;height:96px;padding:12px;box-sizing:border-box;font-weight:800}
.card small{display:block;font:700 10px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}
.card span{display:block;margin-top:22px;font-size:24px}
</style></head><body>
<img src="data:image/png;base64,${logo}" alt="">
<div class="card"><small>Hẹn hò</small><span>fall for</span></div>
<h1>Đọc web tiếng Việt,<br>gặp từ ${w('English')}</h1>
<div class="sub">Lexica Blend · tiện ích cho Chrome</div>
</body></html>`;

const browser = await chromium.launch();
for (const [name, html, width, height, tip] of [
    ['screenshot-1280x800.png', article, 1280, 800, tipMarkup],
    ['screenshot-talk-1280x800.png', talkArticle, 1280, 800, talkTip],
    ['promo-440x280.png', promo, 440, 280, ''],
]) {
    const tab = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await tab.setContent(html, { waitUntil: 'load' });
    // The card sits in a shadow root, as on a real page.
    await tab.evaluate(([css, markup]) => {
        const host = document.getElementById('tip');
        if (!host) return;
        host.attachShadow({ mode: 'open' }).innerHTML = `<style>${css}</style><div class="card">${markup}</div>`;
    }, [TIP_CSS, tip]);
    await tab.screenshot({ path: `${here}${name}` });
    await tab.close();
}
await browser.close();
console.log('store images written');
