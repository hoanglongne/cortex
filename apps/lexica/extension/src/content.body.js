// Content script body (bundled after the matcher, prefs, rules and card data by build.mjs).
// Uses from lib/dial/prefs.ts: INTENSITY, hitText, ruleKey, shownAfterNewText, isBlocked, onSite, pageLanguage, defaultMode, intensityFromLevel.
(() => {
    if (window.__lexicaNumVan) return;
    window.__lexicaNumVan = true;
    const host = location.hostname;
    const SKIP = 'SCRIPT,STYLE,NOSCRIPT,TEXTAREA,INPUT,SELECT,CODE,PRE,BUTTON,SVG,CANVAS';
    // N4 (#160): never on money, mail, health, government or sign-in pages, or pages with password/card fields.
    const signals = () => ({
        password: !!document.querySelector('input[type=password]'),
        card: !!document.querySelector('input[autocomplete^="cc-"],input[name*="card" i][inputmode="numeric"]'),
    });
    const blockedNow = () => isBlocked(host, location.pathname, signals());
    if (isBlocked(host)) return;

    // Giao tiếp learners get the phrases first, then the words; the others get the words and only the phrases they have met
    // (same as rulesFor in app/lib/dial/allRules.ts). An account sync sends no branch: their cards tell it.
    let VI_INDEX = compileRules(RULES), phrases = false;
    function pickRules(branch) {
        const ids = Object.keys(due), talk = ids.filter((id) => id[0] === 'g').length;
        const phrasesFirst = branch ? branch === 'talk' : talk > ids.length - talk;
        phrases = phrasesFirst;
        VI_INDEX = compileRules(dedupeRules([...(phrasesFirst ? RULES_TALK : RULES_TALK.filter((r) => due[r.cardId] !== undefined)), ...RULES]));
    }
    const EN_INDEX = compileRules(RULES_EN);
    let enabled = false, settings = { intensity: 'medium', mode: 'replace', en: false };
    let index = VI_INDEX, lang = 'vi', acc = 0, shownCount = 0, tip = null, observer = null, due = {}, known = {}, learned = 0;
    const hiddenRules = new Set();
    const DAY = 86400000;

    // The learner's words (synced from Lexica) go first; other words follow the
    // intensity, spread evenly; never more than the intensity's cap per page, and
    // text added later (endless feeds) earns more room (shownAfterNewText).
    function shouldShow(h) {
        if (known[h.cardId] || hiddenRules.has(ruleKey(h.cardId, h.vi))) return false;
        if (shownCount >= INTENSITY[settings.intensity].cap) return false;
        if (due[h.cardId] !== undefined) return true;
        acc += INTENSITY[settings.intensity].share / 100; if (acc >= 1 - 1e-9) { acc -= 1; return true; } return false;
    }
    function isDue(id) { return due[id] !== undefined && due[id] <= Date.now() + DAY; }

    function processNode(node, added = false) {
        const text = node.nodeValue;
        if (!text || text.length < 4) return;
        if (lang === 'vi' && !/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(text)) return;
        // The same text earns room once: pages add a box, then what goes in it, and feeds move posts around.
        if (added && counted.get(node) !== text) shownCount = shownAfterNewText(shownCount, text.length, settings.intensity);
        counted.set(node, text);
        const hits = findHits(text, index).filter((h) => { const ok = shouldShow(h); if (ok) shownCount++; return ok; });
        if (!hits.length) return;
        // The page's own text node stays where it is (emptied), and our pieces go in a wrapper after it:
        // frameworks such as React hold a reference to that node and throw when it is gone.
        const frag = document.createElement('span');
        frag.className = 'lx-wrap';
        let last = 0;
        const src = text.normalize('NFC');
        for (const h of hits) {
            frag.append(src.slice(last, h.start));
            const orig = src.slice(h.start, h.end);
            const t = hitText(settings.mode, orig, h.en);
            const s = document.createElement('span');
            s.className = `lx-dial${t.hiddenEn ? ' lx-hl' : ''}${isDue(h.cardId) ? ' lx-due' : ''}`;
            s.textContent = t.text;
            s.dataset.vi = h.vi; s.dataset.en = h.en; s.dataset.card = h.cardId; s.dataset.orig = orig;
            frag.append(s);
            last = h.end;
        }
        frag.append(src.slice(last));
        entries.set(node, { orig: text, wrap: frag });
        node.nodeValue = '';
        node.after(frag);
    }

    // Text nodes we have swapped: node -> { orig: its text, wrap: the span holding our pieces }.
    const entries = new Map();
    // Text already counted against (or towards) the cap: node -> its text.
    const counted = new WeakMap();
    function restore(node) {
        const e = entries.get(node);
        if (!e) return;
        shownCount = Math.max(0, shownCount - e.wrap.querySelectorAll('.lx-dial').length);
        e.wrap.remove();
        if (node.nodeValue === '') node.nodeValue = e.orig;
        entries.delete(node);
    }
    function prune() {
        if (entries.size < 3000) return;
        for (const n of [...entries.keys()]) if (!n.isConnected) entries.delete(n);
    }

    function walk(root, added = false) {
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(n) {
                const p = n.parentElement;
                if (!p || p.closest(SKIP) || p.closest('[contenteditable],.lx-wrap,.lx-dial,.lx-tip')) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            },
        });
        const nodes = []; let n;
        while ((n = w.nextNode())) nodes.push(n);
        nodes.forEach((x) => processNode(x, added));
    }

    function undo() {
        for (const n of [...entries.keys()]) restore(n);
        closeTip();
    }

    // Queue an event for Lexica (applied next time Lexica is open, or sent by the worker with an account).
    function queue(ev) {
        chrome.storage.local.get({ pendingTaps: [] }, ({ pendingTaps }) => {
            chrome.storage.local.set({ pendingTaps: [...pendingTaps, { ...ev, at: Date.now() }].slice(-500) }, () => {
                if (ev.kind === 'tap') chrome.runtime.sendMessage({ type: 'dial-tap' }).catch?.(() => {});
            });
        });
    }

    // A tap means "not recalled"; it is queued when the tooltip closes, unless "Đã thuộc" or 👎 replaced it.
    let pendingTap = null;
    function closeTip() {
        if (pendingTap) queue({ kind: 'tap', cardId: pendingTap });
        pendingTap = null;
        tip?.remove(); tip = null;
    }
    function removeWord(cardId, key) {
        document.querySelectorAll('.lx-dial').forEach((s) => {
            if (s.dataset.card === cardId && (!key || ruleKey(s.dataset.card, s.dataset.vi) === key)) s.replaceWith(document.createTextNode(s.dataset.orig));
        });
    }

    // Feeds (Facebook, Threads) open or collapse the post from their own click/pointer handlers, which sit
    // below the document: listen first (capture) and keep a tap on a Blend word from reaching them.
    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend']) {
        document.addEventListener(type, (e) => { if (e.target.closest?.('.lx-dial')) e.stopPropagation(); }, true);
    }
    document.addEventListener('click', (e) => {
        const s = e.target.closest?.('.lx-dial');
        if (!s) { if (!e.target.closest?.('.lx-tip')) closeTip(); return; }
        e.preventDefault(); e.stopImmediatePropagation();
        closeTip();
        const c = CARDS[s.dataset.card] || {};
        const id = s.dataset.card, key = ruleKey(id, s.dataset.vi);
        // The card lives in a shadow root: the page's own CSS cannot restyle it.
        tip = document.createElement('div');
        tip.className = 'lx-tip';
        const root = tip.attachShadow({ mode: 'open' });
        const what = id[0] === 'g' ? 'cụm này' : 'từ này';
        const note = due[id] !== undefined ? `Lexica sẽ đưa ${what} vào lượt ôn tới.` : `Lexica sẽ thêm ${what} vào bộ thẻ học.`;
        root.innerHTML = `<style>${TIP_CSS}</style><div class="card">${tipHtml({ en: s.dataset.en, vi: s.dataset.vi, card: c, note })}</div>`;
        const $ = (q) => root.querySelector(q);
        pendingTap = id;
        const say = (text) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); };
        $('.say').onclick = () => say(s.dataset.en);
        root.querySelectorAll('.say-phrase').forEach((b) => { b.onclick = () => say(b.dataset.say); });
        $('.known').onclick = () => {
            pendingTap = null; known[id] = Date.now();
            queue({ kind: 'known', cardId: id });
            chrome.storage.local.get({ knownLocal: {} }, ({ knownLocal }) => chrome.storage.local.set({ knownLocal: { ...knownLocal, [id]: Date.now() } }));
            removeWord(id); closeTip();
        };
        $('.up').onclick = (ev) => { ev.target.classList.add('on'); queue({ kind: 'up', cardId: id, rule: key }); };
        $('.down').onclick = () => {
            pendingTap = null; hiddenRules.add(key);
            queue({ kind: 'down', cardId: id, rule: key });
            removeWord(id, key); closeTip();
        };
        // Below the word; above it when there is no room below.
        tip.style.setProperty('left', '0px', 'important'); tip.style.setProperty('top', '0px', 'important');
        document.body.append(tip);
        const r = s.getBoundingClientRect(), h = tip.offsetHeight;
        let top = r.bottom + 6;
        if (top + h > innerHeight - 8) top = r.top - h - 6 > 8 ? r.top - h - 6 : Math.max(8, innerHeight - h - 8);
        // !important inline: the host's own rule resets every property with !important.
        tip.style.setProperty('left', `${Math.max(8, Math.min(r.left, innerWidth - 348)) + scrollX}px`, 'important');
        tip.style.setProperty('top', `${top + scrollY}px`, 'important');
    }, true);

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTip(); });

    // Pages read and words shown per day (7 days), for the popup's estimate (#161). Numbers only, on this device.
    function countPage() {
        if (!shownCount) return;
        const day = new Date().toISOString().slice(0, 10);
        chrome.storage.local.get({ pageStats: {} }, ({ pageStats }) => {
            const d = pageStats[day] ?? { pages: 0, shown: 0 };
            const next = { ...pageStats, [day]: { pages: d.pages + 1, shown: d.shown + shownCount } };
            for (const k of Object.keys(next).sort().slice(0, -7)) delete next[k];
            chrome.storage.local.set({ pageStats: next });
        });
    }

    // Feeds go to and from their sign-in or payment page without a reload: Blend stops there and starts again after.
    let path = location.pathname, blocked = false;
    setInterval(() => {
        if (!enabled || (!blocked && path === location.pathname)) return;
        path = location.pathname;
        if (blockedNow() !== blocked) apply();
    }, 1000);

    function apply() {
        observer?.disconnect(); undo(); acc = 0; shownCount = 0;
        path = location.pathname; blocked = blockedNow();
        window.__lexicaBlendBlocked = blocked;
        if (!enabled || blocked) return;
        if (window.__lexicaFeed) {
            // The app's own tab (Facebook, Threads): the page's menus are in the phone's language and the posts in Vietnamese,
            // and a feed may still be empty now. Decide per text node (processNode needs Vietnamese letters), never per page.
            lang = 'vi';
        } else {
            lang = pageLanguage(document.body.innerText || '');
            // N7 (#165): English pages only when the learner turned it on.
            if (lang === 'en' && !settings.en) return;
            if (lang === 'other') return;
        }
        index = lang === 'en' ? EN_INDEX : VI_INDEX;
        walk(document.body);
        countPage();
        // New content on infinite feeds (Facebook, news lists).
        let t = null;
        const again = new Set();
        const queue = [];
        observer = new MutationObserver((muts) => {
            queue.push(...muts);
            for (const m of muts) {
                // The page removed a text node we had swapped: take our pieces with it.
                m.removedNodes.forEach((n) => { if (entries.has(n)) { entries.get(n).wrap.remove(); entries.delete(n); } });
                // The page wrote new text into a node we had swapped: show its text again, then swap afresh.
                if (m.type === 'characterData' && entries.has(m.target) && m.target.nodeValue !== '') { restore(m.target); again.add(m.target); }
            }
            clearTimeout(t);
            t = setTimeout(() => {
                prune();
                again.forEach((n) => { if (n.isConnected && n.parentElement && !n.parentElement.closest(SKIP + ',.lx-wrap,.lx-dial')) processNode(n); });
                again.clear();
                // On an endless feed the page cap is per batch of new posts, or the words would stop after the first screen.
                if (window.__lexicaFeed) shownCount = 0;
                // Every batch since the last run, not only the latest: a busy page keeps resetting the timer.
                const batch = queue.splice(0);
                batch.forEach((m) => m.addedNodes.forEach((n) => {
                    if (!n.isConnected) return;
                    if (n.nodeType === 1 && !n.closest('.lx-tip') && !n.classList.contains('lx-wrap')) walk(n, true);
                    else if (n.nodeType === 3 && n.parentElement && !n.parentElement.closest(SKIP + ',.lx-wrap,.lx-dial')) processNode(n, true);
                }));
            }, 400);
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    const DEFAULTS = { sites: {}, level: 50, intensity: null, mode: null, en: false };
    function read(v) {
        settings = {
            intensity: v.intensity || intensityFromLevel(v.level),
            mode: v.mode || defaultMode(learned),
            en: !!v.en,
        };
        return !!v.sites[host];
    }
    chrome.storage.local.get({ lexica: null, knownLocal: {} }, ({ lexica, knownLocal }) => {
        due = lexica?.due ?? {}; known = { ...(lexica?.known ?? {}), ...knownLocal }; learned = lexica?.learned ?? Object.keys(due).length; pickRules(lexica?.branch);
        chrome.storage.sync.get(DEFAULTS, (v) => { enabled = read(v); apply(); });
    });
    chrome.storage.onChanged.addListener((ch) => {
        let fresh = false;
        if (ch.lexica) {
            const l = ch.lexica.newValue, had = phrases, first = !Object.keys(due).length;
            due = l?.due ?? {}; known = { ...known, ...(l?.known ?? {}) }; learned = l?.learned ?? learned; pickRules(l?.branch);
            // Redraw an open page only when it would read differently (first link with Lexica, other branch), not at every sync.
            fresh = had !== phrases || (first && Object.keys(due).length > 0);
        }
        chrome.storage.sync.get(DEFAULTS, (v) => {
            const before = JSON.stringify([enabled, settings]);
            enabled = read(v);
            if (JSON.stringify([enabled, settings]) !== before || (fresh && enabled)) apply();
        });
    });
})();
