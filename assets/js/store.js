/* 매장: 매대 → 비교 → 상품 → 주문함 → 한 번에 견적 요청.
   - 상품 이름과 소개는 아래 P, 철마다 바꾸는 줄은 FRONT 만 고치면 바뀝니다.
   - 구성(절약형·추천·업그레이드)은 recommend.js 의 값을 그대로 읽습니다. 금액은 쓰지 않습니다. */
(() => {
'use strict';
const root = document.querySelector('.st'), D = window.MovimentoRecommend?.data;
if (!root || !D) return;
const NAME = window.MovimentoRecommend.NAMES, SRC = (n) => 'assets/img/store/' + n + '.webp';
const T = (model, id) => { const u = model.uses.find((x) => x.id === id); if (!u) throw new Error(id); return ['save', 'rec', 'up'].map((k) => ({ k, name: NAME[k], lead: u.tiers[k].lead, spec: u.tiers[k].spec, diff: u.tiers[k].diff.replace('표지는 아래에서 직접 골라 주세요.', '표지는 42종 가운데 함께 골라요.'), v: u.tiers[k].values })); };
const one = (lead, spec, diff) => [{ k: 'rec', name: '기본', lead, spec, diff }];
const P = [
  { id: 'web-school', g: 'web', name: '학교·기관 홈페이지', img: ['web-school', 'web-learning', 'web-admin'], say: '공지와 자료를 담당자가 직접 올리게', t: T(D.web, 'school'), unit: '', facts: ['직접 수정', '휴대폰 화면'], fit: '학교, 교육기관, 센터', prep: '기관 소개 글, 로고, 옮길 자료 목록', tip: '공지와 자료가 많다면', also: ['web-care', 'leaflet'], demo: 1 },
  { id: 'web-company', g: 'web', name: '회사·매장 홈페이지', img: ['web-corp', 'web-bakery', 'web-admin'], say: '무엇을 하는 곳인지 보여 주고 문의를 받게', t: T(D.web, 'company'), unit: '', facts: ['문의 받기', '휴대폰 화면'], fit: '회사, 매장, 단체', prep: '회사 소개 글, 로고, 사진', tip: '문의를 늘리고 싶다면', also: ['card', 'web-care'], demo: 1 },
  { id: 'web-renew', g: 'web', name: '쓰던 홈페이지 새로 고치기', img: ['web-center', 'web-learning'], say: '휴대폰에서 보기 어렵고 메뉴가 복잡해졌다면', t: [
    { k: 'save', name: NAME.save, lead: '보이는 화면부터 먼저', spec: ['휴대폰 화면 정리', '메뉴 다시 구성'], diff: '글은 꼭 필요한 것만 새로 넣고 화면과 메뉴를 정리해요. 비용은 줄어드는 쪽이에요.' },
    { k: 'rec', name: NAME.rec, lead: '쓰던 글도 함께 옮길 때', spec: ['휴대폰 화면 정리', '메뉴 다시 구성', '필요한 게시물 이전'], diff: '남길 게시물과 자료를 골라 새 화면으로 옮겨요. 옮길 양은 함께 보고 정해요.' },
    { k: 'up', name: NAME.up, lead: '앞으로는 직접 고치고 싶을 때', spec: ['추천 구성 전체', '관리자 화면', '함께 관리(오픈 후 운영)'], diff: '공지와 사진은 담당자가 바로 고치고, 어려운 것은 모비멘토와 나눠 맡아요.' }], unit: '', facts: ['개편', '자료 이전'], fit: '이미 홈페이지가 있는 학교, 기관, 회사', prep: '지금 홈페이지 주소와 남길 자료 목록', tip: '이미 쓰는 사이트가 있다면', also: ['web-care', 'leaflet'], demo: 1 },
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

  { id: 'set-school', g: 'event', set: 1, name: '입학·졸업·축제 한 벌', img: ['grad', 'event-banner', 'event-program'], say: '무대, 입구, 손에 드는 순서지까지 한 번에', t: T(D.events, 'school'), unit: '벌', q: 1, facts: ['3가지 한 벌', '디자인 통일'], fit: '학교·기관 행사', prep: '행사 이름, 날짜, 장소, 로고', tip: '행사를 통째로 준비할 때', also: ['memorial', 'award'] },
  { id: 'set-seminar', g: 'event', set: 1, name: '세미나·음악회 한 벌', img: ['event-banner', 'event-poster-concert', 'event-program'], say: '미리 알리고, 당일 안내까지 이어지게', t: T(D.events, 'seminar'), unit: '벌', q: 1, facts: ['3가지 한 벌', '디자인 통일'], fit: '외부 참석자가 오는 행사', prep: '행사 이름, 날짜, 출연자·순서', tip: '사람을 모아야 하는 행사', also: ['booklet', 'flyer'] },
  { id: 'set-official', g: 'event', set: 1, name: '기념식 한 벌', img: ['scene-event', 'event-banner', 'event-program'], say: '내빈이 오는 자리에 필요한 안내를 갖춰서', t: T(D.events, 'official'), unit: '벌', q: 1, facts: ['무대+입구', '디자인 통일'], fit: '기념식, 공식 대외 행사', prep: '행사 이름, 식순, 주최·주관 표기', tip: '공식 자리라면', also: ['memorial', 'card'] },
  { id: 'placard', g: 'event', name: '가로 현수막', img: ['event-placard', 'grad'], say: '무대 뒤나 건물 외벽에, 멀리서도 보이게', t: one('무대 뒤에 거는 기본 크기', ['3000 × 600 mm'], '거는 자리에 맞춰 크기를 바꿀 수 있어요. 자리 크기만 알려 주셔도 됩니다.'), unit: '장', q: 1, facts: ['크기 자유'], fit: '무대, 외벽, 교문', prep: '문구와 거는 자리 크기', tip: '멀리서 보여야 할 때', also: ['banner', 'program'] },
  { id: 'banner', g: 'event', name: '세로 배너', img: ['event-banner'], say: '입구에 세워 길을 알려 주는 배너', t: one('입구에 세우는 기본 크기', ['600 × 1800 mm'], '세울 자리에 맞춰 크기를 바꿀 수 있어요.'), unit: '장', q: 1, facts: ['입구 안내용'], fit: '행사장 입구, 접수처, 매장 앞', prep: '문구와 로고', tip: '가까이서 읽게 할 때', also: ['placard', 'program'] },
  { id: 'poster', g: 'event', name: '포스터', img: ['event-poster-film', 'event-poster-concert'], say: '게시판에서 먼저 눈에 띄는 한 장', t: one('게시판에 붙이는 기본 크기', ['A3'], '크게 붙일 자리가 있으면 크기를 바꿀 수 있어요.'), unit: '장', q: 5, facts: ['A3'], fit: '공연·모집·행사 알림', prep: '제목, 날짜, 장소, 사진', tip: '행사 전에 알릴 때', also: ['flyer', 'banner'] },
  { id: 'program', g: 'event', name: '식순지', img: ['event-program'], say: '자리에 앉아 펼쳐 보는 행사 순서', t: one('손에 들고 보는 기본 크기', ['A5'], '내용이 많으면 접지 리플렛이나 소책자로 바꿀 수 있어요.'), unit: '장', q: 50, facts: ['A5'], fit: '졸업식, 기념식, 음악회', prep: '행사 순서, 출연자 이름', tip: '참석자 수만큼 준비', also: ['banner', 'booklet'] },
  { id: 'invite', g: 'event', name: '초대장', img: ['invite'], say: '펼치는 순간부터 모시는 마음이 전해지게', t: one('펼쳐 읽는 기본 구성', ['접은 크기 A5', '반 접지', '랑데뷰 240g'], '도톰하고 결이 느껴지는 종이예요. 간단한 안내라면 접지 않은 한 장도 좋아요.'), unit: '장', q: 50, facts: ['A5·A6', '금박 가능'], fit: '출판기념회, 전시, 개소식, 기념식', prep: '모시는 글, 날짜, 장소', tip: '한 분씩 모실 때', also: ['program', 'placard'] },
  { id: 'award', g: 'event', name: '상장·감사장', img: ['award'], say: '이름까지 넣어, 받는 순간이 오래 남게', t: one('이름을 넣어 만드는 기본 구성', ['A4', '랑데뷰 240g', '금색 무늬 테두리', '이름 한 장씩 다르게'], '테두리의 금색은 인쇄 색이에요. 반짝이는 금박은 직접 고르기에서 더할 수 있어요.'), unit: '장', facts: ['A4', '이름 넣기'], fit: '학교, 동아리, 회사 시상', prep: '상 이름, 문구, 받는 분 명단', tip: '상을 주는 자리라면', also: ['placard', 'program'] },

  { id: 'flyer', g: 'promo', name: '전단지', img: ['print-flyer', 'print-set'], say: '앞면은 눈길, 뒷면은 일정과 약도', t: T(D.print.flyer, 'handout'), unit: '매', facts: ['A5·A4', '양면 컬러'], fit: '모집, 개업, 행사 알림', prep: '알릴 내용과 로고', tip: '많이 나눠 줄 때', also: ['poster', 'leaflet'] },
  { id: 'leaflet', g: 'promo', name: '접지 리플렛', img: ['print-leaflet', 'print-set'], say: '접어서 건네면, 펼치며 읽는 소개 자료', t: T(D.print['folded-leaflet'], 'intro'), unit: '매', facts: ['A4 3단', '양면 컬러'], fit: '기관·사업 소개, 시설 안내', prep: '소개 글, 사진, 약도', tip: '설명할 내용이 많을 때', also: ['card', 'web-company'] },
  { id: 'coupon', g: 'promo', name: '쿠폰·적립 카드', img: ['coupon'], say: '다음에 또 올 이유를 손에 쥐여 주는 한 장', t: one('지갑에 들어가는 기본 크기', ['90 × 50 mm', '스노우 250g', '양면'], '떼어 내고 확인하는 쿠폰이면 절취선을 넣을 수 있어요.'), unit: '매', facts: ['지갑에 쏙', '절취선 가능'], fit: '매장, 행사 부스, 개업 안내', prep: '혜택 내용, 쓰는 기간, 로고', tip: '다시 오게 할 때', also: ['flyer', 'menu'] },
  { id: 'sticker', g: 'promo', name: '스티커', img: ['sticker'], say: '봉투와 상자에 붙이면 그대로 우리 포장', t: one('포장에 붙이는 기본 모양', ['원형', '보통(6cm쯤)', '종이·상자에 붙임', '무광'], '실내에서 쓰는 스티커예요. 물이 닿는 곳이면 잘 젖지 않는 재질로 만들어 드려요.'), unit: '장', min: 1, facts: ['1장부터', '모양 자유'], fit: '포장, 매장, 행사 기념품', prep: '로고나 그림 파일', tip: '포장을 마무리할 때', also: ['coupon', 'envelope'] },
  { id: 'survey', g: 'promo', name: '설문지', img: ['print-survey'], say: '적기 편하고 뒷면이 덜 비치는 종이로', t: T(D.print.survey, 'collect'), unit: '부', facts: ['A4', '철하기 선택'], fit: '만족도 조사, 현장 설문', prep: '질문 문항 파일', tip: '손으로 쓰고 걷을 때', also: ['program', 'pad'] },

  { id: 'card', g: 'office', name: '명함', img: ['card'], say: '건넬 때 손끝에 남는 빳빳한 종이', t: T(D.print['business-card'], 'work'), unit: '매', q: 100, min: 100, facts: ['100매부터', '금박 가능'], fit: '회사, 매장, 개인', prep: '이름, 직함, 연락처, 로고', tip: '사람을 만나는 일이라면', also: ['envelope', 'web-company'] },
  { id: 'envelope', g: 'office', name: '봉투', img: ['envelope'], say: '받는 순간, 누가 보냈는지 바로 알게', t: one('편지와 청구서를 넣는 기본 구성', ['소봉투(편지·청구서)', '검정 한 색', '앞면 인쇄'], 'A4 서류를 접지 않고 넣으려면 대봉투를 고르세요. 500매부터는 한 장 값이 크게 줄고, 봉투 전체에 색을 넣을 수 있어요.'), unit: '매', min: 10, facts: ['10매부터', '소봉투·대봉투'], fit: '회사, 학교, 기관 발송', prep: '로고, 주소, 연락처', tip: '우편으로 보낼 것이 있다면', also: ['card', 'pad'] },
  { id: 'menu', g: 'office', name: '메뉴판', img: ['menu'], say: '앉자마자 무엇을 고를지 보이게', t: one('테이블에 놓는 기본 구성', ['A4', '한 장', '스노우 300g', '양면', '무광 코팅'], '손이 자주 닿으니 빳빳한 종이에 코팅을 권해요. 메뉴가 많으면 접어서 펼치는 모양도 돼요.'), unit: '장', facts: ['A4·A3', '코팅 가능'], fit: '카페, 식당, 간식 판매', prep: '메뉴 이름과 가격, 사진', tip: '손님이 골라야 할 때', also: ['coupon', 'sticker'] },
  { id: 'calendar', g: 'office', name: '달력', img: ['calendar'], say: '한 해 내내 벽과 책상에 남는 인사', t: one('벽에 거는 기본 구성', ['벽걸이', 'A4', '1월', '보낸 사진으로', '와이어링 제본'], '열두 달을 넘겨 보도록 위쪽을 와이어로 묶어요. 기념일이나 일정을 미리 넣을 수도 있어요.'), unit: '부', facts: ['벽걸이·탁상', '사진 넣기'], fit: '거래처 선물, 학교·기관 배포', prep: '달마다 넣을 사진과 기념일', tip: '일 년 동안 기억되고 싶다면', also: ['diary', 'envelope'] },
  { id: 'diary', g: 'office', name: '6공 다이어리·노트', img: ['diary'], say: '표지 42종에 우리 로고를 새겨서', t: T(D.print['six-ring'], 'gift'), unit: '부', q: 2, min: 2, facts: ['2부부터', '표지 42종'], fit: '기념품, 사내 배포, 선물', prep: '로고 파일', tip: '선물로 나눠 줄 때', also: ['card', 'memorial'] },
  { id: 'pad', g: 'office', name: '뜯어 쓰는 서식', img: ['pad'], say: '한 장씩 깔끔하게 뜯기는 신청서·기록지', t: T(D.print.forms, 'office'), unit: '권', facts: ['50·100매 묶음'], fit: '신청서, 접수증, 기록지', prep: '쓰던 양식 파일이나 사진', tip: '같은 양식을 계속 쓸 때', also: ['survey', 'card'] },
  { id: 'bind', g: 'office', name: '제본만 맡기기', img: ['bind'], say: '이미 뽑은 종이를 한 권으로', t: T(D.print['binding-only'], 'bind'), unit: '부', facts: ['인쇄물 그대로', '링·미싱'], fit: '교육 자료, 악보, 논문', prep: '출력한 종이', tip: '인쇄는 끝났을 때', also: ['report', 'workbook'] },

];

/* 상품을 쓰는 상황. [상황, 자리의 품격, 바탕 구성, 다른 점(있으면)]. 글만 고치면 화면이 바뀝니다. */
const LV = ['가볍게', '단정하게', '격식 있게'];
const three = (a, b, c) => [[a, LV[0], 'save'], [b, LV[1], 'rec'], [c, LV[2], 'up']];
const SCENES = {
  'web-school': [['소개와 공지부터 작게 열 때', '간단하게', 'save'], ['담당자가 직접 소식을 올릴 때', '넉넉하게', 'rec'], ['쓰던 사이트의 자료까지 옮길 때', '빠짐없이', 'up']],
  'web-company': [['막 문을 열어 소개부터 할 때', '간단하게', 'save'], ['소식을 올리며 문의를 받을 때', '넉넉하게', 'rec'], ['자료가 많고 관리는 맡기고 싶을 때', '빠짐없이', 'up']],
  'web-renew': [['보이는 화면이 급할 때', '간단하게', 'save'], ['쓰던 글도 함께 옮길 때', '넉넉하게', 'rec'], ['앞으로는 직접 고치고 싶을 때', '빠짐없이', 'up']],
  'web-care': [['담당자가 그때그때 고칠 때', '직접', 'save'], ['쉬운 것만 직접 고칠 때', '함께', 'rec'], ['손댈 시간이 없을 때', '모두 맡기기', 'up']],
  essay: three('수업에서 나눠 읽을 때', '학년말, 한 해를 묶어 간직할 때', '출판기념회에서 건네거나 선물할 때'),
  photo: three('활동 사진을 모두에게 나눌 때', '전시를 마치고 작품집으로 남길 때', '내빈과 후원자께 드릴 때'),
  memorial: three('반 전체가 한 권씩 나눠 가질 때', '졸업을 기념해 오래 간직할 때', '창립·퇴임 자리에서 증정할 때'),
  workbook: three('한 학기 수업에서 쓸 때', '한 해 내내 펼쳐 놓고 쓸 때', '연수 교재로 오래 두고 볼 때'),
  report: three('부서 안에서 돌려 볼 때', '기관에 제출하고 보관할 때', '심사나 대외 발표에 낼 때'),
  booklet: three('행사 당일 나눠 줄 때', '공연 순서와 출연자를 소개할 때', '초청 손님을 모시는 행사일 때'),
  'set-school': three('교실이나 작은 강당에서 열 때', '학부모까지 모시는 졸업식·입학식', '미리 알리고 크게 여는 축제'),
  'set-seminar': three('우리끼리 모이는 작은 발표회', '외부 참석자를 부르는 강연·음악회', '초청 연사가 오는 대외 행사'),
  'set-official': three('작은 규모의 기념식', '내빈을 모시는 기념식', '기관을 대표하는 중요한 자리'),
  placard: [['강당 무대 뒤에 걸 때', '행사장', 'rec'], ['교문이나 건물 외벽에 걸 때', '멀리서', 'rec', { place: '교문·외벽', size: '자리에 맞춰' }], ['교실이나 복도에 걸 때', '가까이서', 'rec', { place: '교실·복도', size: '자리에 맞춰' }]],
  banner: [['행사장 입구에 세울 때', '안내', 'rec'], ['접수처 옆에 세울 때', '접수', 'rec', { place: '접수처 옆' }], ['매장 앞에 세워 둘 때', '홍보', 'rec', { place: '매장 앞' }]],
  poster: [['게시판에 붙일 때', '가까이서', 'rec'], ['로비에서 멀리 보이게 할 때', '멀리서', 'rec', { place: '로비·복도', size: 'A3보다 크게' }]],
  program: [['자리마다 한 장씩 놓을 때', '한 장', 'rec'], ['인사말과 출연자까지 담을 때', '펼침', 'rec', { size: 'A4 반 접지' }]],
  invite: [['전시나 출판기념회에 모실 때', '단정하게', 'rec'], ['시간과 장소만 알릴 때', '가볍게', 'rec', { size: 'A6', fold: '한 장' }], ['내빈께 정중히 드릴 때', '격식 있게', 'rec', { foil: '금박' }]],
  award: [['반 친구나 회원에게 줄 때', '단정하게', 'rec'], ['행사 자리에서 바로 이름을 적을 때', '빈칸으로', 'rec', { name: '비워 두고 직접 쓰기' }], ['공식 시상식에서 드릴 때', '격식 있게', 'rec', { foil: '금박' }]],
  coupon: [['첫 방문 손님께 드릴 때', '한 장', 'rec'], ['떼어 내고 확인해야 할 때', '절취선', 'rec', { size: '150 × 70 mm', cut: '한 줄' }], ['도장을 모으게 할 때', '적립', 'rec', { paper: '랑데뷰 210g' }]],
  sticker: [['봉투나 상자를 봉할 때', '포장', 'rec'], ['병이나 컵에 붙일 때', '물기 대비', 'rec', { use: '물에 닿는 곳' }], ['기념으로 나눠 줄 때', '모양대로', 'rec', { shape: '그림 테두리대로' }]],
  envelope: [['편지와 청구서를 보낼 때', '소봉투', 'rec'], ['서류를 접지 않고 넣을 때', '대봉투', 'rec', { kind: '대봉투(A4 서류)' }], ['초대장이나 안내문을 넣을 때', '컬러', 'rec', { color: '컬러' }]],
  menu: [['테이블마다 놓을 때', '한 장', 'rec'], ['책처럼 펼쳐 보게 할 때', '펼침', 'rec', { size: 'A3', fold: '반 접지' }], ['포장 손님께 나눠 줄 때', '가볍게', 'rec', { fold: '3단 접지', paper: '스노우 150g', coat: '없음' }]],
  calendar: [['새해 인사로 드릴 때', '벽걸이', 'rec'], ['책상마다 하나씩 놓을 때', '탁상', 'rec', { kind: '탁상', size: 'A5' }], ['학교 일정을 담아 나눌 때', '새 학기', 'rec', { start: '3월' }]],
  flyer: three('동네에 많이 나눠 줄 때', '모집 일정과 약도까지 알릴 때', '설명회에서 한 장씩 건넬 때'),
  leaflet: three('행사장에서 나눠 줄 때', '기관과 사업을 소개할 때', '방문객과 후원자께 건넬 때'),
  survey: three('많은 분께 간단히 물을 때', '행사 뒤 의견을 모을 때', '공식 조사로 보관할 때'),
  card: three('행사에서 많이 건넬 때', '매일 업무에서 쓸 때', '대표·임원이 첫인사를 나눌 때'),
  diary: three('직원들과 함께 쓸 때', '기념품으로 나눠 줄 때', '귀빈과 임직원께 선물할 때'),
  pad: three('사무실 안에서 쓸 때', '손님이 적는 신청서로 쓸 때', '밖에 내는 공식 서식일 때'),
  bind: three('잠깐 쓰는 연습장', '자주 넘겨 보는 교육 자료', '제출하거나 오래 보관할 때'),
};
/* 직접 고르기: 상품마다 정할 것과 선택지(견적 화면에 있는 것 안에서). type: one 하나, many 여러 개, count 개수, text 글 */
const NOT = '아직 몰라요', WISH = { web: '예약 신청도 받고 싶어요', book: '표지는 천 느낌으로', event: '학교 색인 초록으로', promo: '약도를 크게', office: '로고는 작게' };
const A = (key, label, opts, type = 'one') => ({ key, label, opts, type });
const MEMO = A('memo', '더 바라는 점', [], 'text'), COAT = ['없음', '무광', '유광', '엠보'], SIDES = ['단면', '양면'], COLOR = ['흑백', '컬러'];
const bare = (v) => (!v || /없음/.test(v) ? '없음' : v.replace(' 코팅', ''));
const SHEETS = { 'woodfree-white': '모조지 백색', 'snow-white': '스노우 화이트', 'newplus-white': '뉴플러스 백색', montblanc: '몽블랑' };
const sheetOf = (t) => ({ size: t.v.size, fold: t.v.fold, paper: SHEETS[t.v.paper] + ' ' + t.v.weight + 'g', color: t.v.color, sides: t.v.sides, coat: bare(t.v.coating) });
const PROMO = ['모조지 백색 100g', '스노우 화이트 100g', '스노우 화이트 120g', '스노우 화이트 150g', '스노우 화이트 200g'], WRITE = ['뉴플러스 백색 80g', '뉴플러스 백색 100g', '뉴플러스 백색 120g', '몽블랑 130g'];
const CARE = A('care', '연 뒤의 관리', ['직접 수정', '함께 관리', '모비멘토에 맡기기']);
const D_BOOK = [[A('size', '크기', ['A5', 'B5', 'A4', 'A6', 'B6', '신국판', '46판', '정사각형']), A('binding', '제본', ['무선제본', '날개무선', '중철', '원링', '트윈링', '스프링', '와이어링', '미싱', '양장(500부부터)']),
  A('cover', '표지', ['스노우 200g', '스노우 250g', '스노우 300g', '아트지 200g', '아트지 250g', '아트지 300g', '랑데뷰 240g', '아르떼 230g']), A('coat', '표지 코팅', COAT),
  A('inner', '내지', ['미색모조 80g', '미색모조 100g', '백색모조 80g', '백색모조 100g', '백색모조 120g', '백색모조 150g', '스노우 100g', '스노우 120g', '스노우 150g', '아트지 100g', '아트지 120g', '아트지 150g']), A('color', '내지 인쇄', COLOR),
  A('end', '면지', ['없음', '앞뒤 1장씩', '앞뒤 2장씩']), A('foil', '표지 박', ['없음', '금박', '은박', '홀로그램박']), A('edit', '원고 편집', ['인쇄용 파일이 있어요', '표지만 맡기기', '표지와 내지 맡기기']), MEMO],
  (t) => ({ size: t.v.size, binding: t.v.binding, cover: t.v.coverPaper, coat: t.v.coating, inner: t.v.innerPaper, color: /컬러/.test(t.v.color) ? '컬러' : '흑백', end: t.v.endpapers || '없음', foil: t.v.foil || '없음' })];
const D_SET = [[['pl', '가로 현수막'], ['ba', '세로 배너'], ['po', '포스터 A3'], ['pr', '식순지 A5']].map(([k, n]) => A(k, n, [], 'count')).concat(MEMO),
  (t) => { const n = (w) => +(t.v.items.find((x) => x.kind.includes(w))?.quantity || 0); return { pl: n('현수막'), ba: n('배너'), po: n('포스터'), pr: n('식순지') }; }];
const D_WEB = [[A('page', '넣을 것', ['기관·사업 소개', '공지·게시판', '자료실', '문의·신청', '관리자 화면', '기존 자료 이전'], 'many'), CARE, MEMO],
  (t) => ({ page: t.v.features, care: /함께 관리/.test(t.v.note) ? '함께 관리' : /맡기는/.test(t.v.note) ? '모비멘토에 맡기기' : /직접 수정/.test(t.v.note) ? '직접 수정' : NOT })];
const DIY = { essay: D_BOOK, photo: D_BOOK, memorial: D_BOOK, workbook: D_BOOK, report: D_BOOK, booklet: D_BOOK, 'set-school': D_SET, 'set-seminar': D_SET, 'set-official': D_SET, 'web-school': D_WEB, 'web-company': D_WEB,
  'web-renew': [[A('page', '넣을 것', ['휴대폰 화면 정리', '메뉴 다시 구성', '필요한 게시물 이전', '관리자 화면'], 'many'), CARE, MEMO], (t) => ({ page: ['휴대폰 화면 정리', '메뉴 다시 구성', '필요한 게시물 이전', '관리자 화면'].slice(0, { save: 2, rec: 3, up: 4 }[t.k]), care: t.k === 'up' ? '함께 관리' : NOT })],
  'web-care': [[A('care', '관리 방법', CARE.opts), A('page', '맡길 일', ['공지·일정', '사진·문구', '가격·상품 정보', '메뉴·화면 고치기'], 'many'), MEMO], (t) => ({ care: CARE.opts[{ save: 0, rec: 1, up: 2 }[t.k]], page: [] })],
  placard: [[A('place', '거는 곳', ['무대 뒤', '교문·외벽', '교실·복도']), A('size', '크기', ['3000 × 600 mm', '자리에 맞춰']), MEMO], () => ({ place: '무대 뒤', size: '3000 × 600 mm' })],
  banner: [[A('place', '세우는 곳', ['행사장 입구', '접수처 옆', '매장 앞']), A('size', '크기', ['600 × 1800 mm', '자리에 맞춰']), MEMO], () => ({ place: '행사장 입구', size: '600 × 1800 mm' })],
  poster: [[A('place', '붙이는 곳', ['게시판', '로비·복도']), A('size', '크기', ['A3', 'A3보다 크게']), MEMO], () => ({ place: '게시판', size: 'A3' })],
  program: [[A('size', '크기', ['A5', 'A4 반 접지']), A('sides', '인쇄면', SIDES), A('color', '인쇄', COLOR), MEMO], () => ({ size: 'A5' })],
  invite: [[A('size', '접은 크기', ['A5', 'A6', 'B6']), A('fold', '모양', ['반 접지', '한 장']), A('paper', '종이', ['랑데뷰 210g', '랑데뷰 240g', '스노우 250g', '스노우 300g']), A('foil', '박', ['없음', '금박']), MEMO], () => ({ size: 'A5', fold: '반 접지', paper: '랑데뷰 240g', foil: '없음' })],
  award: [[A('size', '크기', ['A4', 'B5']), A('paper', '종이', ['랑데뷰 210g', '랑데뷰 240g', '스노우 250g']), A('line', '테두리', ['금색 무늬', '단정한 선', '없음']), A('name', '이름', ['한 장씩 다르게', '비워 두고 직접 쓰기']), A('foil', '박', ['없음', '금박']), MEMO], () => ({ size: 'A4', paper: '랑데뷰 240g', line: '금색 무늬', name: '한 장씩 다르게', foil: '없음' })],
  coupon: [[A('size', '크기', ['90 × 50 mm', '150 × 70 mm']), A('paper', '종이', ['스노우 200g', '스노우 250g', '랑데뷰 210g']), A('sides', '인쇄면', SIDES), A('cut', '절취선', ['없음', '한 줄']), MEMO], () => ({ size: '90 × 50 mm', paper: '스노우 250g', sides: '양면', cut: '없음' })],
  sticker: [[A('shape', '모양', ['원형', '사각형', '그림 테두리대로']), A('size', '크기', ['작게(4cm쯤)', '보통(6cm쯤)', '크게(9cm쯤)']), A('use', '붙일 곳', ['종이·상자', '유리·플라스틱', '물에 닿는 곳']), A('face', '표면', ['무광', '유광']), MEMO], () => ({ shape: '원형', size: '보통(6cm쯤)', use: '종이·상자', face: '무광' })],
  envelope: [[A('kind', '종류', ['소봉투(편지·청구서)', '대봉투(A4 서류)']), A('color', '인쇄', ['검정 한 색', '컬러', '군청 한 색']), A('area', '색 넣을 곳', ['앞면에 로고와 글자', '봉투 전체']), MEMO], () => ({ kind: '소봉투(편지·청구서)', color: '검정 한 색', area: '앞면에 로고와 글자' })],
  menu: [[A('size', '펼친 크기', ['A4', 'A3', 'A5']), A('fold', '모양', ['한 장', '반 접지', '3단 접지']), A('paper', '종이', ['스노우 150g', '스노우 250g', '스노우 300g', '랑데뷰 240g']), A('sides', '인쇄면', SIDES), A('coat', '코팅', COAT), MEMO], () => ({ size: 'A4', fold: '한 장', paper: '스노우 300g', sides: '양면', coat: '무광' })],
  calendar: [[A('kind', '종류', ['벽걸이', '탁상']), A('size', '크기', ['A4', 'A3', 'B5', 'A5']), A('start', '시작하는 달', ['1월', '3월']), A('art', '그림', ['보낸 사진으로', '디자인도 맡기기']), MEMO], () => ({ kind: '벽걸이', size: 'A4', start: '1월', art: '보낸 사진으로' })],
  flyer: [[A('size', '크기', ['A5', 'A4', 'B5', 'A3']), A('paper', '종이', PROMO), A('sides', '인쇄면', SIDES), A('color', '인쇄', COLOR), A('coat', '코팅', COAT), MEMO], sheetOf],
  leaflet: [[A('size', '펼친 크기', ['A4', 'B5', 'A3']), A('fold', '접는 법', ['반 접지', '3단 접지', '병풍 접지', '대문 접지']), A('paper', '종이', PROMO), A('sides', '인쇄면', SIDES), A('color', '인쇄', COLOR), A('coat', '코팅', COAT), MEMO], sheetOf],
  survey: [[A('size', '크기', ['A4', 'B5']), A('paper', '종이', WRITE), A('sides', '인쇄면', SIDES), A('color', '인쇄', COLOR), A('fix', '묶는 법', ['낱장', '왼쪽 위 한 곳 철하기', '가운데 철하기']), MEMO], sheetOf],
  pad: [[A('size', '크기', ['A4', 'B5', 'A5', 'B6']), A('paper', '종이', WRITE), A('sides', '인쇄면', SIDES), A('color', '인쇄', COLOR), A('fix', '한 권', ['50매', '100매']), MEMO], sheetOf],
  card: [[A('size', '크기', ['90 × 50mm', '86 × 52mm', '91 × 55mm', '85 × 55mm']), A('paper', '종이', ['랑데뷰 화이트 210g', '랑데뷰 화이트 240g', '랑데뷰 내추럴 240g', '아르떼 화이트 230g', '아르떼 내추럴 230g', '앙상블 E클래스 고백색 230g']), A('sides', '인쇄면', SIDES), A('coat', '코팅', [...COAT, '흠집방지 무광']), A('foil', '박', ['없음', '금박', '은박', '홀로그램박', '적박']), A('corner', '모서리', ['각지게', '둥글게']), MEMO],
    (t) => ({ size: t.v.size.replace('mm × ', ' × '), paper: t.v.paper, sides: t.v.sides.slice(0, 2), coat: bare(t.v.coating), foil: t.v.foil === '금박' ? '금박' : '없음', corner: /둥글/.test(t.v.corner) ? '둥글게' : '각지게' })],
  diary: [[A('kind', '종류', ['다이어리', '노트', '플래너']), A('inner', '내지', ['준비된 내지', '우리 회사 PDF']), A('color', '내지 인쇄', COLOR), A('foil', '로고', ['없음', '은박', '금박']), MEMO], (t) => ({ kind: t.v.diaryType, inner: /PDF/.test(t.v.inner) ? '우리 회사 PDF' : '준비된 내지', color: t.v.innerColor, foil: t.v.logo })],
  bind: [[A('binding', '제본', ['원링', '트윈링', '미싱']), A('cover', '표지', ['스노우지 250g', '스노우지 300g', '아트지 200g', '아트지 250g', '아트지 300g', '랑데뷰 240g']), A('coat', '표지 코팅', ['없음', '무광', '유광']), MEMO], (t) => ({ binding: t.v.binding.split(' ')[0], cover: t.v.coverPaper, coat: bare(t.v.coating) })],
};
/* 함께 고를 수 없는 것과 알아 둘 것 */
const HIDE = { end: (v) => v.binding === '중철', foil: (v, id) => D_BOOK === DIY[id] && (v.coat !== '무광' || /^(스프링|와이어링)/.test(v.binding)), face: (v, id) => id === 'sticker' && v.use === '물에 닿는 곳', area: (v, id) => id === 'envelope' && v.color !== '컬러' };
const NOTE = (v, q, p) => (p.min && q && q < p.min ? `${p.name}${neun(p.name)} ${p.min}${p.unit}부터 만들 수 있어요.` : /^양장/.test(v.binding) && (!q || q < 500) ? '양장은 500부부터 만들 수 있어요.' : v.binding === '미싱' ? '미싱은 24~200쪽, 4의 배수로 만들어요.' : v.area === '봉투 전체' && (!q || q < 500) ? '봉투 전체에 색을 넣으려면 500매부터 만들 수 있어요.' : p.id === 'envelope' && v.color === '군청 한 색' && (!q || q < 200) ? '군청 한 색은 200매부터 만들 수 있어요.' : '');
const noteOf = (c) => { const p = by(c.id); return p.unit && full(p.id) ? NOTE(values(p, c.k, c.s, c.o), +c.q, p) : ''; }; // 주문함에서 수량을 바꿀 때도 같은 안내
const full = (id) => id in DIY;
/* 바탕 구성 + 상황에서 다른 점 + 손님이 바꾼 것. raw면 지금은 숨는 칸의 값도 그대로 둡니다(다시 나타날 때 기본값이 골라져 있게). */
function values(p, k, s, o = {}, raw) {
  const v = { ...DIY[p.id][1](p.t.find((t) => t.k === k)), ...(SCENES[p.id][s]?.[3] || {}), ...o };
  if (!raw) for (const x in HIDE) if (x in v && HIDE[x](v, p.id)) v[x] = '없음';
  return v;
}
const words = (p, v) => DIY[p.id][0].flatMap((a) => { const x = v[a.key]; if (a.type === 'many') return x?.length ? [a.label + ': ' + x.join(', ')] : []; if (a.type === 'count') return x ? [a.label + ' ' + x + '장'] : []; if (a.type === 'text') return x ? [a.label + ': ' + x] : []; if (HIDE[a.key]?.(v, p.id)) return []; return x === NOT || !x ? [a.label + ' 상의'] : x === '없음' && a.key !== 'coat' ? [] : [a.label + ' ' + x]; });
const specOf = (p, k, s, o) => (full(p.id) && (SCENES[p.id][s]?.[3] || Object.keys(o || {}).length) ? words(p, values(p, k, s, o)) : p.t.find((t) => t.k === k).spec);
/* 저장이나 링크에서 온 값은 우리 선택지 안에 있는 것만 받습니다. */
function clean(p, o) {
  const r = {}; if (!full(p.id) || !o || typeof o !== 'object') return r;
  for (const a of DIY[p.id][0]) { const x = o[a.key]; if (x === undefined) continue;
    if (a.type === 'one' && (x === NOT || a.opts.includes(x))) r[a.key] = x;
    if (a.type === 'many' && Array.isArray(x)) r[a.key] = a.opts.filter((y) => x.includes(y));
    if (a.type === 'count' && +x >= 0) r[a.key] = Math.min(Math.floor(+x), 99999);
    if (a.type === 'text' && typeof x === 'string' && x.trim()) r[a.key] = x.trim().slice(0, 80); }
  return r;
}

const $ = (s, r = document) => r.querySelector(s), by = (id) => P.find((p) => p.id === id);
const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TABS = [['all', '전체'], ['web', '홈페이지'], ['book', '문집·책'], ['event', '행사'], ['promo', '홍보·모집'], ['office', '회사·매장']];
const HEAD = { book: ['문집·책', '글이 많은지, 사진이 많은지, 손으로 쓸 책인지부터 고르세요.'], event: ['행사', '한 벌로 담으면 디자인을 맞춰 드려요. 하나씩 골라도 됩니다.'], promo: ['홍보·모집', '많이 나눌지, 자세히 설명할지에 따라 달라져요.'], office: ['회사·매장', '매일 쓰는 것과 건네는 것.'], web: ['홈페이지', '가까운 것을 고르고 면담을 신청하세요. 화면과 범위를 정한 뒤 견적을 드려요.'] };
const WORDS = { invite: '초청장 청첩장 모시는글 카드 개소식 돌잔치', award: '표창장 수료증 임명장 위촉장 증서 졸업식 시상식', coupon: '적립카드 도장 도장쿠폰 할인권 교환권 티켓 입장권 관람권 식권 카페 식당 개업', sticker: '라벨 라벨지 스티카 로고 포장 카페 빵집', envelope: '우편 우편물 대봉투 소봉투 서류봉투 편지봉투 각대봉투', menu: '메뉴 가격표 차림표 카페 식당 음식점 개업', calendar: '캘린더 탁상달력 벽걸이 새해 신년 선물 기념품', essay: '시집 글 작문 학급문집 동아리 교지 자서전 회고록 산문집 에세이', photo: '앨범 활동 사진집 작품집 유치원 어린이집', memorial: '졸업 창립 퇴임 앨범 양장 동창회 퇴직 유치원 어린이집 회고록', workbook: '문제집 워크북 학원 스프링', report: '결과보고서 논문 제출', booklet: '팸플릿 프로그램 공연 팜플렛 팸플렛 사보 소식지 카탈로그 카달로그', 'set-school': '졸업식 입학식 운동회 축제 체육대회 세트', 'set-seminar': '강연 공연 연주회 세트', 'set-official': '창립 개소식 세트', placard: '플래카드 플랜카드 졸업식 입학식 운동회 플랭카드 플랭카트 프랑카드 프랭카드', banner: '엑스배너 입간판 졸업식 입학식 개업 x배너 엑스베너 베너', poster: '상영회 공연 공고', program: '순서지 졸업식 음악회', flyer: '찌라시 개업 전단 학원 가정통신문 안내장 안내문 공고문', leaflet: '리플릿 팜플렛 팸플릿 브로슈어 안내 팸플렛 브로셔 카탈로그 카달로그 안내장', survey: '설문조사 만족도 시험지 질문지', card: '직원 비즈니스 개업 창업', diary: '수첩 기념품 선물 플래너 굿즈', pad: '떡제본 신청서 접수증 영수 양식 영수증 메모지 떡메모지', bind: '제본 링 스프링 와이어', 'web-school': '사이트 웹 학교 홈피 웹사이트 유치원 어린이집 학원 도서관', 'web-company': '사이트 웹 가게 쇼핑 홈피 웹사이트 쇼핑몰 카페 식당 음식점 병원 교회 학원 개업 창업', 'web-renew': '사이트 웹 개편 리뉴얼 모바일 홈페이지수정 홈피 웹사이트', 'web-care': '사이트 웹 유지보수 유지관리 운영 업데이트 홈페이지수정 홈피 웹사이트' };
/* 상황별로 함께 준비하는 것. [상품, 왜 필요한지, 기본이면 1, 인원만큼 필요하면 1, 상황에 맞는 그림]. 기본만 미리 골라 두고 나머지는 손님이 고릅니다. */
const KITS = [
  { id: 'open', name: '가게·회사 열기', say: '처음 알리고, 문의를 받을 준비', w: '개업 창업 오픈 사업', items: [['web-company', '찾아온 사람이 언제든 확인해요', 1], ['card', '첫 만남에서 바로 건네요', 1], ['flyer', '가까운 곳에 먼저 알려요'], ['menu', '앉자마자 고를 수 있어요'], ['coupon', '다시 올 이유를 건네요'], ['leaflet', '자세한 소개를 두고 갈 수 있어요']] },
  { id: 'renew', name: '홈페이지 고치기', say: '새로 고치고, 그 뒤의 관리까지', w: '개편 리뉴얼 유지보수', items: [['web-renew', '화면과 메뉴를 다시 정리해요', 1], ['web-care', '고친 뒤에도 낡지 않게 이어 가요', 1], ['card', '바뀐 주소를 새 명함에 담아요']] },
  { id: 'grad', name: '졸업·입학식', say: '무대부터 손에 쥐는 식순지까지', w: '졸업식 입학식 학교행사', items: [['placard', '사진마다 행사 이름이 함께 남아요', 1, 0, 'grad'], ['program', '참석자가 순서를 따라오기 쉬워요', 1, 1], ['banner', '처음 오는 분이 길을 헤매지 않아요'], ['award', '이름을 넣어 한 장씩 준비해요', 0, 1], ['memorial', '사진과 글을 한 권으로 간직해요', 0, 1]] },
  { id: 'essay', name: '학급·동아리 문집', say: '글과 사진을 한 권으로', w: '문집 시집 학급문집 동아리', items: [['essay', '글이 편하게 읽히는 구성이에요', 1, 1], ['photo', '활동 사진이 많으면 따로 묶어요', 0, 1], ['invite', '출판기념회에 한 분씩 모셔요'], ['poster', '발간을 알리고 함께 축하해요']] },
  { id: 'show', name: '공연·축제', say: '사람을 모으고, 당일을 안내하고', w: '공연 축제 전시 음악회 연주회 운동회', items: [['poster', '게시판에서 먼저 알려요', 1], ['program', '순서와 출연자를 소개해요', 1, 1], ['banner', '행사장 입구를 표시해요'], ['flyer', '일정과 약도를 손에 쥐여 줘요']] },
  { id: 'seminar', name: '세미나·강연', say: '안내, 자료, 의견 받기까지', w: '세미나 강연 워크숍 연수', items: [['placard', '행사 이름과 주최를 보여 줘요', 1, 0, 'scene-event'], ['report', '발표 내용을 자료집으로 나눠요', 1, 1], ['banner', '입구와 접수처를 알려요'], ['survey', '끝나고 의견을 받아요', 0, 1]] },
  { id: 'result', name: '결과 보고', say: '제출하고, 성과를 알리고', w: '결과보고 사업보고 제출', items: [['report', '제출하고 보관해도 단정해요', 1], ['leaflet', '성과를 한 장으로 요약해요'], ['web-renew', '성과를 홈페이지에서도 보여 줘요']] },
];
const FRONT = { kit: 'grad', title: '졸업식, 한 번에 준비하세요', img: 'grad', alt: '졸업을 축하하는 현수막이 걸린 무대 견본' }; // 철마다 바꾸는 자리: 홈페이지 바로 다음
/* 손님이 준비하면(상품의 prep) 모비멘토가 맡는 일 */
const DO = { web: '화면 구성과 디자인, 휴대폰 화면, 공개 전 점검', 'web-care': '정해 둔 범위 안에서 바뀐 내용 반영', book: '시안, 인쇄, 제본. 표지 디자인과 편집도 맡길 수 있어요', event: '문구 배치와 디자인, 시안, 인쇄. 여러 가지를 담으면 디자인을 맞춰요', promo: '문구 배치와 디자인, 시안, 인쇄', office: '시안, 인쇄, 마감', bind: '표지와 제본', calendar: '달마다 사진 배치와 디자인, 시안, 인쇄, 제본', envelope: '문구 배치와 디자인, 시안, 제작', sticker: '디자인, 시안, 제작', menu: '메뉴 배치와 디자인, 시안, 인쇄, 마감' };
const DAY = '일월화수목금토';
const isWeb = (p) => p.g === 'web'; // 홈페이지는 면담으로 범위를 정한 뒤에 견적을 드립니다
const MAIL = 'movi261216@gmail.com', KEEP = 'mv:cart', LATER = 'mv:saved', FROM = 'mv:look';
/* 분류마다 이어지는 둘러보기 화면. 스위치를 누르면 보던 분야 그대로 옮겨 갑니다. */
const LOOK = { all: './', book: 'books', event: 'events', promo: 'print#promo', office: 'print#cards', web: 'web' };
/* 주소 뒤의 말: #book 은 매대, #essay 는 상품, #workbook/원링 은 하나를 골라 둔 상품, #essay.rec.30.2 는 손님이 보낸 구성 */
const wanted = () => {
  let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (_) {}
  const m = /^([a-z-]+)(?:\/(.{1,20})|\.([\w.-]{1,300}))?$/.exec(h), p = m && P.find((x) => x.id === m[1] && x.g !== 'ask'); if (!p) return null;
  if (m[3]) { const [k, q, s, o] = m[3].split('.'); if (p.t.some((t) => t.k === k)) return { p, k, q: p.unit && +q > 0 ? Math.min(+q, 999999) : '', s: SCENES[p.id][s - 1] ? s - 1 : -1, o: clean(p, unpack(p.id, o)) }; }
  if (m[2]) for (const a of DIY[p.id][0]) { const x = a.type === 'one' && a.opts.find((y) => y.startsWith(m[2])); if (x) return { p, o: String(values(p, 'rec', -1)[a.key]) === x ? {} : { [a.key]: x }, own: 1 }; }
  return { p };
};
const fromHash = () => { const h = location.hash.slice(1); return TABS.some(([k]) => k === h) ? h : wanted()?.p.g || 'all'; };
let tab = fromHash(), find = '', cmp = [], cart = [], form = { date: '', who: '', tel: '', budget: '', meet: '', site: '' }, toastT = 0;
const first = tab;

/* 담은 것은 이 탭에 두고, 상품과 구성만 다음에 이어 보도록 이 브라우저에 30일 둡니다(서버 전송 없음). 연락처, 이름, 손님이 직접 적은 글은 30일 쪽에 남기지 않습니다. */
const askFor = (name) => { const id = 'ask-' + name; if (!by(id)) P.push({ id, g: 'ask', name, img: ['print-set'], t: [{ k: 'rec', name: '', spec: ['만들 수 있는지 확인 요청'] }], unit: '개', also: [] }); return id; };
const slim = (c) => { const { memo, ...o } = c.o || {}; return { id: c.id, k: c.k, q: c.q, s: c.s, o }; }, sign = (c) => c.id + c.k + JSON.stringify(slim(c).o);
let prev = []; // 지난번에 담아 두고 아직 이어 담지 않은 것
const keep = () => {
  prev = prev.filter((x) => !cart.some((c) => sign(c) === sign(x)));
  const L = [...cart.filter((c) => by(c.id).g !== 'ask').map(slim), ...prev].slice(0, 40);
  try { sessionStorage.setItem(KEEP, JSON.stringify(cart)); } catch (_) {}
  try { if (L.length) localStorage.setItem(LATER, JSON.stringify({ t: Date.now(), L })); else localStorage.removeItem(LATER); } catch (_) {}
};
const take = (old, to) => { if (Array.isArray(old)) old.forEach((c) => {
  if (!c || typeof c.id !== 'string') return;
  if (c.id.startsWith('ask-')) askFor(c.id.slice(4, 44));
  if (by(c.id)?.t.some((t) => t.k === c.k)) to.push({ id: c.id, k: c.k, q: +c.q > 0 ? Math.min(+c.q, 999999) : '', s: SCENES[c.id]?.[c.s] ? +c.s : -1, o: clean(by(c.id), c.o) });
}); };
try { take(JSON.parse(sessionStorage.getItem(KEEP) || '[]'), cart); } catch (_) {}
try { const d = JSON.parse(localStorage.getItem(LATER) || '{}'); if (Date.now() - d.t < 30 * 864e5) take(d.L, prev); } catch (_) {}

const img = (n, alt = '') => `<img src="${SRC(n)}" alt="${esc(alt)}" loading="lazy">`;
const pic = (p) => `<button type="button" class="s-pic${p.set ? ' s-trio' + (/grad|scene/.test(p.img[0]) ? ' s-wide' : '') : ''}" data-see="${p.id}" aria-label="${esc(p.name)} 자세히 보기">${(p.set ? p.img : p.img.slice(0, 1)).map((n) => img(n)).join('')}</button>`;
const card = (p) => `<li class="s-g">${pic(p)}<button type="button" class="s-cmpb" data-cmp="${p.id}" aria-pressed="${cmp.includes(p.id)}" aria-label="${esc(p.name)} 비교">비교</button><h3><button type="button" data-see="${p.id}">${esc(p.name)}</button></h3><p class="s-say">${esc(p.say)}</p>
  <ul class="s-facts">${p.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
  <div class="s-act">${isWeb(p) ? `<button type="button" class="s-btn s-p" data-meet="${p.id}" aria-label="${esc(p.name)} 면담 신청">면담 신청</button>` : `<button type="button" class="s-btn s-p" data-add="${p.id}" aria-label="${esc(p.name)} 담기">담기</button>`}<button type="button" class="s-btn" data-see="${p.id}" aria-label="${esc(p.name)} 상황과 구성 고르기">고르기</button></div></li>`;
const shelf = (h, t, say, list, look) => `<section class="s-shelf"><header><${h}>${esc(t)}</${h}>${say ? `<p>${esc(say)}</p>` : ''}${look ? `<a class="s-look" href="${look}" aria-label="${esc(t)} 둘러보기">둘러보기 →</a>` : ''}</header><ul class="s-goods">${list.map(card).join('')}</ul></section>`;
/* 한 번에 담기: 첫 화면의 큰 진열과 상황 창이 같은 틀을 씁니다. */
const kitOf = (id) => KITS.find((k) => k.id === id);
const kitBody = (k, h, title) => `<div class="s-kit" data-kit="${k.id}"><${h}>${esc(title || k.name)}</${h}><p>${esc(k.say)}. 필요한 것만 골라 한 번에 담으세요.</p>
  ${k.items.some((x) => x[3]) ? '<label class="s-ppl">몇 명이 받나요? <input inputmode="numeric" data-ppl placeholder="모르면 비워 두세요"><span>명</span></label>' : ''}
  <ul>${k.items.map(([id, why, core, n, pic]) => { const p = by(id); return `<li><label><input type="checkbox" value="${id}" ${core ? 'checked' : ''} ${n ? 'data-n' : ''}>${img(pic || p.img[0])}<span><b>${esc(p.name)}</b><small>${esc(why)}</small></span><em>${n ? '인원만큼' : p.unit ? (p.q ? p.q + p.unit : '수량은 나중에') : '면담 먼저'}</em></label></li>`; }).join('')}</ul>
  <button type="button" class="s-btn s-p" data-kitput></button></div>`;
function kitSync(box) {
  const n = +($('[data-ppl]', box)?.value || 0), on = box.querySelectorAll(':checked').length, b = $('[data-kitput]', box);
  box.querySelectorAll('[data-n]').forEach((x) => { $('em', x.parentElement).textContent = n ? n + by(x.value).unit : '인원만큼'; });
  b.disabled = !on; b.textContent = on ? `고른 ${on}가지 한 번에 담기` : '하나 이상 골라 주세요';
}
const kitChips = (list, label) => `<nav class="s-for" aria-label="${label}"><b>${label}</b><div>${list.map((k) => `<button type="button" data-open-kit="${k.id}">${esc(k.name)}</button>`).join('')}</div></nav>`;
const feature = () => `<section class="s-shelf s-feat"><img src="${SRC(FRONT.img)}" alt="${esc(FRONT.alt)}">${kitBody(kitOf(FRONT.kit), 'h2', FRONT.title)}</section>`;
const flat = (s) => s.toLowerCase().replace(/[\s·]/g, '');
/* 찾기: '명함 100장 제작'처럼 수량과 군말이 섞여도 물건 이름으로 찾고, 다 맞는 것이 없으면 하나라도 맞는 것을 보여 줍니다. */
const FILL = /^(\d+(장|매|부|권|명|개|벌|쪽|페이지)?|제작|만들기|만들어|주문|인쇄|인쇄물|견적|가격|비용)$/;
function search(q) {
  const all = q.trim().split(/\s+/).map(flat).filter(Boolean), core = all.filter((w) => !FILL.test(w)), ws = core.length ? core : all;
  const text = (p) => flat([p.name, p.say, p.fit, p.facts.join(), WORDS[p.id], HEAD[p.g][0], isWeb(p) ? '' : '인쇄물'].join()), kitText = (k) => flat(k.name + k.w), goods = P.filter((p) => p.g !== 'ask');
  const pick = (L, f, how) => L.filter((x) => { const t = f(x); return ws[how]((w) => (how === 'every' && f === text || w.length > 1) && t.includes(w)); });
  const kits = pick(KITS, kitText, 'every'); let hit = pick(goods, text, 'every');
  if (!hit.length && kits.length) hit = goods.filter((p) => kits.some((k) => k.items.some(([id]) => id === p.id)));
  if (!hit.length && ws.length > 1) hit = pick(goods, text, 'some');
  const named = (p) => ws.some((w) => flat(p.name).includes(w)); // 이름이 맞는 것을 앞에
  return { kits, hit: [...hit.filter(named), ...hit.filter((p) => !named(p))] };
}
/* 받침에 맞는 말: 봉투는, 달력은 */
const neun = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c < 0 || c > 11171 ? '은(는)' : c % 28 ? '은' : '는'; };

function draw() {
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button type="button" data-tab="${k}" aria-pressed="${!find && tab === k}">${n}</button>`).join('');
  let h;
  if (find) {
    const { kits, hit } = search(find);
    h = (kits.length ? kitChips(kits, '한 번에 준비하기') : '') + (hit.length ? shelf('h1', `‘${find.trim()}’에 필요한 것 ${hit.length}가지`, '', hit) : `<div class="s-none"><h1>‘${esc(find.trim())}’${neun(find.trim())} 매대에 없어요</h1><p>비슷한 것을 만들 수 있는지 확인해 드릴게요.</p><p style="margin-top:14px"><button type="button" class="s-btn s-p" data-ask>이 말로 물어보기</button></p></div>`);
  } else if (tab === 'all') h = kitChips(KITS, '무엇을 준비하세요?') + TABS.slice(1).map(([k], i) => shelf(i ? 'h2' : 'h1', ...HEAD[k], P.filter((p) => p.g === k), LOOK[k]) + (i ? '' : feature())).join(''); // 맨 앞은 홈페이지, 그다음이 철마다 바꾸는 줄
  else h = shelf('h1', ...HEAD[tab], P.filter((p) => p.g === tab), LOOK[tab]);
  if (!find && prev.length) h = `<div class="s-prev"><p><b>담아 두신 것이 ${prev.length}가지 있어요</b> ${esc(prev.slice(0, 2).map((c) => by(c.id).name).join(', '))}${prev.length > 2 ? ` 외 ${prev.length - 2}가지` : ''}</p><button type="button" class="s-btn s-p" data-prev="go">이어서 보기</button><button type="button" class="s-btn" data-prev="no">지우기</button></div>` + h;
  $('#shop').innerHTML = h; root.querySelectorAll('#shop .s-kit').forEach(kitSync);
  const look = $('[data-look]'); if (look) look.href = LOOK[tab];
}
function marks() { document.querySelectorAll('[data-cmp]').forEach((b) => b.setAttribute('aria-pressed', cmp.includes(b.dataset.cmp))); $('#count').textContent = cart.length; keep(); bar(); }
function bar() {
  const b = $('#cmpbar'); b.hidden = !cmp.length || !$('#toast').hidden;
  document.body.classList.toggle('s-busy', !b.hidden || !$('#toast').hidden);
  b.innerHTML = cmp.map((id) => img(by(id).img[0], by(id).name)).join('') + `<button type="button" class="s-btn" data-open="compare" ${cmp.length < 2 ? 'disabled' : ''}>${cmp.length < 2 ? '하나 더 고르세요' : cmp.length + '개 비교하기'}</button><button type="button" class="s-x" data-cmpx aria-label="비교 비우기">✕</button>`;
}
/* 창을 열 때 방문 기록을 한 칸 만들어, 휴대폰의 '뒤로'가 매장을 떠나지 않고 창만 닫게 합니다. 다른 화면에서 상품으로 바로 온 때는 만들지 않아, 뒤로 가면 보던 화면입니다. */
let ready = false, going = false; // going: 만든 기록을 되돌리는 중
const place = (hash) => history.replaceState(history.state, '', location.pathname + location.search + hash), home = () => (tab === 'all' ? '' : '#' + tab);
function mark(id) {
  if (id !== 'detail' && wanted()) place(home());
  history.scrollRestoration = 'manual'; history.pushState({ mv: 1 }, ''); history.scrollRestoration = 'auto'; // 되돌아올 때 화면이 움직이지 않게
}
const show = (id) => { const d = $('#' + id); if (!d.open) d.showModal(); d.scrollTop = 0; if (ready && !going && !history.state?.mv) mark(id); };
const shut = () => root.querySelectorAll('dialog[open]').forEach((d) => d.close());
const qtyBox = (v, p, key) => p.unit ? `<div class="s-qty" data-q="${key}"><button type="button" data-step="-1" aria-label="줄이기">−</button><input inputmode="numeric" value="${v || ''}" placeholder="아직 몰라요" aria-label="${esc(p.name)} 수량"><button type="button" data-step="1" aria-label="늘리기">+</button><span>${p.unit}</span></div>` : '';

/* 수량을 한 번에 넣는 단추. 상품마다 다른 것만 적고 나머지는 책 기준입니다. */
const MANY = { poster: [5, 10, 20, 50], program: [50, 100, 200, 300], invite: [50, 100, 200, 300], award: [10, 30, 50, 100], flyer: [100, 500, 1000, 2000], leaflet: [100, 500, 1000, 2000], coupon: [100, 500, 1000, 2000], sticker: [50, 100, 500, 1000], card: [100, 200, 500, 1000], envelope: [10, 100, 500, 1000], menu: [5, 10, 20, 30], pad: [5, 10, 20, 50], diary: [10, 30, 50, 100] };
const fast = (p) => (p.set || p.q === 1 ? '' : `<div class="s-fast" role="group" aria-label="수량 빨리 넣기">${(MANY[p.id] || [30, 50, 100, 200]).map((n) => `<button type="button" data-fast="${n}">${n.toLocaleString()}</button>`).join('')}</div>`);

/* 상품 */
let cur = null;
/* at: 주문함에서 '구성 바꾸기'로 들어온 줄 번호 */
function see(id, at = -1, pre = {}) {
  const p = by(id), c = cart[at]; cur = c ? { p, k: c.k, q: c.q, s: c.s, o: { ...c.o }, at } : { p, k: pre.k || 'rec', q: pre.q || p.q || '', s: pre.s ?? -1, o: pre.o || {}, at };
  const now = cur.s >= 0 ? cur.s : SCENES[id].findIndex((x) => x[2] === cur.k);
  cur.s = now;
  $('#detail').innerHTML = `<button type="button" class="s-close" data-x aria-label="닫기">✕</button><div class="s-det"><div class="s-gal"><img class="s-big" src="${SRC(p.img[0])}" alt="${esc(p.name)} 견본">${p.img.length > 1 ? `<div class="s-th">${p.img.map((n, i) => `<button type="button" data-pic="${n}" aria-pressed="${!i}" aria-label="견본 ${i + 1}">${img(n)}</button>`).join('')}</div>` : ''}</div>
  <div class="s-info"><h2>${esc(p.name)}</h2><p class="s-say">${esc(p.say)}</p>
  <div class="s-how" role="group" aria-label="고르는 방법"><button type="button" data-how="scene" aria-pressed="true">상황으로 고르기</button><button type="button" data-how="own" aria-pressed="false">직접 고르기</button></div>
  <div class="s-tiers" id="scene" role="radiogroup" aria-label="어떤 자리에 쓰세요?">${SCENES[id].map((x, i) => `<label><input type="radio" name="scene" value="${i}" ${i === now ? 'checked' : ''}><b>${esc(x[0])}<small>${esc(x[1])}${x[2] === 'rec' && p.t.length > 1 ? ' · 추천' : ''}</small></b><span>${specOf(p, x[2], i).map(esc).join(' · ')}</span></label>`).join('')}</div>
  <div class="s-own" id="own" hidden></div>
  ${p.unit ? `<h3>${p.set ? '몇 벌' : '수량'} <small>모르면 비워 두세요</small></h3>${qtyBox(cur.q, p, 'cur')}${fast(p)}` : ''}<p class="s-diff" id="diff" aria-live="polite"></p><div id="mini"></div><div id="adds"></div>${p.demo ? '<a class="s-try" href="demo-travel">관리 화면 직접 써 보기 → <small>가상 여행사 견본</small></a>' : ''}
  <p class="s-vow">${isWeb(p) ? '고른 것은 면담을 시작하는 밑그림이에요. 화면과 범위를 함께 정한 뒤 견적을 드려요.' : '구성과 수량이 정해지면 견적을 드려요.'}</p>
  <div class="s-buy">${at >= 0 ? '<button type="button" class="s-btn s-p" data-put>바꾼 대로 저장</button>' : isWeb(p) ? '<button type="button" class="s-btn s-p" data-now>면담 신청</button><button type="button" class="s-btn" data-put>주문함에 담기</button>' : '<button type="button" class="s-btn s-p" data-put>주문함에 담기</button><button type="button" class="s-btn" data-now>견적 요청</button>'}</div>
  <div class="s-split"><div><b>이것만 준비하세요</b><p>${esc(p.prep)}</p></div><div><b>나머지는 모비멘토가</b><p>${esc(DO[p.id] || DO[p.g])}</p></div></div>
  <dl class="s-more"><div><dt>어울리는 곳</dt><dd>${esc(p.fit)}</dd></div>${p.id === 'bind' ? '' : `<div><dt>그다음엔</dt><dd>${p.id === 'web-care' ? '면담 → 맡길 범위 정하기 → 견적 → 시작. 무엇을 누가 고칠지 먼저 정해요.' : p.g === 'web' ? '면담 → 범위 정하기 → 견적 → 시안 확인 → 제작. 시안을 보고 정한 뒤에 만들어요.' : '견적 확인 → 시안 확인 → 제작. 시안을 보고 정한 뒤에 만들어요.'}</dd></div>`}</dl><p class="s-shr"><button type="button" class="s-shb" data-share>이 구성 링크 복사</button> <output id="shared"></output></p></div></div>`;
  diff(); show('detail'); if (pre.own || Object.keys(cur.o).length) how('own');
  if (at < 0) place('#' + id);
}
/* 고른 구성의 크기, 두께, 코팅을 작은 그림으로(guide.js). 한 벌짜리와 홈페이지는 해당 없음 */
const diff = () => {
  const t = cur.p.t.find((x) => x.k === cur.k), v = values(cur.p, cur.k, cur.s, cur.o), mine = Object.keys(cur.o).length, spec = specOf(cur.p, cur.k, cur.s, cur.o), note = NOTE(v, +cur.q, cur.p);
  $('#diff').textContent = (mine ? '직접 고른 구성이에요. ' + (isWeb(cur.p) ? '면담에서 하나씩 확인해요.' : '만들 수 있는 조합인지 확인하고 견적을 드려요.') : t.diff) + (note ? ' ' + note : '');
  $('#mini').innerHTML = !isWeb(cur.p) && !cur.p.set && window.MovimentoGuide?.mini(spec) || '';
  document.querySelectorAll('[data-fast]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.fast === +cur.q));
  adds();
};
/* 더하면 예뻐지는 옵션(addons.js). 무엇을 권할지는 손님이 바꾸기 전 '바탕 구성'으로 정하되, 제본을 링·미싱·양장 등으로 바꿨으면 그 제본에 맞춥니다. */
const addBase = () => { const b = values(cur.p, cur.k, cur.s), v = values(cur.p, cur.k, cur.s, cur.o); return v.binding && !['무선제본', '날개무선'].includes(v.binding) ? { ...b, binding: v.binding } : b; };
function adds() {
  const M = window.MovimentoAddons, box = $('#adds'); if (!M || !box) return;
  if (!full(cur.p.id)) { box.innerHTML = ''; return; }
  const now = values(cur.p, cur.k, cur.s, cur.o);
  box.innerHTML = M.block(M.store(cur.p.id, addBase()).map((a) => ({ ...a, on: M.on(now, a.set) })));
}
function toggleAdd(key) {
  const M = window.MovimentoAddons, a = M.store(cur.p.id, addBase()).find((y) => y.key === key); if (!a) return;
  cur.prev ||= {};
  if (M.on(values(cur.p, cur.k, cur.s, cur.o), a.set)) {   /* 빼기: 더하기 전 값으로 */
    const was = cur.prev[key] || {};
    for (const k in a.set) { if (was[k] === undefined) delete cur.o[k]; else cur.o[k] = was[k]; }
    if ('coat' in a.set && cur.o.coat !== '무광' && D_BOOK === DIY[cur.p.id]) delete cur.o.foil;
  } else { cur.prev[key] = { ...cur.o }; Object.assign(cur.o, a.set); }
  diff(); if (!$('#own').hidden) how('own'); $(`#adds [data-addon=${key}]`)?.focus({ preventScroll: true });
}
/* 직접 고르기: 고른 상황의 구성에서 시작해 바꾸고 싶은 것만 바꿉니다. */
function how(w) {
  document.querySelectorAll('[data-how]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.how === w));
  $('#scene').hidden = w !== 'scene'; $('#own').hidden = w !== 'own'; if (w !== 'own') return;
  const v = values(cur.p, cur.k, cur.s, cur.o, 1);
  $('#own').innerHTML = '<p>고른 상황의 구성을 채워 두었어요. 바꾸고 싶은 것만 바꾸고, 모르는 것은 ‘아직 몰라요’로 두세요.</p>' + DIY[cur.p.id][0].map((a) => {
    const x = v[a.key] ?? (a.type === 'many' ? [] : a.type === 'one' ? NOT : ''), n = 'ax-' + a.key, chip = (type, y, on) => `<label><input type="${type}" name="${n}" value="${esc(y)}" ${on ? 'checked' : ''}><span>${esc(y)}</span></label>`;
    const box = a.type === 'many' ? a.opts.map((y) => chip('checkbox', y, x.includes(y))).join('') : a.type === 'count' ? `<input inputmode="numeric" name="${n}" value="${x || 0}" aria-label="${a.label} 장수"><i>장</i>` : a.type === 'text' ? `<input name="${n}" value="${esc(x)}" maxlength="80" placeholder="예: ${WISH[cur.p.g]}" aria-label="${a.label}">`
      : a.opts.length > 5 ? `<select name="${n}" aria-label="${a.label}">${[...a.opts, NOT].map((y) => `<option ${y === x ? 'selected' : ''}>${esc(y)}</option>`).join('')}</select>` : [...a.opts, NOT].map((y) => chip('radio', y, y === x)).join('');
    return `<fieldset class="s-ax s-${a.type}" data-ax="${a.key}" ${HIDE[a.key]?.(v, cur.p.id) ? 'hidden' : ''}><legend>${a.label}</legend><div>${box}</div></fieldset>`;
  }).join('');
}
function own() {
  const base = values(cur.p, cur.k, cur.s, {}, 1), o = {};
  for (const a of DIY[cur.p.id][0]) {
    const f = $(`[data-ax=${a.key}]`), i = f.querySelectorAll('input,select');
    const x = a.type === 'many' ? [...i].filter((y) => y.checked).map((y) => y.value) : a.type === 'count' ? +(i[0].value = i[0].value.replace(/\D/g, '').slice(0, 5)) || 0 : a.type === 'text' ? i[0].value.trim() : i[0].tagName === 'SELECT' ? i[0].value : [...i].find((y) => y.checked)?.value || NOT;
    if (String(x) !== String(base[a.key] ?? (a.type === 'one' ? NOT : ''))) o[a.key] = x;
  }
  cur.o = o; const v = values(cur.p, cur.k, cur.s, o);
  for (const x in HIDE) { const f = $(`#own [data-ax=${x}]`); if (f) f.hidden = HIDE[x](v, cur.p.id); }
  diff();
}

/* 담기 */
function put(id, k = 'rec', q, quiet, s = -1, o = {}, at = -1) {
  const p = by(id); o = clean(p, o);
  if (cart[at]) { Object.assign(cart[at], { k, q: q ?? '', s, o }); marks(); return; }
  const raw = (x) => JSON.stringify(x || {}), same = cart.find((c) => c.id === id && c.k === k && raw(c.o) === raw(o) && (c.s === s || c.s < 0 || s < 0));
  if (same) { if (q) same.q = q; if (s >= 0) same.s = s; } else cart.push({ id, k, q: q ?? p.q ?? '', s, o });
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
  const rows = [['이럴 때', (p) => p.tip, 'tip'], ['어울리는 곳', (p) => p.fit], ['추천 구성', (p) => rec(p).spec.join('\n')], ['더 좋게', (p) => p.t.find((t) => t.k === 'up')?.lead || '크기를 자유롭게'], ...(L.some((p) => p.unit) ? [['수량', (p) => p.min ? p.min + p.unit + '부터' : p.unit ? '원하는 만큼 적어 주세요' : '면담으로 정해요']] : []), ['견적', (p) => (isWeb(p) ? '면담으로 범위를 정한 뒤' : '수량이 정해지면')], ['준비할 것', (p) => p.prep]];
  $('#compare').innerHTML = `<button type="button" class="s-close" data-x aria-label="닫기">✕</button><div class="s-cmp"><h2>나란히 비교</h2><div class="s-roll" tabindex="0" role="region" aria-label="비교표"><table style="--n:${L.length}"><thead><tr><th><span class="s-hid">항목</span></th>${L.map((p) => `<th scope="col">${img(p.img[0])}<b>${esc(p.name)}</b></th>`).join('')}</tr></thead><tbody>${rows.map(([n, f, c]) => `<tr class="${c ? 's-' + c : ''}"><th scope="row">${n}</th>${L.map((p) => `<td>${esc(f(p)).replace(/\n/g, '<br>')}</td>`).join('')}</tr>`).join('')}<tr><th scope="row"><span class="s-hid">고르기</span></th>${L.map((p) => `<td><button type="button" class="s-btn s-p" data-pick="${p.id}">이걸로 고르기</button></td>`).join('')}</tr></tbody></table></div></div>`;
  show('compare');
}

/* 주문함 */
const line = (c) => { const p = by(c.id), t = p.t.find((x) => x.k === c.k), mine = Object.keys(c.o || {}).length, name = mine ? '직접 고름' : p.t.length > 1 ? t.name : ''; return { p, t, mine, name, scene: SCENES[c.id]?.[c.s]?.[0] || '', spec: (name ? name + ' · ' : '') + specOf(p, c.k, c.s, c.o).join(' · ') }; };
const item = (x, i) => { const { p, spec, scene } = line(x); return `<li>${img(p.img[0])}<div><b>${esc(p.name)}</b>${scene ? `<p class="s-scn">${esc(scene)}</p>` : ''}<p>${esc(spec)}</p>${full(p.id) ? `<button type="button" class="s-del" data-edit="${i}" aria-label="${esc(p.name)} 구성 바꾸기">구성 바꾸기</button>` : ''}</div><div class="s-row">${qtyBox(x.q, p, i) || '<span></span>'}<button type="button" class="s-del" data-del="${i}" aria-label="${esc(p.name)} 빼기">빼기</button></div><p class="s-min" aria-live="polite">${esc(noteOf(x))}</p></li>`; };
/* 담은 것을 두 갈래로: 수량이 정해지면 견적을 드리는 것 / 면담이 먼저인 것 */
const split = () => { const a = cart.map((c, i) => [c, i]); return { quote: a.filter(([c]) => !isWeb(by(c.id))), meet: a.filter(([c]) => isWeb(by(c.id))) }; };
const field = (k, label, note, more) => `<label class="s-f">${label} <small>${note}</small><input data-f="${k}" value="${esc(form[k])}" ${more}></label>`;
function bag() {
  const { quote, meet } = split(), old = cart.some((c) => c.id === 'web-renew' || c.id === 'web-care');
  const group = (title, say, list) => list.length ? `<section class="s-kind">${meet.length ? `<h3>${title}</h3><p>${say}</p>` : ''}<ul>${list.map(([c, i]) => item(c, i)).join('')}</ul></section>` : '';
  const label = !meet.length ? '견적 요청 보내기' : quote.length ? '견적·면담 요청 보내기' : '면담 신청 보내기', more = form.budget || form.who || (!meet.length && form.tel);
  const tel = field('tel', meet.length ? '날짜를 맞출 전화번호' : '전화로 답을 받고 싶으면', '선택', 'type="tel" placeholder="휴대폰 번호" autocomplete="tel"');
  $('#cart').innerHTML = `<button type="button" class="s-close" data-x aria-label="닫기">✕</button><div class="s-bag"><h2>주문함${cart.length ? ' ' + cart.length + '가지' : ''}</h2>` + (cart.length ? `${group('견적 요청', '수량이 정해지면 견적을 드려요.', quote)}${group('면담 먼저', '면담으로 화면과 범위를 정한 뒤 견적을 드려요.', meet)}
  ${meet.length ? field('meet', '면담하기 좋은 날과 시간', '선택', 'placeholder="예: 다음 주 화·목 오후" autocomplete="off"') : ''}
  ${old ? field('site', '지금 쓰는 홈페이지 주소', '선택', 'inputmode="url" autocomplete="url"') : ''}
  ${field('date', '언제까지 필요하세요?', '모르면 비워 두세요', `type="date" min="${today()}"`)}
  ${meet.length ? tel : ''}
  <details class="s-more2" ${more ? 'open' : ''}><summary>더 알려 주기 <small>${meet.length ? '' : '전화, '}예산, 이름 · 선택</small></summary>${meet.length ? '' : tel}
  ${field('budget', '생각하신 예산', '선택', 'placeholder="적어 주시면 그 안에서 맞춰 볼게요" autocomplete="off"')}
  ${field('who', '이름이나 기관', '선택', 'autocomplete="off"')}</details>
  <details class="s-more2 s-with"><summary>함께 정할 분에게 보여 주기 <small>링크, 결재용 인쇄</small></summary><p>링크를 받은 분은 담은 목록을 그대로 볼 수 있어요. 날짜, 예산, 연락처는 링크에 들어가지 않아요.</p><div class="s-ways"><button type="button" class="s-btn" data-link>목록 링크 복사</button><button type="button" class="s-btn" data-paper>결재용 한 장 인쇄</button></div><output id="linked"></output></details>
  <div class="s-send"><div id="ask1"><button type="button" class="s-btn s-p" data-send>${label}</button><p>지금 결제하지 않아요. 견적을 보고 정하세요.</p></div>
  <div id="ask2" hidden><h3 tabindex="-1">${TOUCH ? '메일 앱에서 ‘보내기’를 눌러 주세요' : '어느 메일로 보낼까요?'}</h3><p>${TOUCH ? '그래야 접수돼요. 메일 앱이 열리지 않으면 골라 주세요.' : '메일에서 ‘보내기’까지 눌러야 접수돼요.'}</p><div class="s-ways"><button type="button" class="s-btn" data-by="naver">네이버 메일</button><button type="button" class="s-btn" data-by="gmail">Gmail</button><button type="button" class="s-btn" data-by="app">메일 앱</button></div><div class="s-steps" role="list" hidden><div role="listitem">본문에 붙여 넣으세요. 내용은 복사해 두었어요. <a class="s-btn" href="https://mail.naver.com" target="_blank" rel="noopener">네이버 메일 열기</a></div><div role="listitem">받는 사람에 주소를 넣고 보내세요. <button type="button" class="s-btn" data-addr>주소 복사</button><small>${MAIL}</small></div></div><output></output><p class="s-self"><button type="button" data-copy>내용 복사</button><button type="button" data-file>파일 저장</button></p></div></div>` : `<div class="s-empty"><p>아직 담은 것이 없어요.</p><p style="margin-top:14px"><button type="button" class="s-btn" data-x>매대로 가기</button></p></div>`) + '</div>';
  show('cart');
}
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
const dayText = () => { const d = form.date && new Date(form.date + 'T00:00'); return d ? `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${DAY[d.getDay()]})` : ''; };
const count = (c, p) => (p.unit ? (c.q ? c.q + p.unit : '수량 미정') : '');
/* 윗사람에게 보여 줄 한 장: 담은 것, 받을 날짜, 예산, 준비할 것, 진행 순서. 견적서는 아닙니다. */
function paper() {
  const { quote, meet } = split(), now = new Date(), row = (k, v) => (v.trim() ? `<div><dt>${k}</dt><dd>${esc(v.trim())}</dd></div>` : '');
  $('#paper').innerHTML = `<header><h1>제작 검토서</h1><table class="s-sign"><tbody><tr><th>담당</th><th>검토</th><th>승인</th></tr><tr><td></td><td></td><td></td></tr></tbody></table></header>
  <dl>${row('작성일', `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`)}${row('이름·기관', form.who)}${row('받을 날짜', dayText() || '상의해서 정함')}${row('예산', form.budget)}${meet.length ? row('면담 희망', form.meet) : ''}</dl>
  <table><thead><tr><th>품목</th><th>구성</th><th>수량</th><th>견적</th></tr></thead><tbody>${[...quote, ...meet].map(([c]) => { const { p, spec, scene } = line(c); return `<tr><td><b>${esc(p.name)}</b>${scene || p.fit ? `<br>${esc(scene || p.fit)}` : ''}</td><td>${esc(spec)}</td><td>${count(c, p) || '-'}</td><td>${isWeb(p) ? '면담 뒤' : '수량 확인 뒤'}</td></tr>`; }).join('')}</tbody></table>
  <h2>우리가 준비할 것</h2><ul>${[...quote, ...meet].map(([c]) => by(c.id)).filter((p) => p.prep).map((p) => `<li><b>${esc(p.name)}</b>: ${esc(p.prep)}</li>`).join('') || '<li>모비멘토와 상의해서 정함</li>'}</ul>
  <h2>진행 순서</h2><p>${quote.length ? '인쇄물: 견적 확인 → 시안 확인 → 제작' : ''}${quote.length && meet.length ? '<br>' : ''}${meet.length ? '홈페이지: 면담 → 범위 정하기 → 견적 → 시안 확인 → 제작 또는 관리 시작' : ''}</p>
  <p class="s-not">이 문서는 내부 검토용이며 견적서가 아닙니다. 금액은 모비멘토가 보내 드리는 견적서로 확인해 주세요.</p>`;
  document.body.classList.add('s-paper'); addEventListener('afterprint', () => document.body.classList.remove('s-paper'), { once: true });
  print();
}
/* brief: 메일 주소줄은 길이 제한이 있어, 길면 정해진 구성의 세부 사양을 빼고 구성 이름만 적습니다(사양은 매장 구성표와 같음). */
const letter = (brief, again = !brief) => {
  const { quote, meet } = split(), both = quote.length && meet.length, f = (k, v) => (v.trim() ? `\n${k}: ${v.trim()}` : '');
  const rows = (L) => L.map(([c], n) => { const { p, mine, name, scene, spec } = line(c), why = scene ? '\n   쓰는 자리: ' + scene : '', many = p.unit ? ' / ' + (c.q ? c.q + p.unit : brief ? '수량 미정' : '수량은 상의해서 정함') : ''; return brief ? `${n + 1}. ${p.name}${many}${name ? ' / ' + name : ''}${why}${mine ? '\n   ' + spec : ''}` : `${n + 1}. ${p.name}${many}${why}\n   ${spec}`; }).join('\n');
  return `[모비멘토 ${both ? '견적·면담 요청' : meet.length ? '면담 신청' : '견적 요청'}]\n\n` + (both ? `■ 견적 요청\n${rows(quote)}\n\n■ 면담 먼저\n${rows(meet)}` : rows(quote.length ? quote : meet))
    + '\n' + (meet.length ? f('면담하기 좋은 때', form.meet) + f('지금 쓰는 홈페이지', form.site) : '') + f('받을 날짜', dayText() || '상의해서 정함') + f('예산', form.budget) + f('전화', form.tel) + f('이름·기관', form.who) + (again && listed().length ? '\n\n같은 구성 다시 열기(다음 주문 때도 쓸 수 있어요)\n' + listUrl() : '');
};
const listed = () => cart.filter((c) => by(c.id).g !== 'ask').slice(0, 40), listUrl = () => location.origin + location.pathname + '#list=' + listed().map(pack).join(',');
const TOUCH = matchMedia('(pointer: coarse)').matches; // 휴대폰은 메일 앱을 바로 열고, 컴퓨터는 어느 메일을 쓰는지 먼저 묻습니다
const tell = (t) => { $('#cart .s-send output').value = t; };
function send() { $('#ask1').hidden = true; $('#ask2').hidden = false; $('#ask2 h3').focus(); if (TOUCH) mail(); }
/* 새 창을 열기 전에 끝나도록 바로 복사합니다. */
function clip(t) {
  const x = Object.assign(document.createElement('textarea'), { value: t, readOnly: true }); x.style.cssText = 'position:fixed;top:0;opacity:0'; $('#cart').append(x); x.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (_) {} x.remove(); return ok;
}
function by3(w) {
  $('.s-steps').hidden = true; tell('');
  if (w === 'app') return mail();
  if (!clip(letter())) return tell('자동 복사가 되지 않았어요. ‘파일 저장’을 써 주세요.');
  if (w === 'naver') { $('.s-steps').hidden = false; $('.s-steps a').focus(); return; }
  const { sub, body } = draft((s, b) => 'https://mail.google.com/mail/?view=cm&fs=1&to=' + MAIL + '&su=' + encodeURIComponent(s) + '&body=' + encodeURIComponent(b), 7000);
  open('https://mail.google.com/mail/?view=cm&fs=1&to=' + MAIL + '&su=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body), '_blank', 'noopener');
  tell('Gmail 쓰기 창을 열었어요. 비어 있으면 붙여 넣으세요. 내용은 복사해 두었어요.');
}
/* 메일 주소줄은 길이 제한이 있어, 길면 짧은 판으로, 그래도 길면 잘라서 담습니다. */
function draft(url, max) {
  const { quote, meet } = split(), sub = (!meet.length ? '[견적 요청] ' : quote.length ? '[견적·면담 요청] ' : '[면담 신청] ') + by(cart[0].id).name + (cart.length > 1 ? ` 외 ${cart.length - 1}가지` : ''), tail = '\n…(길어서 일부만 담았습니다. ‘내용 복사’로 전체를 붙여 넣어 주세요.)';
  let body = letter(), cut = false;
  const mk = () => url(sub, body + (cut ? tail : ''));
  if (mk().length > max) body = letter(false, false);
  if (mk().length > max) body = letter(true);
  while (mk().length > max && body.length > 40) { body = body.slice(0, Math.floor(body.length * .9)); cut = true; }
  return { sub, body: body + (cut ? tail : ''), cut };
}
function mail() {
  const url = (s, b) => 'mailto:' + MAIL + '?subject=' + encodeURIComponent(s) + '&body=' + encodeURIComponent(b), { sub, body, cut } = draft(url, 1800);
  tell(cut ? '담은 것이 많아 메일에는 일부만 들어갔어요. ‘내용 복사’로 전체를 붙여 넣어 주세요.' : '메일 앱을 엽니다. 열리지 않으면 내용을 복사해 ' + MAIL + ' 로 보내 주세요.');
  location.href = url(sub, body);
}
async function copy() {
  try { await navigator.clipboard.writeText(letter()); tell('복사했어요. ' + MAIL + ' 로 보내 주시면 접수됩니다.'); }
  catch (_) { tell('자동 복사가 되지 않았어요. ‘파일 저장’을 써 주세요.'); }
}
/* 목록 링크: 상품, 구성, 수량, 상황, 고른 선택지의 번호만 주소 뒤에 붙입니다. 손님이 직접 적은 글과 연락처는 넣지 않습니다. */
const pack = (c) => { const ax = DIY[c.id]?.[0] || [], m = ax.flatMap((a, i) => { const x = c.o?.[a.key]; if (x === undefined || a.type === 'text') return []; return [i + '-' + (a.type === 'many' ? a.opts.reduce((n, y, j) => n + (x.includes(y) ? 1 << j : 0), 0) : a.type === 'count' ? x : x === NOT ? 'x' : a.opts.indexOf(x))]; }); return [c.id, c.k, c.q || 0, c.s + 1, ...(m.length ? [m.join('_')] : [])].join('.'); };
function unpack(id, m = '') { const o = {}; m.split('_').forEach((y) => { const [i, n] = y.split('-'), a = DIY[id]?.[0][i]; if (!a || n === undefined) return; o[a.key] = a.type === 'many' ? a.opts.filter((_, j) => +n >> j & 1) : a.type === 'count' ? +n : n === 'x' ? NOT : a.opts[n]; }); return o; }
async function link() {
  const all = cart.filter((c) => by(c.id).g !== 'ask'), L = listed(), out = $('#linked');
  if (!L.length) { out.value = '직접 적으신 요청은 링크로 보낼 수 없어요. ‘보내기’를 누른 뒤 ‘내용 복사’를 써 주세요.'; return; }
  try { await navigator.clipboard.writeText(listUrl()); out.value = '링크를 복사했어요. 메신저나 메일에 붙여 넣으세요.' + (all.length > L.length ? ' 링크에는 앞의 40가지까지만 담겨요.' : '') + (all.length < cart.length || L.some((c) => c.o?.memo) ? ' 직접 적으신 글은 빠졌어요.' : ''); }
  catch (_) { out.value = '자동 복사가 되지 않았어요. ‘보내기’를 누른 뒤 ‘파일 저장’을 써 주세요.'; }
}
/* 상품 창에서 고른 그대로 한 사람에게 보내기 */
async function share() {
  const out = $('#shared');
  try { await navigator.clipboard.writeText(location.origin + location.pathname + '#' + pack({ id: cur.p.id, k: cur.k, q: cur.q, s: cur.s, o: cur.o })); out.value = '복사했어요. 받은 분도 같은 구성으로 열려요.' + (cur.o.memo ? ' 직접 적으신 글은 빠졌어요.' : ''); }
  catch (_) { out.value = '자동 복사가 되지 않았어요. 주소창의 주소를 복사해 주세요.'; }
}
const openKit = (k) => { $('#kit').innerHTML = `<button type="button" class="s-close" data-x aria-label="닫기">✕</button>${kitBody(k, 'h2')}`; kitSync($('#kit .s-kit')); show('kit'); };
/* #kit-grad 처럼 상황 주소로 들어오면 한 번에 담는 창부터 엽니다(안내 창에서 이어짐) */
const arrive = () => { const k = kitOf(/^#kit-([a-z]+)$/.exec(location.hash)?.[1]); if (k) { place(home()); openKit(k); return true; } const w = wanted(); if (w) see(w.p.id, -1, w); return !!w; };
function received() {
  const m = /^#list=([\w.,-]{1,4000})$/.exec(location.hash); if (!m) { if (location.hash.startsWith('#list=')) history.replaceState(null, '', location.pathname + location.search); return; }
  let n = 0;
  m[1].split(',').slice(0, 40).forEach((s) => { const [id, k, q, s1, m1] = s.split('.'), p = by(id); if (!p || p.g === 'ask' || !p.t.some((t) => t.k === k)) return; put(id, k, p.unit && +q > 0 ? Math.min(+q, 999999) : '', true, SCENES[id][s1 - 1] ? s1 - 1 : -1, unpack(id, m1)); n++; });
  history.replaceState(null, '', location.pathname + location.search);
  if (n) { shut(); bag(); $('#cart h2').insertAdjacentHTML('afterend', '<p class="s-got">전달받은 목록을 담았어요. 바꾸거나 빼도 보낸 분의 목록은 그대로예요.</p>'); }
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
  else if (d.openKit) openKit(kitOf(d.openKit));
  else if ('kitput' in d) { const box = b.closest('.s-kit'), n = +($('[data-ppl]', box)?.value || 0) || ''; box.querySelectorAll(':checked').forEach((x) => put(x.value, 'rec', 'n' in x.dataset ? n : undefined, true)); shut(); $('#toast').hidden = true; bar(); bag(); }
  else if (d.add) put(d.add);
  else if (d.prev) { const L = prev; prev = []; if (d.prev === 'go') L.forEach((c) => put(c.id, c.k, c.q, true, c.s, c.o)); marks(); draw(); if (d.prev === 'go') bag(); else $('[data-tab]').focus({ preventScroll: true }); }
  else if (d.meet) { put(d.meet, 'rec', '', true); bag(); }
  else if (d.cmp) { cmp = cmp.includes(d.cmp) ? cmp.filter((x) => x !== d.cmp) : [...cmp, d.cmp].slice(-3); $('#toast').hidden = true; marks(); }
  else if ('cmpx' in d) { cmp = []; marks(); }
  else if (d.open) { shut(); $('#toast').hidden = true; bar(); d.open === 'cart' ? bag() : compare(); }
  else if (d.pick) { shut(); see(d.pick); }
  else if ('x' in d) b.closest('dialog').close();
  else if ('toastx' in d) { $('#toast').hidden = true; bar(); }
  else if (d.pic) { $('.s-gal .s-big').src = SRC(d.pic); document.querySelectorAll('[data-pic]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
  else if (d.how) how(d.how);
  else if (d.addon) toggleAdd(d.addon);
  else if (d.edit) { shut(); see(cart[+d.edit].id, +d.edit); }
  else if ('put' in d) { shut(); put(cur.p.id, cur.k, cur.q, cur.at >= 0, cur.s, cur.o, cur.at); if (cur.at >= 0) bag(); }
  else if ('now' in d) { shut(); put(cur.p.id, cur.k, cur.q, true, cur.s, cur.o); bag(); }
  else if (d.step) { const box = b.parentElement, i = $('input', box), p = box.dataset.q === 'cur' ? cur.p : by(cart[+box.dataset.q].id), unit = p.min === 100 ? 100 : p.q >= 50 || (!p.q && p.unit !== '벌') ? 10 : 1, n = Math.max(0, (+i.value || 0) + unit * +d.step); i.value = n && p.min && n < p.min ? (+d.step > 0 ? p.min : '') : n || ''; i.dispatchEvent(new Event('input', { bubbles: true })); }
  else if (d.fast) { const i = $('#detail .s-qty input'); i.value = d.fast; i.dispatchEvent(new Event('input', { bubbles: true })); }
  else if (d.del) { cart.splice(+d.del, 1); marks(); bag(); }
  else if ('send' in d) send();
  else if (d.by) by3(d.by);
  else if ('addr' in d) { if (clip(MAIL)) b.textContent = '주소 복사했어요'; }
  else if ('copy' in d) copy();
  else if ('file' in d) file();
  else if ('paper' in d) paper();
  else if ('link' in d) link();
  else if ('share' in d) share();
  else if ('ask' in d) { put(askFor(find.trim().slice(0, 40)), 'rec', '', true); find = $('#find').value = ''; draw(); bag(); }
});
root.addEventListener('input', (e) => {
  const t = e.target, q = t.closest('.s-qty');
  if (t.closest('#cart') && $('#ask1')?.hidden) { $('#ask1').hidden = false; $('#ask2').hidden = true; } // 내용을 고치면 복사해 둔 것이 옛것이 되므로 처음부터
  if (t.closest('.s-kit')) { if ('ppl' in t.dataset) t.value = t.value.replace(/\D/g, '').slice(0, 5); kitSync(t.closest('.s-kit')); }
  else if (t.id === 'find') { find = t.value.trim() ? t.value : ''; draw(); }
  else if (q) { t.value = t.value.replace(/\D/g, '').slice(0, 6); const v = +t.value || ''; if (q.dataset.q === 'cur') { cur.q = v; diff(); } else { const c = cart[+q.dataset.q]; c.q = v; $('.s-min', q.closest('li')).textContent = noteOf(c); } keep(); }
  else if (t.name === 'scene') { cur.s = +t.value; cur.k = SCENES[cur.p.id][cur.s][2]; cur.o = {}; cur.prev = {}; diff(); }
  else if (t.closest('.s-ax')) own();
  else if (t.dataset.f) form[t.dataset.f] = t.value;
});
addEventListener('hashchange', (e) => { if (location.hash.startsWith('#list=')) return received(); if (new URL(e.newURL).hash === home()) return; shut(); if (fromHash() !== tab) go(fromHash(), false); ready = false; arrive(); ready = true; });
/* 상품 창을 닫으면 주소도 보던 매대로, 열 때 만든 기록 한 칸도 되돌립니다. */
root.querySelectorAll('dialog').forEach((d) => d.addEventListener('close', () => {
  if (!$('#detail').open && wanted()) place(home());
  if (history.state?.mv && !going && !$('dialog[open]', root)) { going = true; history.back(); }
}));
addEventListener('popstate', () => {
  if (history.state?.mv) return;
  history.scrollRestoration = 'auto';
  const late = going && $('dialog[open]', root); going = false; // 되돌리는 사이에 새로 연 창은 그대로 둡니다
  if (!late) { if (!wanted()) shut(); return; } // 다른 상품 주소로 바뀐 것이면 hashchange 가 창을 바꿉니다
  mark(late.id); if (late.id === 'detail' && cur.at < 0) place('#' + cur.p.id);
});

/* 둘러보기에서 넘어왔고 분류를 바꾸지 않았다면, 보던 화면의 보던 자리로 그대로 돌아갑니다. */
$('[data-look]')?.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || tab !== first) return;
  let from = ''; try { from = sessionStorage.getItem(FROM) || ''; } catch (_) {}
  if (from && document.referrer && new URL(document.referrer).pathname === from && new URL(document.referrer).origin === location.origin) { e.preventDefault(); history.back(); }
});
marks(); draw(); if (!arrive()) received();
ready = true;
addEventListener('load', () => { if (cur && $('#detail').open) diff(); }); // 그림 풀이(guide.js)가 나중에 오면 채우기
})();
