/* 모비멘토 모듈 1.0.0 (page, keep, send, intake, cart, windows, find) 8f75e996e732
   여러 사이트가 함께 쓰는 파일입니다. 여기서 고치지 말고 '홈페이지_모듈' 원본을 고친 뒤 다시 넣으세요. */
/* page: 어느 화면에나 필요한 기본기. 모양은 모두 사이트의 CSS 가 정합니다.
   MV.skip(링크)                        '본문으로 건너뛰기'. 주소를 바꾸지 않고 main 으로 갑니다
   MV.menu({ button, veil, wide, text })  휴대폰 메뉴. body 에 nav-open 을 붙였다 뗍니다. Esc, 바깥, 넓은 화면에서 닫힘
   MV.reveal('.rv')                     화면에 들어오면 in 을 붙입니다. 한꺼번에 들어오면 차례로. 효과가 안 돌아도 내용은 보입니다
   MV.typing('main input, main textarea')  적는 동안 body 에 is-typing(떠 있는 버튼이 칸을 가리지 않게)
   MV.josa('봉투', '은', '는') → '는' · MV.today() → '2026-12-23' · MV.dayText('2026-12-23') → '2026년 12월 23일 (수)' */
(() => {
  const MV = (window.MV ||= {});
  MV.skip = (link) => link.addEventListener('click', (e) => {
    const m = document.querySelector('main');
    e.preventDefault();
    if (m) { m.tabIndex = -1; m.focus({ preventScroll: true }); m.scrollIntoView({ block: 'start' }); }
  });

  MV.menu = ({ button, veil, wide = '(min-width: 1181px)', text = ['메뉴', '닫기'] }) => {
    const open = () => document.body.classList.contains('nav-open');
    const set = (on) => { document.body.classList.toggle('nav-open', on); button.setAttribute('aria-expanded', on); button.textContent = text[on ? 1 : 0]; };
    button.addEventListener('click', () => set(!open()));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && open()) { set(false); button.focus(); } });
    veil?.addEventListener('click', () => set(false));
    matchMedia(wide).addEventListener('change', (e) => e.matches && set(false));
    return set;
  };

  MV.reveal = (what, { gap = 70, most = 6 } = {}) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = !('IntersectionObserver' in window) ? null : new IntersectionObserver((list) => list.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left) // 위에서 아래로, 왼쪽에서 오른쪽으로
      .forEach((e, i) => {
        seen.unobserve(e.target);
        if (i && !calm) {
          const d = Math.min(i, most) * gap;
          e.target.style.transitionDelay = d + 'ms';
          setTimeout(() => e.target.style.removeProperty('transition-delay'), d + 1600);
        }
        e.target.classList.add('in');
      }), { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll(what).forEach((el) => (seen ? seen.observe(el) : el.classList.add('in')));
    /* 안전장치: 이미 화면에 닿았는데 안 나타난 것은 잠시 뒤 보이게 합니다. 아래쪽 것은 스크롤 효과를 위해 그대로 둡니다. */
    setTimeout(() => document.querySelectorAll(what).forEach((el) => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); }), 4000);
  };

  MV.typing = (what) => {
    const on = (e) => e.target?.matches?.(what);
    document.addEventListener('focusin', (e) => { if (on(e)) document.body.classList.add('is-typing'); });
    document.addEventListener('focusout', (e) => { if (on(e)) document.body.classList.remove('is-typing'); });
  };

  /* 받침에 맞는 말. 한글로 끝나지 않으면 둘 다 적습니다: 은(는) */
  MV.josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c < 0 || c > 11171 ? `${a}(${b})` : c % 28 ? a : b; };
  MV.today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
  MV.dayText = (iso) => { const d = iso && new Date(iso + 'T00:00'); return d && !isNaN(d) ? `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})` : ''; };
})();

