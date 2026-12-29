'use strict';
class DCLogic {}
class Component extends DCLogic {
state = { n: 0, menu: '', pane: 'list', swap: false, scene: '', from: -1, goal: 30, day: 0, first: true, sheet: true };
pace = [0, 4, 7, 10, 12, 16, 19, 22, 25, 30];
say(n, o) { if (window.SOUND) window.SOUND.play(n, o); }
daysOf(g) { return this.pace.map(d => d && Math.max(1, Math.round(d * g / 30))); }
tops = [405, 372, 356, 330, 300, 300, 300, 300, 300, 300];
componentWillUnmount() { clearTimeout(this.t1); clearTimeout(this.t2); }
leave(more, then) {
this.setState(Object.assign({ sheet: false, going: true, back: true }, more));
this.t1 = setTimeout(() => { this.setState({ going: false, first: false }); if (then) then(); }, 750);
}
goal(box) {
this.say('tap');
window.WHEEL.set(box.querySelector('.w'), this.state.goal);
this.setState({ menu: '', swap: false, going: true, back: false });
this.t1 = setTimeout(() => this.setState({ sheet: true, going: false }), 330);
}
keep(box) {
this.say(this.state.first ? 'start' : 'tap');
const g = window.WHEEL.get(box.querySelector('.w')) || this.state.goal, d = this.daysOf(g);
if (this.state.first) { this.leave({ goal: g }, () => window.RUNNER_POKE && window.RUNNER_POKE(box)); return; }
let n = 0; d.forEach((x, i) => { if (x <= this.state.day) n = i; });
this.leave({ goal: g, n, quiet: false });
}
begin() {
const old = this.state.n, num = this.state.day;
if (num === 0) { this.setState({ menu: '', swap: false }); return; }
if (window.SOUND) window.SOUND.count(num, Math.min(4.1, 1.2 + num * .16));
if (old === 0) { this.setState({ menu: '', swap: false, scene: 'count', from: 0, num }); this.t1 = setTimeout(() => this.setState({ scene: '', from: -1, day: 0 }), 4600); return; }
this.setState({ menu: '', swap: false, scene: 'down', from: old, num });
this.t1 = setTimeout(() => {
this.setState({ n: 0, day: 0, scene: 'storm' });
this.t2 = setTimeout(() => this.setState({ scene: '', from: -1, quiet: true }), 3700);
}, 2900);
}
place(box, x, live) {
const s = box.querySelector('[data-scene]');
s.style.transition = live ? 'none' : 'transform .45s cubic-bezier(.2,.8,.2,1), border-radius .45s';
s.style.transform = 'translateX(' + x + 'px)';
s.style.borderRadius = x < 0 ? '36px' : '0px';
}
renderVals() {
const s = this.state, n = s.n, open = s.menu !== '', busy = s.scene !== '', W = 250, from = s.num || 0, still = busy || s.sheet || s.going, box = e => e.currentTarget.closest('[data-stage]');
// the menu and the question share one place: the first is gone before the second comes, and what was open stays as it is while the world slides back over it
const side = k => { const on = s.pane === k; return [on && !s.sheet && (k === 'list' && !busy || open) ? 'visible' : 'hidden', on ? 1 : 0, s.swap ? on ? 'opacity .18s .13s, visibility 0s .13s' : 'opacity .12s, visibility 0s .12s' : !open && on ? 'visibility 0s .45s' : 'none']; };
const v = {
won: s.day === 1 ? 'יום אחד' : s.day + ' ימים',
day: busy ? Array.from({ length: from + 1 }, (_, i) => i).join('\n') : s.day, ty: this.tops[n] + 'px', th: (672 - this.tops[n]) + 'px',
next: 'שלב ' + (n + 1) + ' מתוך 10. לשלב הבא',
advance: () => { if (this.swiped || still) return; const k = (n + 1) % 10; this.setState({ n: k, day: this.daysOf(s.goal)[k], quiet: false }); },
goal: e => this.goal(box(e)),
done: e => { if (s.sheet) this.keep(box(e)); },
cancel: () => { if (s.sheet && !s.first) { this.say('close'); this.leave({}); } },
doneT: s.first ? 'מתחילים' : 'שמירה', cxD: s.first ? 'none' : 'block',
openMenu: () => { if (!this.swiped && !still) { this.say('open'); this.setState({ menu: 'list', pane: 'list', swap: false }); } },
close: () => { if (!s.sheet && this.swiped) return; this.say('close'); if (s.sheet) this.leave({}); else this.setState({ menu: '', swap: false }); },
goalN: s.goal, goalU: s.goal === 1 ? 'יום' : 'ימים',
ask: () => { if (s.menu !== 'list') return; this.say('deep'); this.setState({ menu: 'ask', pane: 'ask', swap: true }); },
back: () => { if (s.menu !== 'ask') return; this.say('tap'); this.setState({ menu: 'list', pane: 'list', swap: true }); },
fall: () => { if (s.menu !== 'ask') return; this.say('deep', { r: .8 }); this.begin(); },
key: e => { if (e.key !== 'Escape') return; if (s.sheet && !s.first) this.leave({}); else if (open) this.setState({ menu: '', swap: false }); },
down: e => { if (!open && s.pane !== 'list') this.setState({ pane: 'list', swap: false }); this.swiped = false; this.p = still || e.target.closest('[data-win]') ? null : { x: e.clientX, y: e.clientY, on: false, k: e.currentTarget.getBoundingClientRect().width / 390 || 1 }; },
move: e => {
const p = this.p; if (!p) return;
const dx = (e.clientX - p.x) / p.k, dy = (e.clientY - p.y) / p.k;
if (!p.on) { if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { this.p = null; return; } if (Math.abs(dx) < 12) return; p.on = true; this.swiped = true; }
p.dx = dx; this.place(e.currentTarget, Math.min(0, Math.max(-W - 20, (open ? -W : 0) + (open ? dx : -Math.abs(dx)))), true);
},
up: e => {
const p = this.p; this.p = null; if (!p || !p.on) return;
const now = open ? !(p.dx > 45) : Math.abs(p.dx) > 45;
this.place(e.currentTarget, now ? -W : 0, false);
if (now !== open) { this.say(now ? 'open' : 'close'); this.setState(now ? { menu: 'list', pane: 'list', swap: false } : { menu: '', swap: false }); }
},
z0: s.scene === 'storm' ? 1 : 0, ca: s.scene === 'storm' ? 'dark 2.8s ease-in-out both' : 'none',
slide: s.sheet ? 'translateY(calc(-' + (s.first ? 300 : 284) + 'px - var(--cut) * .8))' : open ? 'translateX(-' + W + 'px)' : 'translateX(0px)',
sceneT: s.sheet || s.going && s.back ? 'transform .7s cubic-bezier(.4,0,.15,1), border-radius .3s' : 'transform .45s cubic-bezier(.2,.8,.2,1), border-radius .45s', radius: open ? '36px' : '0px',
cardY: s.sheet ? 'translateY(0px)' : 'translateY(100%)', cardV: s.sheet ? 'visible' : 'hidden', gripV: s.sheet || s.going ? 'hidden' : 'visible', shutV: open || s.sheet && !s.first ? 'visible' : 'hidden',
listV: side('list')[0], listO: side('list')[1], listT: side('list')[2], askV: side('ask')[0], askO: side('ask')[1], askT: side('ask')[2],
numN: -112 * from + 'px', numA: busy ? 'back ' + Math.min(4.1, 1.2 + from * .16) + 's cubic-bezier(.5,0,.2,1) .35s both' : 'none'
};
for (let i = 0; i < 10; i++) {
const on = i === n, old = s.scene === 'storm' && i === s.from;
v['o' + i] = on || old ? 1 : 0; v['v' + i] = on || old ? 'visible' : 'hidden';
v['t' + i] = s.scene === 'storm' || s.quiet ? 'none' : 'opacity .5s, visibility .5s';
v['m' + i] = s.scene === 'down' && on || old ? 'rest' : s.scene === 'storm' && on ? 'arrive' : i === 9 && on && !busy && s.day >= s.goal ? 'goal' : '';
}
return v;
}
}
// The installed app: runs the same screen as the canvas (canvas_home.py, class Component), with real days. Built by app.py.
// What is kept on the phone: {start: 'YYYY-MM-DD', goal: days, done: celebrated}. In localStorage, with a second copy in IndexedDB.
const KEY = 'untoxic', pad = v => String(v).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const num = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const since = s => Math.max(0, Math.round(num(today()) - num(s)));          // calendar days: a new day starts at midnight on the phone's clock
const ok = r => r && /^\d{4}-\d\d-\d\d$/.test(r.start) && r.goal >= 1 ? r : null;
const base = () => new Promise((yes, no) => { const q = indexedDB.open(KEY, 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => yes(q.result); q.onerror = q.onblocked = no; });
const copy = {
  async put(r) { try { (await base()).transaction('kv', 'readwrite').objectStore('kv').put(r, KEY); } catch (e) {} },
  async get() { try { const b = await base(); return await new Promise((yes, no) => { const q = b.transaction('kv').objectStore('kv').get(KEY); q.onsuccess = () => yes(q.result); q.onerror = no; }); } catch (e) { return null; } }
};
const read = () => { try { return ok(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return null; } };
const write = r => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {} copy.put(r); };

class App extends Component {
  constructor(root, rec) {
    super(); this.root = root; this.rec = rec; this.party = false; this.holes = [];
    const s = this.state; if (rec) Object.assign(s, { goal: rec.goal, day: since(rec.start), first: false, sheet: false }); else Object.assign(s, { first: true, sheet: true, n: 0, day: 0 });
    s.n = this.stageOf(s.day, s.goal); this.bind(); this.setState({});
  }
  stageOf(day, goal) { let n = 0; this.daysOf(goal).forEach((d, i) => { if (d <= day) n = i; }); return n; }
  save(more) { this.rec = Object.assign({ start: today(), goal: this.state.goal, done: false }, this.rec, more); write(this.rec); }
  bind() {                                    // {{name}} in attributes and in the number
    const all = [this.root, ...this.root.querySelectorAll('*')];
    for (const e of all) for (const a of [...e.attributes]) if (a.value.includes('{{')) {
      const on = /^on(\w+)$/i.exec(a.name), k = a.value.slice(2, -2);
      if (on) { e.removeAttribute(a.name); e.addEventListener(on[1].toLowerCase(), ev => this.v[k] && this.v[k](ev)); } else this.holes.push({ e, a: a.name, t: a.value });
    }
    const w = document.createTreeWalker(this.root, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.includes('{{')) this.holes.push({ e: w.currentNode, t: w.currentNode.data });
  }
  mount(n) { const h = this.root.querySelector(`[data-hold="${n}"]`); if (!h.firstChild) h.append(document.getElementById('s' + n).content.cloneNode(true)); }
  setState(more) {
    const s = Object.assign(this.state, more); this.mount(s.n); if (s.menu === 'ask' || s.scene) this.mount(0); if (s.from > 0) this.mount(s.from);
    if (s.day < s.goal) this.party = false; else if (this.rec && !s.scene && !s.sheet && !s.going && !this.rec.done) { this.party = true; this.save({ done: true }); }
    const v = this.v = this.renderVals(); if (v.m9 === 'goal' && !this.party) v.m9 = this.rec && this.rec.done ? 'healed' : '';
    for (const h of this.holes) { const t = h.t.replace(/\{\{(\w+)\}\}/g, (_, k) => v[k]); if (t === h.last) continue; h.last = t; if (h.a) h.e.setAttribute(h.a, t); else h.e.data = t; }
    clearTimeout(this.sweep); this.sweep = setTimeout(() => { if (s.scene || s.menu === 'ask') return; this.root.querySelectorAll('[data-hold]').forEach(h => { if (+h.dataset.hold !== s.n) h.replaceChildren(); }); }, 1200);      // only the screen in use stays in memory
  }
  keep(box) {
    const first = this.state.first, g = window.WHEEL.get(box.querySelector('.w')) || this.state.goal; if (first) { this.rec = null; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
    this.save({ goal: g, done: !first && this.rec.done && this.state.day >= g }); super.keep(box);
  }
  begin() { this.save({ start: today(), done: false }); super.begin(); }      // written the moment it is confirmed, before the animation
  refresh() { const s = this.state; if (!this.rec || s.scene || s.sheet || s.going) return; const day = since(this.rec.start); if (day !== s.day) this.setState({ day, n: this.stageOf(day, s.goal), quiet: false }); }
}

const fit = document.getElementById('fit');
function size() {
  const alone = navigator.standalone || matchMedia('(display-mode: standalone)').matches, W = innerWidth, H = alone && innerHeight > W ? Math.max(innerHeight, screen.height) : innerHeight;
  const wide = W / H > .64, k = wide ? H / 844 : Math.max(W / 390, H / 844), vh = Math.min(844, H / k);
  fit.style.transform = `translateX(${(W - 390 * k) / 2}px) scale(${k})`; document.body.classList.toggle('short', 844 - vh > 40); fit.style.setProperty('--cut', 844 - vh + 'px'); document.documentElement.style.height = H + 'px';
}
addEventListener('resize', size); size();
(async () => {
  if (navigator.standalone === false && /iPhone|iPad|iPod/.test(navigator.userAgent)) document.body.classList.add('tab');      // open in Safari, not yet on the home screen
  let r = read(); if (!r) { r = ok(await Promise.race([copy.get(), new Promise(y => setTimeout(y, 900))])); if (r) write(r); } else copy.put(r);
  const app = new App(fit.querySelector('[data-stage]'), r); fit.style.visibility = 'visible';
  addEventListener('visibilitychange', () => { if (!document.hidden) app.refresh(); }); addEventListener('pageshow', () => app.refresh()); setInterval(() => app.refresh(), 20000);
})();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
