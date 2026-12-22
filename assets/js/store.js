/* 매장: 매대 → 비교 → 상품 → 주문함 → 한 번에 견적 요청.
   - 상품 이름과 소개는 아래 P, 철마다 바꾸는 줄은 FRONT 만 고치면 바뀝니다.
   - 구성(절약형·추천·업그레이드)은 recommend.js 의 값을 그대로 읽습니다. 금액은 쓰지 않습니다. */
(() => {
'use strict';
const root = document.querySelector('.st'), D = window.MovimentoRecommend?.data;
if (!root || !D) return;
const NAME = window.MovimentoRecommend.NAMES, SRC = (n) => 'assets/img/store/' + n + '.webp';
const T = (model, id) => { const u = model.uses.find((x) => x.id === id); if (!u) throw new Error(id); return ['save', 'rec', 'up'].map((k) => ({ k, name: NAME[k], lead: u.tiers[k].lead, spec: u.tiers[k].spec, diff: u.tiers[k].diff })); };
const one = (lead, spec, diff) => [{ k: 'rec', name: '기본', lead, spec, diff }];
const P = [
  { id: 'web-school', g: 'web', name: '학교·기관 홈페이지', img: ['web-school', 'web-learning', 'web-admin'], say: '공지와 자료를 담당자가 직접 올리게', t: T(D.web, 'school'), unit: '', facts: ['직접 수정', '휴대폰 화면'], fit: '학교, 교육기관, 센터', prep: '기관 소개 글, 로고, 옮길 자료 목록', tip: '공지와 자료가 많다면', also: ['web-care', 'leaflet'], demo: 1 },
  { id: 'web-company', g: 'web', name: '회사·매장 홈페이지', img: ['web-corp', 'web-bakery', 'web-admin'], say: '무엇을 하는 곳인지 보여 주고 문의를 받게', t: T(D.web, 'company'), unit: '', facts: ['문의 받기', '휴대폰 화면'], fit: '회사, 매장, 단체', prep: '회사 소개 글, 로고, 사진', tip: '문의를 늘리고 싶다면', also: ['card', 'web-care'], demo: 1 },
  { id: 'web-renew', g: 'web', name: '쓰던 홈페이지 새로 고치기', img: ['web-center', 'web-learning'], say: '휴대폰에서 보기 어렵고 메뉴가 복잡해졌다면', t: [
    { k: 'save', name: NAME.save, lead: '보이는 화면부터 먼저', spec: ['휴대폰 화면 정리', '메뉴 다시 구성'], diff: '글은 꼭 필요한 것만 새로 넣고 화면과 메뉴를 정리해요. 비용은 줄어드는 쪽이에요.' },
    { k: 'rec', name: NAME.rec, lead: '쓰던 글도 함께 옮길 때', spec: ['휴대폰 화면 정리', '메뉴 다시 구성', '필요한 게시물 이전'], diff: '남길 게시물과 자료를 골라 새 화면으로 옮겨요. 옮길 양은 함께 보고 정해요.' },
    { k: 'up', name: NAME.up, lead: '앞으로는 직접 고치고 싶을 때', spec: ['추천 구성 전체', '관리자 화면', '함께 관리(오픈 후 운영)'], diff: '공지와 사진은 담당자가 바로 고치고, 어려운 것은 모비멘토와 나눠 맡아요. 비용은 올라가는 쪽이에요.' }], unit: '', facts: ['개편', '자료 이전'], fit: '이미 홈페이지가 있는 학교, 기관, 회사', prep: '지금 홈페이지 주소와 남길 자료 목록', tip: '이미 쓰는 사이트가 있다면', also: ['web-care', 'leaflet'], demo: 1 },
  { id: 'web-care', g: 'web', name: '홈페이지 관리 맡기기', img: ['web-admin', 'web-corp'], say: '공지, 사진, 연락처가 바뀔 때마다 손쉽게', t: [
    { k: 'save', name: '직접 수정', lead: '담당자가 바로 고칠 때', spec: ['공지·일정·가격·사진·문구', '관리 화면 사용 안내'], diff: '관리 화면에서 담당자가 직접 고쳐요. 관리자 기능을 고른 홈페이지에서 할 수 있어요.' },
    { k: 'rec', name: '함께 관리', lead: '쉬운 것은 직접, 어려운 것은 맡길 때', spec: ['자주 바뀌는 것은 직접', '어려운 것은 모비멘토'], diff: '누가 무엇을 맡을지 계약 전에 나눠 정해요.' },
    { k: 'up', name: '모두 맡기기', lead: '손댈 시간이 없을 때', spec: ['요청하면 모비멘토가 반영'], diff: '바꿀 내용만 보내 주시면 정해 둔 범위 안에서 반영해요. 범위와 처리 주기는 협의해 정해요.' }], unit: '', facts: ['운영', '유지관리'], fit: '담당자가 자주 바뀌거나 바쁜 곳', prep: '홈페이지 주소와 자주 바뀌는 내용', tip: '만든 뒤가 걱정이라면', also: ['web-renew', 'card'], demo: 1 },

  { id: 'essay', g: 'book', name: '글 중심 문집', img: ['book-anthology', 'book-poetry', 'book-spread'], say: '눈이 편한 미색 종이에, 손에 쏙 드는 크기', t: T(D.books, 'essay'), unit: '부', facts: ['A5', '쪽수 몰라도 OK'], fit: '학급·동아리 문집, 시·산문집', prep: '원고 파일. 인쇄용 PDF가 없어도 편집을 맡길 수 있어요', tip: '글이 대부분이면 이쪽', also: ['photo', 'program'] },
  { id: 'photo', g: 'book', name: '사진 중심 책', img: ['book-record', 'book-spread'], say: '활동 사진이 또렷하게 남는 컬러 책', t: T(D.books, 'photo'), unit: '부', facts: ['B5', '컬러 내지'], fit: '활동 기록집, 작품집', prep: '사진 원본과 짧은 설명 글', tip: '사진이 절반을 넘으면 이쪽', also: ['memorial', 'poster'] },
  { id: 'memorial', g: 'book', name: '기념집·졸업앨범', img: ['book-anniversary', 'scene-books'], say: '두꺼운 표지에 면지까지, 오래 두는 책', t: T(D.books, 'memorial'), unit: '부', facts: ['B5', '금박 가능'], fit: '창립·퇴임 기념, 졸업앨범', prep: '사진, 인사말, 연혁 같은 글', tip: '선물하거나 소장할 책이면 이쪽', also: ['set-school', 'diary'] },
  { id: 'workbook', g: 'book', name: '필기하는 교재', img: ['book-workbook'], say: '뒤로 넘겨 펼쳐 놓고 쓰는 링 교재', t: T(D.books, 'workbook'), unit: '부', facts: ['A4', '링 제본'], fit: '수업 교재, 워크북, 활동지', prep: '교재 원고 파일', tip: '손으로 쓰는 책이면 이쪽', also: ['survey', 'pad'] },
  { id: 'report', g: 'book', name: '보고서·자료집', img: ['report'], say: '책등이 있어 꽂아 보관하기 좋은 보고서', t: T(D.books, 'report'), unit: '부', facts: ['A4', '책등 있음'], fit: '사업 결과보고, 제출용 자료', prep: '보고서 파일. 표지 디자인만 맡겨도 돼요', tip: '제출하고 보관할 자료면 이쪽', also: ['bind', 'leaflet'] },
  { id: 'booklet', g: 'book', name: '소책자·프로그램북', img: ['event-program'], say: '순서와 안내를 담는 얇고 가벼운 책', t: T(D.books, 'booklet'), unit: '부', facts: ['A5', '가운데 철'], fit: '공연 프로그램, 행사 안내집', prep: '순서와 안내 글, 로고', tip: '쪽수가 적으면 이쪽', also: ['banner', 'poster'] },

  { id: 'set-school', g: 'event', set: 1, name: '입학·졸업·축제 한 벌', img: ['grad', 'event-banner', 'event-program'], say: '무대, 입구, 손에 드는 순서지까지 한 번에', t: T(D.events, 'school'), unit: '벌', q: 1, facts: ['3가지 한 벌', '디자인 통일'], fit: '학교·기관 행사', prep: '행사 이름, 날짜, 장소, 로고', tip: '행사를 통째로 준비할 때', also: ['memorial', 'poster'] },
  { id: 'set-seminar', g: 'event', set: 1, name: '세미나·음악회 한 벌', img: ['event-banner', 'event-poster-concert', 'event-program'], say: '미리 알리고, 당일 안내까지 이어지게', t: T(D.events, 'seminar'), unit: '벌', q: 1, facts: ['3가지 한 벌', '디자인 통일'], fit: '외부 참석자가 오는 행사', prep: '행사 이름, 날짜, 출연자·순서', tip: '사람을 모아야 하는 행사', also: ['booklet', 'flyer'] },
  { id: 'set-official', g: 'event', set: 1, name: '기념식 한 벌', img: ['scene-event', 'event-banner', 'event-program'], say: '내빈이 오는 자리에 필요한 안내를 갖춰서', t: T(D.events, 'official'), unit: '벌', q: 1, facts: ['무대+입구', '디자인 통일'], fit: '기념식, 공식 대외 행사', prep: '행사 이름, 식순, 주최·주관 표기', tip: '공식 자리라면', also: ['memorial', 'card'] },
  { id: 'placard', g: 'event', name: '가로 현수막', img: ['event-placard', 'grad'], say: '무대 뒤나 건물 외벽에, 멀리서도 보이게', t: one('무대 뒤에 거는 기본 크기', ['3000 × 600 mm'], '거는 자리에 맞춰 크기를 바꿀 수 있어요. 자리 크기만 알려 주셔도 됩니다.'), unit: '장', q: 1, facts: ['크기 자유'], fit: '무대, 외벽, 교문', prep: '문구와 거는 자리 크기', tip: '멀리서 보여야 할 때', also: ['banner', 'program'] },
  { id: 'banner', g: 'event', name: '세로 배너', img: ['event-banner'], say: '입구에 세워 길을 알려 주는 배너', t: one('입구에 세우는 기본 크기', ['600 × 1800 mm'], '세울 자리에 맞춰 크기를 바꿀 수 있어요.'), unit: '장', q: 1, facts: ['입구 안내용'], fit: '행사장 입구, 접수처, 매장 앞', prep: '문구와 로고', tip: '가까이서 읽게 할 때', also: ['placard', 'program'] },
  { id: 'poster', g: 'event', name: '포스터', img: ['event-poster-film', 'event-poster-concert'], say: '게시판에서 먼저 눈에 띄는 한 장', t: one('게시판에 붙이는 기본 크기', ['A3'], '크게 붙일 자리가 있으면 크기를 바꿀 수 있어요.'), unit: '장', q: 5, facts: ['A3'], fit: '공연·모집·행사 알림', prep: '제목, 날짜, 장소, 사진', tip: '행사 전에 알릴 때', also: ['flyer', 'banner'] },
  { id: 'program', g: 'event', name: '식순지', img: ['event-program'], say: '자리에 앉아 펼쳐 보는 행사 순서', t: one('손에 들고 보는 기본 크기', ['A5'], '내용이 많으면 접지 리플렛이나 소책자로 바꿀 수 있어요.'), unit: '장', q: 50, facts: ['A5'], fit: '졸업식, 기념식, 음악회', prep: '행사 순서, 출연자 이름', tip: '참석자 수만큼 준비', also: ['banner', 'booklet'] },

  { id: 'flyer', g: 'promo', name: '전단지', img: ['print-flyer', 'print-set'], say: '앞면은 눈길, 뒷면은 일정과 약도', t: T(D.print.flyer, 'handout'), unit: '매', facts: ['A5·A4', '양면 컬러'], fit: '모집, 개업, 행사 알림', prep: '알릴 내용과 로고', tip: '많이 나눠 줄 때', also: ['poster', 'leaflet'] },
  { id: 'leaflet', g: 'promo', name: '접지 리플렛', img: ['print-leaflet', 'print-set'], say: '접어서 건네면, 펼치며 읽는 소개 자료', t: T(D.print['folded-leaflet'], 'intro'), unit: '매', facts: ['A4 3단', '양면 컬러'], fit: '기관·사업 소개, 시설 안내', prep: '소개 글, 사진, 약도', tip: '설명할 내용이 많을 때', also: ['card', 'web-company'] },
  { id: 'survey', g: 'promo', name: '설문지', img: ['print-survey'], say: '적기 편하고 뒷면이 덜 비치는 종이로', t: T(D.print.survey, 'collect'), unit: '부', facts: ['A4', '철하기 선택'], fit: '만족도 조사, 현장 설문', prep: '질문 문항 파일', tip: '손으로 쓰고 걷을 때', also: ['program', 'pad'] },

  { id: 'card', g: 'office', name: '명함', img: ['card'], say: '건넬 때 손끝에 남는 빳빳한 종이', t: T(D.print['business-card'], 'work'), unit: '매', q: 100, min: 100, facts: ['100매부터', '금박 가능'], fit: '회사, 매장, 개인', prep: '이름, 직함, 연락처, 로고', tip: '사람을 만나는 일이라면', also: ['leaflet', 'web-company'] },
  { id: 'diary', g: 'office', name: '6공 다이어리·노트', img: ['diary'], say: '표지 42종에 우리 로고를 새겨서', t: T(D.print['six-ring'], 'gift'), unit: '부', q: 2, min: 2, facts: ['2부부터', '표지 42종'], fit: '기념품, 사내 배포, 선물', prep: '로고 파일', tip: '선물로 나눠 줄 때', also: ['card', 'memorial'] },
  { id: 'pad', g: 'office', name: '뜯어 쓰는 서식', img: ['pad'], say: '한 장씩 깔끔하게 뜯기는 신청서·기록지', t: T(D.print.forms, 'office'), unit: '권', facts: ['50·100매 묶음'], fit: '신청서, 접수증, 기록지', prep: '쓰던 양식 파일이나 사진', tip: '같은 양식을 계속 쓸 때', also: ['survey', 'card'] },
  { id: 'bind', g: 'office', name: '제본만 맡기기', img: ['bind'], say: '이미 뽑은 종이를 한 권으로', t: T(D.print['binding-only'], 'bind'), unit: '부', facts: ['인쇄물 그대로', '링·미싱'], fit: '교육 자료, 악보, 논문', prep: '출력한 종이', tip: '인쇄는 끝났을 때', also: ['report', 'workbook'] },

];

const $ = (s, r = document) => r.querySelector(s), by = (id) => P.find((p) => p.id === id);
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TABS = [['all', '전체'], ['web', '홈페이지'], ['book', '문집·책'], ['event', '행사'], ['promo', '홍보·모집'], ['office', '회사·매장']];
const HEAD = { book: ['문집·책', '글이 많은지, 사진이 많은지, 손으로 쓸 책인지부터 고르세요.'], event: ['행사', '한 벌로 담으면 디자인을 맞춰 드려요. 하나씩 골라도 됩니다.'], promo: ['홍보·모집', '많이 나눌지, 자세히 설명할지에 따라 달라져요.'], office: ['회사·매장', '매일 쓰는 것과 건네는 것.'], web: ['홈페이지', '가까운 것을 고르고 면담을 신청하세요. 화면과 범위를 정한 뒤 견적을 드려요.'] };
const WORDS = { essay: '시집 글 작문 학급문집 동아리', photo: '앨범 활동 사진집 작품집', memorial: '졸업 창립 퇴임 앨범 양장', workbook: '문제집 워크북 학원 스프링', report: '결과보고서 논문 제출', booklet: '팸플릿 프로그램 공연', 'set-school': '졸업식 입학식 운동회 축제 체육대회 세트', 'set-seminar': '강연 공연 연주회 세트', 'set-official': '창립 개소식 세트', placard: '플래카드 플랜카드 졸업식 입학식 운동회', banner: '엑스배너 입간판 졸업식 입학식 개업', poster: '상영회 공연 공고', program: '순서지 졸업식 음악회', flyer: '찌라시 개업 전단 학원', leaflet: '리플릿 팜플렛 팸플릿 브로슈어 안내', survey: '설문조사 만족도', card: '직원 비즈니스', diary: '수첩 기념품 선물 플래너 굿즈', pad: '떡제본 신청서 접수증 영수 양식', bind: '제본 링 스프링', 'web-school': '사이트 웹 학교', 'web-company': '사이트 웹 가게 쇼핑', 'web-renew': '사이트 웹 개편 리뉴얼 모바일 홈페이지수정', 'web-care': '사이트 웹 유지보수 유지관리 운영 업데이트 홈페이지수정' };
const FRONT = ['졸업·새 학기 준비', '지금 준비하면 좋은 것부터 앞에 놓았어요.', ['set-school', 'memorial', 'workbook', 'diary']]; // 철마다 바꾸는 줄: 홈페이지 바로 다음
const DAY = '일월화수목금토';
const REPLY = '다음 영업일까지'; // 인쇄물 견적을 드리는 때. 바꾸면 매장 안의 안내가 함께 바뀝니다
const isWeb = (p) => p.g === 'web'; // 홈페이지는 면담으로 범위를 정한 뒤에 견적을 드립니다
const MAIL = 'movi261216@gmail.com', KEEP = 'mv:cart', FROM = 'mv:look';
/* 분류마다 이어지는 둘러보기 화면. 스위치를 누르면 보던 분야 그대로 옮겨 갑니다. */
const LOOK = { all: './', book: 'books', event: 'events', promo: 'print#promo', office: 'print#cards', web: 'web' };
const fromHash = () => { const h = location.hash.slice(1); return TABS.some(([k]) => k === h) ? h : 'all'; };
let tab = fromHash(), find = '', cmp = [], cart = [], form = { date: '', who: '', tel: '', budget: '', meet: '', site: '' }, toastT = 0;
const first = tab;

/* 담은 것은 이 탭을 닫을 때까지만 이 기기에 둡니다(서버 전송 없음). 연락처와 이름은 남기지 않습니다. */
const askFor = (name) => { const id = 'ask-' + name; if (!by(id)) P.push({ id, g: 'ask', name, img: ['print-set'], t: [{ k: 'rec', name: '', spec: ['만들 수 있는지 확인 요청'] }], unit: '개', also: [] }); return id; };
const keep = () => { try { sessionStorage.setItem(KEEP, JSON.stringify(cart)); } catch (_) {} };
try {
  const old = JSON.parse(sessionStorage.getItem(KEEP) || '[]');
  if (Array.isArray(old)) old.forEach((c) => {
    if (!c || typeof c.id !== 'string') return;
    if (c.id.startsWith('ask-')) askFor(c.id.slice(4, 44));
    if (by(c.id)?.t.some((t) => t.k === c.k)) cart.push({ id: c.id, k: c.k, q: +c.q > 0 ? Math.min(+c.q, 999999) : '' });
  });
} catch (_) {}

const img = (n, alt = '') => `<img src="${SRC(n)}" alt="${esc(alt)}" loading="lazy">`;
const pic = (p) => `<button type="button" class="s-pic${p.set ? ' s-trio' + (/grad|scene/.test(p.img[0]) ? ' s-wide' : '') : ''}" data-see="${p.id}" aria-label="${esc(p.name)} 자세히 보기">${(p.set ? p.img : p.img.slice(0, 1)).map((n) => img(n)).join('')}</button>`;
const card = (p) => `<li class="s-g">${pic(p)}<h3><button type="button" data-see="${p.id}">${esc(p.name)}</button></h3><p class="s-say">${esc(p.say)}</p>
  <ul class="s-facts">${p.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
  <div class="s-act">${isWeb(p) ? `<button type="button" class="s-btn s-p" data-meet="${p.id}" aria-label="${esc(p.name)} 면담 신청">면담 신청</button>` : `<button type="button" class="s-btn s-p" data-add="${p.id}" aria-label="${esc(p.name)} 담기">담기</button>`}<button type="button" class="s-btn s-c" data-cmp="${p.id}" aria-pressed="${cmp.includes(p.id)}" aria-label="${esc(p.name)} 비교">비교</button></div></li>`;
const shelf = (h, t, say, list, look) => `<section class="s-shelf"><header><${h}>${esc(t)}</${h}>${say ? `<p>${esc(say)}</p>` : ''}${look ? `<a class="s-look" href="${look}" aria-label="${esc(t)} 둘러보기">둘러보기 →</a>` : ''}</header><ul class="s-goods">${list.map(card).join('')}</ul></section>`;
const flat = (s) => s.toLowerCase().replace(/[\s·]/g, '');

function draw() {
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button type="button" data-tab="${k}" aria-pressed="${!find && tab === k}">${n}</button>`).join('');
  let h;
  if (find) {
    const ws = find.trim().split(/\s+/).map(flat).filter(Boolean);
    const hit = P.filter((p) => p.g !== 'ask').filter((p) => { const t = flat([p.name, p.say, p.fit, p.facts.join(), WORDS[p.id], HEAD[p.g][0]].join()); return ws.every((w) => t.includes(w)); });
    h = hit.length ? shelf('h1', `‘${find.trim()}’에 필요한 것 ${hit.length}가지`, '', hit) : `<div class="s-none"><h1>‘${esc(find.trim())}’은 매대에 없어요</h1><p>비슷한 것을 만들 수 있는지 확인해 드릴게요.</p><p style="margin-top:14px"><button type="button" class="s-btn s-p" data-ask>이 말로 물어보기</button></p></div>`;
  } else if (tab === 'all') h = TABS.slice(1).map(([k], i) => shelf(i ? 'h2' : 'h1', ...HEAD[k], P.filter((p) => p.g === k), LOOK[k]) + (i ? '' : shelf('h2', FRONT[0], FRONT[1], FRONT[2].map(by)))).join(''); // 맨 앞은 홈페이지, 그다음이 철마다 바꾸는 줄
  else h = shelf('h1', ...HEAD[tab], P.filter((p) => p.g === tab), LOOK[tab]);
  $('#shop').innerHTML = h;
  const look = $('[data-look]'); if (look) look.href = LOOK[tab];
}
function marks() { document.querySelectorAll('[data-cmp]').forEach((b) => b.setAttribute('aria-pressed', cmp.includes(b.dataset.cmp))); $('#count').textContent = cart.length; keep(); bar(); }
function bar() {
  const b = $('#cmpbar'); b.hidden = !cmp.length || !$('#toast').hidden;
  document.body.classList.toggle('s-busy', !b.hidden || !$('#toast').hidden);
  b.innerHTML = cmp.map((id) => img(by(id).img[0], by(id).name)).join('') + `<button type="button" class="s-btn" data-open="compare" ${cmp.length < 2 ? 'disabled' : ''}>${cmp.length < 2 ? '하나 더 고르세요' : cmp.length + '개 비교하기'}</button><button type="button" class="s-x" data-cmpx aria-label="비교 비우기">✕</button>`;
}
const show = (id) => { const d = $('#' + id); if (!d.open) d.showModal(); d.scrollTop = 0; };
const shut = () => root.querySelectorAll('dialog[open]').forEach((d) => d.close());
const qtyBox = (v, p, key) => p.unit ? `<div class="s-qty" data-q="${key}"><button type="button" data-step="-1" aria-label="줄이기">−</button><input inputmode="numeric" value="${v || ''}" placeholder="아직 몰라요" aria-label="${esc(p.name)} 수량"><button type="button" data-step="1" aria-label="늘리기">+</button><span>${p.unit}</span></div>` : '';

/* 상품 */
let cur = null;
function see(id) {
  const p = by(id); cur = { p, k: 'rec', q: p.q || '' };
  $('#detail').innerHTML = `<button type="button" class="s-close" data-x aria-label="닫기">✕</button><div class="s-det"><div class="s-gal"><img class="s-big" src="${SRC(p.img[0])}" alt="${esc(p.name)} 견본">${p.img.length > 1 ? `<div class="s-th">${p.img.map((n, i) => `<button type="button" data-pic="${n}" aria-pressed="${!i}" aria-label="견본 ${i + 1}">${img(n)}</button>`).join('')}</div>` : ''}</div>
  <div class="s-info"><h2>${esc(p.name)}</h2><p class="s-say">${esc(p.say)}</p>
  <h3>${isWeb(p) ? '어느 쪽에 가까우세요?' : p.t.length > 1 ? '구성 고르기' : '크기'}</h3><div class="s-tiers">${p.t.map((t) => `<label><input type="radio" name="tier" value="${t.k}" ${t.k === 'rec' ? 'checked' : ''}><b>${t.name}<small>${esc(t.lead)}</small></b><span>${t.spec.map(esc).join(' · ')}</span></label>`).join('')}</div>
  <p class="s-diff" id="diff" aria-live="polite"></p>${p.demo ? '<a class="s-try" href="demo-travel">관리 화면 직접 써 보기 → <small>가상 여행사 견본</small></a>' : ''}${p.unit ? `<h3>수량</h3>${qtyBox(cur.q, p, 'cur')}` : ''}
  <p class="s-vow">${isWeb(p) ? '고른 것은 면담을 시작하는 밑그림이에요. 화면과 범위를 함께 정한 뒤 견적을 드려요.' : `구성과 수량이 정해지면 ${REPLY} 견적을 드려요.`}</p>
  <div class="s-buy">${isWeb(p) ? '<button type="button" class="s-btn s-p" data-now>면담 신청</button><button type="button" class="s-btn" data-put>주문함에 담기</button>' : '<button type="button" class="s-btn s-p" data-put>주문함에 담기</button><button type="button" class="s-btn" data-now>바로 견적 요청</button>'}</div>
  <dl class="s-more"><div><dt>어울리는 곳</dt><dd>${esc(p.fit)}</dd></div><div><dt>준비할 것</dt><dd>${esc(p.prep)}</dd></div>${p.id === 'bind' ? '' : `<div><dt>그다음엔</dt><dd>${p.id === 'web-care' ? '면담 → 맡길 범위 정하기 → 견적 → 시작. 무엇을 누가 고칠지 먼저 정해요.' : p.g === 'web' ? '면담 → 범위 정하기 → 견적 → 시안 확인 → 제작. 시안을 보고 정한 뒤에 만들어요.' : '견적 확인 → 시안 확인 → 제작. 시안을 보고 정한 뒤에 만들어요.'}</dd></div>`}</dl></div></div>`;
  diff(); show('detail');
}
const diff = () => { $('#diff').textContent = cur.p.t.find((t) => t.k === cur.k).diff; };

/* 담기 */
function put(id, k = 'rec', q, quiet) {
  const p = by(id), same = cart.find((c) => c.id === id && c.k === k);
  if (same) { if (q) same.q = q; } else cart.push({ id, k, q: q ?? p.q ?? '' });
  marks(); if (!quiet) toast(p, !!same);
}
function toast(p, was) {
  const rest = p.also.map(by).filter((x) => !cart.some((c) => c.id === x.id)), t = $('#toast');
  t.innerHTML = `<header><b>${was ? '이미 담겨 있어요' : esc(p.name) + ' 담았어요'}</b><button type="button" class="s-x" data-toastx aria-label="닫기">✕</button></header>${rest.length ? `<h4>같이 준비하면 좋아요</h4>${rest.map((x) => `<div class="s-mini">${img(x.img[0])}<span>${esc(x.name)}</span><button type="button" class="s-btn" data-add="${x.id}" aria-label="${esc(x.name)} 담기">담기</button></div>`).join('')}` : ''}<button type="button" class="s-btn s-p s-go" data-open="cart">주문함 보기 (${cart.length})</button>`;
  t.hidden = false; bar(); clearTimeout(toastT); toastT = setTimeout(hideToast, 9000);
}
function hideToast() { const t = $('#toast'); if (t.matches(':hover,:focus-within')) { toastT = setTimeout(hideToast, 3000); return; } t.hidden = true; bar(); }

/* 비교 */
function compare() {
  const L = cmp.map(by), rec = (p) => p.t.find((t) => t.k === 'rec');
  const rows = [['이럴 때', (p) => p.tip, 'tip'], ['어울리는 곳', (p) => p.fit], ['추천 구성', (p) => rec(p).spec.join('\n')], ['더 좋게', (p) => p.t.find((t) => t.k === 'up')?.lead || '크기를 자유롭게'], ...(L.some((p) => p.unit) ? [['수량', (p) => p.min ? p.min + p.unit + '부터' : p.unit ? '원하는 만큼 적어 주세요' : '면담으로 정해요']] : []), ['견적', (p) => (isWeb(p) ? '면담으로 범위를 정한 뒤' : `수량이 정해지면 ${REPLY}`)], ['준비할 것', (p) => p.prep]];
  $('#compare').innerHTML = `<button type="button" class="s-close" data-x aria-label="닫기">✕</button><div class="s-cmp"><h2>나란히 비교</h2><div class="s-roll" tabindex="0" role="region" aria-label="비교표"><table style="--n:${L.length}"><thead><tr><th><span class="s-hid">항목</span></th>${L.map((p) => `<th scope="col">${img(p.img[0])}<b>${esc(p.name)}</b></th>`).join('')}</tr></thead><tbody>${rows.map(([n, f, c]) => `<tr class="${c ? 's-' + c : ''}"><th scope="row">${n}</th>${L.map((p) => `<td>${esc(f(p)).replace(/\n/g, '<br>')}</td>`).join('')}</tr>`).join('')}<tr><th scope="row"><span class="s-hid">고르기</span></th>${L.map((p) => `<td><button type="button" class="s-btn s-p" data-pick="${p.id}">이걸로 고르기</button></td>`).join('')}</tr></tbody></table></div></div>`;
  show('compare');
}

/* 주문함 */
const line = (c) => { const p = by(c.id), t = p.t.find((x) => x.k === c.k); return { p, t, spec: (p.t.length > 1 ? t.name + ' · ' : '') + t.spec.join(' · ') }; };
const item = (x, i) => { const { p, spec } = line(x); return `<li>${img(p.img[0])}<div><b>${esc(p.name)}</b><p>${esc(spec)}</p></div><div class="s-row">${qtyBox(x.q, p, i) || '<span></span>'}<button type="button" class="s-del" data-del="${i}" aria-label="${esc(p.name)} 빼기">빼기</button></div></li>`; };
/* 담은 것을 두 갈래로: 바로 견적을 받는 것 / 면담이 먼저인 것 */
const split = () => { const a = cart.map((c, i) => [c, i]); return { quote: a.filter(([c]) => !isWeb(by(c.id))), meet: a.filter(([c]) => isWeb(by(c.id))) }; };
const field = (k, label, note, more) => `<label class="s-f">${label} <small>${note}</small><input data-f="${k}" value="${esc(form[k])}" ${more}></label>`;
function bag() {
  const { quote, meet } = split(), old = cart.some((c) => c.id === 'web-renew' || c.id === 'web-care');
  const group = (title, say, list) => list.length ? `<section class="s-kind"><h3>${title}</h3><p>${say}</p><ul>${list.map(([c, i]) => item(c, i)).join('')}</ul></section>` : '';
  const label = !meet.length ? (cart.length > 1 ? cart.length + '가지 한 번에 ' : '') + '견적 요청 메일 쓰기' : quote.length ? '견적·면담 한 번에 요청하기' : '면담 신청 메일 쓰기';
  $('#cart').innerHTML = `<button type="button" class="s-close" data-x aria-label="닫기">✕</button><div class="s-bag"><h2>주문함${cart.length ? ' ' + cart.length + '가지' : ''}</h2>` + (cart.length ? `${group('바로 견적', `수량을 적어 주시면 ${REPLY} 견적을 드려요.`, quote)}${group('면담 먼저', '면담으로 화면과 범위를 정한 뒤 견적을 드려요.', meet)}
  ${meet.length ? field('meet', '면담하기 좋은 날과 시간', '선택', 'placeholder="예: 다음 주 화·목 오후" autocomplete="off"') : ''}
  ${old ? field('site', '지금 쓰는 홈페이지 주소', '선택', 'inputmode="url" autocomplete="url"') : ''}
  ${field('date', '언제까지 필요하세요?', '모르면 비워 두세요', 'type="date"')}
  ${field('budget', '생각하신 예산', '선택', 'placeholder="적어 주시면 그 안에서 맞춰 볼게요" autocomplete="off"')}
  ${field('tel', meet.length ? '날짜를 맞출 전화번호' : '전화로 답을 받고 싶으면', '선택', 'type="tel" placeholder="휴대폰 번호" autocomplete="tel"')}
  ${field('who', '이름이나 기관', '선택', 'autocomplete="off"')}
  <div class="s-send"><button type="button" class="s-btn s-p" data-send>${label}</button><div class="s-ways"><button type="button" class="s-btn" data-copy>내용 복사</button><button type="button" class="s-btn" data-file>파일 저장</button><button type="button" class="s-btn" data-paper>결재용 인쇄</button></div><output></output><p>메일 앱에서 ‘보내기’를 누르면 접수돼요. 바로 결제되지 않으니 견적을 보고 정하세요.</p></div>` : `<div class="s-empty"><p>아직 담은 것이 없어요.</p><p style="margin-top:14px"><button type="button" class="s-btn" data-x>매대로 가기</button></p></div>`) + '</div>';
  show('cart');
}
const dayText = () => { const d = form.date && new Date(form.date + 'T00:00'); return d ? `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${DAY[d.getDay()]})` : ''; };
const count = (c, p) => (p.unit ? (c.q ? c.q + p.unit : '수량 미정') : '');
/* 윗사람에게 보여 줄 한 장: 담은 것, 받을 날짜, 예산, 준비할 것, 진행 순서. 견적서는 아닙니다. */
function paper() {
  const { quote, meet } = split(), now = new Date(), row = (k, v) => (v.trim() ? `<div><dt>${k}</dt><dd>${esc(v.trim())}</dd></div>` : '');
  $('#paper').innerHTML = `<header><h1>제작 검토서</h1><table class="s-sign"><tbody><tr><th>담당</th><th>검토</th><th>승인</th></tr><tr><td></td><td></td><td></td></tr></tbody></table></header>
  <dl>${row('작성일', `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`)}${row('이름·기관', form.who)}${row('받을 날짜', dayText() || '상의해서 정함')}${row('예산', form.budget)}${meet.length ? row('면담 희망', form.meet) : ''}</dl>
  <table><thead><tr><th>품목</th><th>구성</th><th>수량</th><th>견적</th></tr></thead><tbody>${[...quote, ...meet].map(([c]) => { const { p, spec } = line(c); return `<tr><td><b>${esc(p.name)}</b>${p.fit ? `<br>${esc(p.fit)}` : ''}</td><td>${esc(spec)}</td><td>${count(c, p) || '-'}</td><td>${isWeb(p) ? '면담 뒤' : REPLY}</td></tr>`; }).join('')}</tbody></table>
  <h2>우리가 준비할 것</h2><ul>${[...quote, ...meet].map(([c]) => by(c.id)).filter((p) => p.prep).map((p) => `<li><b>${esc(p.name)}</b>: ${esc(p.prep)}</li>`).join('') || '<li>모비멘토와 상의해서 정함</li>'}</ul>
  <h2>진행 순서</h2><p>${quote.length ? '인쇄물: 견적 확인 → 시안 확인 → 제작' : ''}${quote.length && meet.length ? '<br>' : ''}${meet.length ? '홈페이지: 면담 → 범위 정하기 → 견적 → 시안 확인 → 제작 또는 관리 시작' : ''}</p>
  <p class="s-not">이 문서는 내부 검토용이며 견적서가 아닙니다. 금액은 모비멘토가 보내 드리는 견적서로 확인해 주세요.</p>`;
  document.body.classList.add('s-paper'); addEventListener('afterprint', () => document.body.classList.remove('s-paper'), { once: true });
  print();
}
/* brief: 메일 주소줄은 길이 제한이 있어, 길면 정해진 구성의 세부 사양을 빼고 구성 이름만 적습니다(사양은 매장 구성표와 같음). */
const letter = (brief) => {
  const { quote, meet } = split(), both = quote.length && meet.length, f = (k, v) => (v.trim() ? `\n${k}: ${v.trim()}` : '');
  const rows = (L) => L.map(([c], n) => { const { p, t, spec } = line(c), many = p.unit ? ' / ' + (c.q ? c.q + p.unit : brief ? '수량 미정' : '수량은 상의해서 정함') : ''; return brief ? `${n + 1}. ${p.name}${many}${p.t.length > 1 ? ' / ' + t.name : ''}` : `${n + 1}. ${p.name}${many}\n   ${spec}`; }).join('\n');
  return `[모비멘토 ${both ? '견적·면담 요청' : meet.length ? '면담 신청' : '견적 요청'}]\n\n` + (both ? `■ 바로 견적\n${rows(quote)}\n\n■ 면담 먼저\n${rows(meet)}` : rows(quote.length ? quote : meet))
    + '\n' + (meet.length ? f('면담하기 좋은 때', form.meet) + f('지금 쓰는 홈페이지', form.site) : '') + f('받을 날짜', dayText() || '상의해서 정함') + f('예산', form.budget) + f('전화', form.tel) + f('이름·기관', form.who);
};
const tell = (t) => { $('#cart output').value = t; };
function mail() {
  const { quote, meet } = split(), sub = (!meet.length ? '[견적 요청] ' : quote.length ? '[견적·면담 요청] ' : '[면담 신청] ') + by(cart[0].id).name + (cart.length > 1 ? ` 외 ${cart.length - 1}가지` : ''), tail = '\n…(길어서 일부만 담았습니다. ‘내용 복사’로 전체를 붙여 넣어 주세요.)';
  let body = letter(), cut = false;
  const mk = () => 'mailto:' + MAIL + '?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body + (cut ? tail : ''));
  if (mk().length > 1800) body = letter(true);
  while (mk().length > 1800 && body.length > 40) { body = body.slice(0, Math.floor(body.length * .9)); cut = true; }
  tell(cut ? '담은 것이 많아 메일에는 일부만 들어갔어요. ‘내용 복사’로 전체를 붙여 넣어 주세요.' : '메일 앱을 엽니다. 열리지 않으면 내용을 복사해 ' + MAIL + ' 로 보내 주세요.');
  location.href = mk();
}
async function copy() {
  try { await navigator.clipboard.writeText(letter()); tell('복사했어요. ' + MAIL + ' 로 보내 주시면 접수됩니다.'); }
  catch (_) { tell('자동 복사가 되지 않았어요. ‘파일로 저장’을 써 주세요.'); }
}
function file() {
  const u = URL.createObjectURL(new Blob(['\ufeff' + letter()], { type: 'text/plain' }));
  Object.assign(document.createElement('a'), { href: u, download: '모비멘토_견적요청.txt' }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  tell('파일로 저장했어요. 메일에 붙여 보내 주세요.');
}

/* 분류를 바꾸면 주소도 바뀌어, 그 매대를 그대로 전해 줄 수 있습니다. */
function go(k, push = true) {
  tab = k; find = $('#find').value = ''; draw();
  if (push) history.replaceState(null, '', location.pathname + location.search + (k === 'all' ? '' : '#' + k));
  const y = root.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle($('.s-top')).top) || 0);
  if (scrollY > y) scrollTo({ top: y, behavior: 'instant' });
}
root.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) { if (e.target.matches('dialog')) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); } return; }
  const d = b.dataset;
  if (d.tab) { go(d.tab); const t = $(`[data-tab=${tab}]`); t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' }); }
  else if (d.see) see(d.see);
  else if (d.add) put(d.add);
  else if (d.meet) { put(d.meet, 'rec', '', true); bag(); }
  else if (d.cmp) { cmp = cmp.includes(d.cmp) ? cmp.filter((x) => x !== d.cmp) : [...cmp, d.cmp].slice(-3); $('#toast').hidden = true; marks(); }
  else if ('cmpx' in d) { cmp = []; marks(); }
  else if (d.open) { shut(); $('#toast').hidden = true; bar(); d.open === 'cart' ? bag() : compare(); }
  else if (d.pick) { shut(); see(d.pick); }
  else if ('x' in d) b.closest('dialog').close();
  else if ('toastx' in d) { $('#toast').hidden = true; bar(); }
  else if (d.pic) { $('.s-gal .s-big').src = SRC(d.pic); document.querySelectorAll('[data-pic]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
  else if ('put' in d) { shut(); put(cur.p.id, cur.k, cur.q); }
  else if ('now' in d) { shut(); put(cur.p.id, cur.k, cur.q, true); bag(); }
  else if (d.step) { const box = b.parentElement, i = $('input', box), p = box.dataset.q === 'cur' ? cur.p : by(cart[+box.dataset.q].id), unit = p.min === 100 ? 100 : p.q >= 50 || (!p.q && p.unit !== '벌') ? 10 : 1, n = Math.max(0, (+i.value || 0) + unit * +d.step); i.value = n && p.min && n < p.min ? (+d.step > 0 ? p.min : '') : n || ''; i.dispatchEvent(new Event('input', { bubbles: true })); }
  else if (d.del) { cart.splice(+d.del, 1); marks(); bag(); }
  else if ('send' in d) mail();
  else if ('copy' in d) copy();
  else if ('file' in d) file();
  else if ('paper' in d) paper();
  else if ('ask' in d) { put(askFor(find.trim().slice(0, 40)), 'rec', '', true); find = $('#find').value = ''; draw(); bag(); }
});
root.addEventListener('input', (e) => {
  const t = e.target, q = t.closest('.s-qty');
  if (t.id === 'find') { find = t.value.trim() ? t.value : ''; draw(); }
  else if (q) { t.value = t.value.replace(/\D/g, '').slice(0, 6); const v = +t.value || ''; if (q.dataset.q === 'cur') cur.q = v; else cart[+q.dataset.q].q = v; keep(); }
  else if (t.name === 'tier') { cur.k = t.value; diff(); }
  else if (t.dataset.f) form[t.dataset.f] = t.value;
});
addEventListener('hashchange', () => { if (fromHash() !== tab) go(fromHash(), false); });

/* 둘러보기에서 넘어왔고 분류를 바꾸지 않았다면, 보던 화면의 보던 자리로 그대로 돌아갑니다. */
$('[data-look]')?.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || tab !== first) return;
  let from = ''; try { from = sessionStorage.getItem(FROM) || ''; } catch (_) {}
  if (from && document.referrer && new URL(document.referrer).pathname === from && new URL(document.referrer).origin === location.origin) { e.preventDefault(); history.back(); }
});
draw(); marks();
})();