/* keep: 적던 것, 담은 것을 손님 브라우저에만 잠시 두기(서버 전송 없음).
   MV.keep('이름')              이 탭을 닫을 때까지
   MV.keep('이름', { days: 30 }) 다시 와도 30일
   .save(값) .load() .clear() .take()  take 는 읽고 바로 지움(화면 사이에 한 번 넘길 때)
   저장이 막힌 브라우저, 깨진 값, 기한이 지난 값은 모두 '없음(null)'으로 봅니다. */
(() => {
  const MV = (window.MV ||= {});
  MV.keep = (key, { days = 0 } = {}) => {
    const box = () => (days ? localStorage : sessionStorage);
    const me = {
      save(v) { try { box().setItem(key, JSON.stringify(days ? { t: Date.now(), L: v } : v)); return true; } catch (_) { return false; } },
      load() {
        try {
          const d = JSON.parse(box().getItem(key) || 'null');
          if (!days) return d;
          return d && Date.now() - d.t < days * 864e5 ? d.L ?? null : null;
        } catch (_) { return null; }
      },
      clear() { try { box().removeItem(key); } catch (_) {} },
      take() { const v = me.load(); me.clear(); return v; },
    };
    return me;
  };
})();

/* send: 손님이 적은 글을 메일·복사·파일로 내보내기.
   MV.mailto('주소')(제목, 본문)  메일 앱 주소      MV.gmail('주소')(제목, 본문)  Gmail 쓰기 창 주소
   MV.fit(주소만들기, 제목, 본문, { max, tail, end })  주소 길이에 맞춰 담기. → { href, body, cut }
     본문을 배열로 주면 긴 판부터 차례로 맞춰 보고, 마지막 판도 길면 줄 끝에서 자르고 tail(안내)을 붙입니다. end 는 잘려도 꼭 남길 끝말.
   await MV.copy(글)  복사. 막히면 옛 방식으로 한 번 더. → 됐는지
   MV.copyNow(글)     새 창을 열기 직전처럼 기다릴 수 없을 때. → 됐는지
   MV.file('이름.txt', 글)
   MV.reachable(글)   답을 보낼 수 있는 이메일이나 전화번호인지 */
(() => {
  const MV = (window.MV ||= {});
  /* 반쪽만 남은 그림 글자(이모지)가 있으면 주소를 만들다 멈추므로 뺍니다. */
  const enc = (s) => encodeURIComponent(String(s).replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, ''));
  MV.mailto = (to) => (sub, body) => `mailto:${to}?subject=${enc(sub)}&body=${enc(body)}`;
  MV.gmail = (to) => (sub, body) => `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(to)}&su=${enc(sub)}&body=${enc(body)}`;

  MV.fit = (url, sub, body, { max = 1800, tail = '', end = '' } = {}) => {
    const L = [].concat(body), long = (b) => url(sub, b).length > max;
    const whole = L.find((b) => !long(b + end));
    if (whole !== undefined) return { href: url(sub, whole + end), body: whole + end, cut: false };
    let b = L[L.length - 1];
    while (long(b + tail + end) && b.length > 40) {
      const n = Math.floor(b.length * 0.9), line = b.lastIndexOf('\n', n);
      b = b.slice(0, line > n * 0.8 ? line : n);
    }
    return { href: url(sub, b + tail + end), body: b + tail + end, cut: true };
  };

  MV.copyNow = (text) => {
    const was = document.activeElement, open = [...document.querySelectorAll('dialog[open]')].pop();
    const x = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    x.style.cssText = 'position:fixed;top:0;opacity:0';
    (open || document.body).append(x); // 창이 열려 있으면 창 안에서만 고를 수 있습니다
    x.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    x.remove();
    was?.focus?.({ preventScroll: true });
    return ok;
  };
  MV.copy = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch (_) { return MV.copyNow(text); } };

  MV.file = (name, text) => {
    const u = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' }));
    Object.assign(document.createElement('a'), { href: u, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  };

  MV.reachable = (v) => {
    const s = String(v).trim(), n = s.replace(/\D/g, '').length;
    return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>.]+$/.test(s) || (/^[+0-9][0-9 ()-]{6,24}$/.test(s) && n >= 8 && n <= 15);
  };
})();

/* intake: 서버로 바로 접수(받는 쪽은 server/worker).
   MV.intakeOn()  이 화면에서 접수를 켰는지. <meta name="mv-intake" content="server"> 가 있을 때만 켜집니다.
   const post = MV.intake();
   post.trap(폼)          자동 프로그램을 거르는 숨은 칸 넣기(폼을 새로 그릴 때마다)
   await post.send({ kind, category, name, contact, subject, text })
     → { state, id }  ok 접수됨(id 가 접수 번호) · full 몰려서 못 받음 · no 거절됨 · unsure 됐는지 모름 · busy 이미 보내는 중
   post.renew()           같은 내용이라도 다음은 새 접수로(주문함을 비운 뒤)
   '접수됐다'는 말은 ok 일 때만 하세요. 내용이 같으면 같은 번호표로 보내므로 몇 번을 눌러도 한 건만 접수됩니다. */
(() => {
  const MV = (window.MV ||= {}), born = performance.now();
  MV.intakeOn = () => document.querySelector('meta[name="mv-intake"]')?.content === 'server';
  MV.intake = ({ url = '/api/intake', wait = 15000 } = {}) => {
    let ticket = { sig: '', key: '' }, busy = false, hole = null;
    return {
      get busy() { return busy; },
      renew() { ticket = { sig: '', key: '' }; },
      trap(form) {
        const lab = document.createElement('label');
        hole = Object.assign(document.createElement('input'), { name: 'mv_extra_memo', tabIndex: -1, autocomplete: 'off' });
        lab.className = 'mv-trap'; lab.setAttribute('aria-hidden', 'true');
        lab.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
        lab.append('이 칸은 비워 두세요 ', hole); form.append(lab);
      },
      async send(data) {
        if (busy) return { state: 'busy' };
        const sig = JSON.stringify(data);
        if (ticket.sig !== sig) ticket = { sig, key: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2) };
        const { key } = ticket, ctl = new AbortController(), t = setTimeout(() => ctl.abort(), wait);
        busy = true;
        try {
          const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key }, signal: ctl.signal,
            body: JSON.stringify({ key, ...data, guard: { hp: hole ? hole.value : '', ms: Math.round(performance.now() - born) } }) });
          const back = await res.json().catch(() => null);
          if (res.ok) return typeof back?.id === 'string' && back.id ? { state: 'ok', id: back.id } : { state: 'unsure' };
          return { state: res.status === 429 ? 'full' : 'no' };
        } catch (_) { return { state: 'unsure' }; } finally { clearTimeout(t); busy = false; }
      },
    };
  };
})();

/* cart: 담기. 새로고침해도 남고, 며칠 뒤 다시 와도 이어 담고, 목록을 링크로 보냅니다. (keep 필요)
   const box = MV.cart({ key, later, days, max, revive, slim, same, code, decode });
     revive(저장된 것) → 지금도 파는 상품이면 고친 상품, 아니면 null(값은 손님이 바꿀 수 있으니 여기서 꼭 거르세요)
     slim(상품)   → 며칠 뒤까지 남길 것만. 연락처와 직접 적은 글은 빼세요. 남기지 않을 상품이면 null
     same(a, b)   → 같은 구성인지
     code(상품) → 'card.rec.100' 같은 짧은 글(영문·숫자·. _ - 만),  decode(글) → 상품 또는 null
   box.load() → { items, prev }     prev 는 지난번에 담아 두고 아직 이어 담지 않은 것
   box.save(items, prev) → prev     이미 담은 것을 뺀 prev. 바뀔 때마다 부르세요
   box.url(items) → 링크            box.read() → 링크로 받은 상품들(없으면 null). 읽으면 주소에서 지웁니다 */
(() => {
  const MV = (window.MV ||= {});
  MV.cart = ({ key, later, days = 30, max = 40, revive, slim = (x) => x, same, code, decode }) => {
    const now = MV.keep(key), old = MV.keep(later, { days });
    const safe = (f, x) => { try { return f(x) || null; } catch (_) { return null; } };
    const list = (L) => (Array.isArray(L) ? L.map((x) => safe(revive, x)).filter(Boolean) : []);
    return {
      load: () => ({ items: list(now.load()), prev: list(old.load()) }),
      save(items, prev = []) {
        const rest = prev.filter((x) => !items.some((c) => same(c, x))), L = [...items.map(slim).filter(Boolean), ...rest].slice(0, max);
        now.save(items);
        if (L.length) old.save(L); else old.clear();
        return rest;
      },
      url: (items) => location.origin + location.pathname + '#list=' + items.slice(0, max).map(code).join(','),
      read() {
        if (!location.hash.startsWith('#list=')) return null;
        const m = /^#list=([\w.,-]{1,4000})$/.exec(location.hash);
        history.replaceState(null, '', location.pathname + location.search);
        return m ? m[1].split(',').slice(0, max).map((s) => safe(decode, s)).filter(Boolean) : [];
      },
    };
  };
})();

/* windows: 겹쳐 뜨는 창(dialog). 휴대폰의 '뒤로'가 화면을 떠나지 않고 창만 닫습니다. 바깥을 눌러도, Esc 를 눌러도 닫힙니다.
   const W = MV.windows(상자);        상자 안의 dialog 를 모두 맡습니다
   W.show(창)  W.shut()  W.start()    start 는 첫 화면이 다 그려진 뒤 한 번. 그 전에 연 창은 기록을 만들지 않아, 뒤로 가면 보던 화면입니다
   W.quiet(함수)                      안에서 여는 창은 기록을 만들지 않음(주소를 보고 여는 창)
   창마다 주소를 붙이는 사이트만 쓰는 끼움 자리:
     before(창) 기록 만들기 직전 · closed(창) 닫힌 직후 · stay() 참이면 '뒤로'에도 그대로 둠 · reopened(창) 되돌리는 사이에 새로 연 창 */
(() => {
  const MV = (window.MV ||= {});
  MV.windows = (root, { before, closed, stay, reopened } = {}) => {
    let ready = false, going = false; // going: 창을 열 때 만든 기록을 되돌리는 중
    const first = () => root.querySelector('dialog[open]');
    const mark = (d) => {
      before?.(d);
      history.scrollRestoration = 'manual'; history.pushState({ mv: 1 }, ''); history.scrollRestoration = 'auto'; // 되돌아올 때 화면이 움직이지 않게
    };
    const shut = () => root.querySelectorAll('dialog[open]').forEach((d) => d.close());
    root.querySelectorAll('dialog').forEach((d) => {
      d.addEventListener('close', () => { closed?.(d); if (history.state?.mv && !going && !first()) { going = true; history.back(); } });
      d.addEventListener('click', (e) => {
        if (e.target !== d) return;
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
      });
    });
    addEventListener('popstate', () => {
      if (history.state?.mv) return;
      history.scrollRestoration = 'auto';
      const late = going && first(); going = false; // 되돌리는 사이에 새로 연 창은 그대로 둡니다
      if (!late) { if (!stay?.()) shut(); return; }
      mark(late); reopened?.(late);
    });
    return {
      shut,
      show(d) { if (!d.open) d.showModal(); d.scrollTop = 0; if (ready && !going && !history.state?.mv) mark(d); },
      start() { ready = true; },
      quiet(f) { const was = ready; ready = false; try { return f(); } finally { ready = was; } },
    };
  };
})();

/* find: 손님 말로 찾기. AI 를 쓰지 않고, 입력한 글은 어디로도 보내지 않습니다.
   물음에 맞는 답 찾기(채팅 안내, 자주 묻는 질문)
     const ask = MV.answers([{ q, terms, topic, boost, onlyWith }], { hints: { 분야: /말/ }, here: 지금 화면의 분야, common: ['어느 분야에나 맞는 묶음'] });
     ask('명함 얼마예요') → { hits: [{ e, score }], near: [...] }   near 는 맞는 말이 없을 때 글자가 비슷한 것(오타 대비)
     ask.topics('글') → 글에 들어 있는 분야들
   상품 찾기
     const s = MV.search('명함 100장 제작');   수량과 군말은 빼고 봅니다
     s.every(목록, (x) => 글)  말이 다 맞는 것 · s.some(목록, 글)  하나라도 · s.first(목록, (x) => 이름)  이름이 맞는 것을 앞으로 */
(() => {
  const MV = (window.MV ||= {});
  const norm = (MV.norm = (s) => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''));
  const grams = (s) => { const g = new Map(); for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); g.set(k, (g.get(k) || 0) + 1); } return g; };
  const alike = (a, b) => {
    const A = grams(a), B = grams(b); let hit = 0, n = 0;
    A.forEach((v, k) => { n += v; hit += Math.min(v, B.get(k) || 0); }); B.forEach((v) => { n += v; });
    return n ? (2 * hit) / n : 0;
  };
  MV.answers = (list, { hints = {}, here = '', common = [] } = {}) => {
    const keys = list.map((e) => ({ e, terms: [...new Set([e.q, ...(e.terms || [])].map(norm).filter(Boolean))] }));
    const topics = (text) => { const n = norm(text); return Object.keys(hints).filter((t) => hints[t].test(n)); };
    const ask = (text) => {
      const n = norm(text);
      if (!n) return { hits: [], near: [] };
      const hinted = topics(text);
      const hits = keys.map(({ e, terms }) => {
        if (e.onlyWith && !hinted.includes(e.onlyWith)) return { e, score: 0 };
        /* 겹치는 말(예: '인쇄'와 '인쇄물')은 긴 쪽 하나만 셉니다. */
        const found = terms.filter((k) => n.includes(k)), own = found.filter((k) => !found.some((o) => o !== k && o.includes(k)));
        let score = own.reduce((s, k) => s + Math.min(k.length, 6), 0);
        /* 가격·기간 같은 물음은 분야가 맞거나 분야를 말하지 않았을 때만 더 높게 봅니다. */
        if (score && e.boost && (common.includes(e.topic) || !hinted.length || hinted.includes(e.topic))) score += e.boost;
        if (score && hinted.includes(e.topic)) score += 2;
        if (score && here && e.topic === here) score += 1;
        return { e, score };
      }).filter((r) => r.score > 1).sort((a, b) => b.score - a.score);
      const near = hits.length ? [] : keys.map(({ e, terms }) => ({ e, score: Math.max(0, ...terms.map((k) => alike(n, k))) }))
        .filter((r) => r.score >= 0.34).sort((a, b) => b.score - a.score).slice(0, 3);
      return { hits, near };
    };
    ask.topics = topics;
    return ask;
  };

  const flat = (s) => s.toLowerCase().replace(/[\s·]/g, '');
  const FILL = /^(\d+(장|매|부|권|명|개|벌|쪽|페이지|인|대)?|제작|만들기|만들어|주문|인쇄|인쇄물|견적|가격|비용)$/;
  MV.search = (q, { skip = FILL } = {}) => {
    const all = q.trim().split(/\s+/).map(flat).filter(Boolean), core = all.filter((w) => !skip.test(w)), ws = core.length ? core : all;
    return {
      words: ws,
      every: (L, text) => L.filter((x) => { const t = flat(text(x)); return ws.every((w) => t.includes(w)); }),
      some: (L, text) => L.filter((x) => { const t = flat(text(x)); return ws.some((w) => w.length > 1 && t.includes(w)); }),
      first: (L, name) => { const hit = (x) => ws.some((w) => flat(name(x)).includes(w)); return [...L.filter(hit), ...L.filter((x) => !hit(x))]; },
    };
  };
})();
