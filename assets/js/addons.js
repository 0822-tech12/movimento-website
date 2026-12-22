/* "이렇게 더하면 예뻐요": 매장(store.js)과 인쇄 주문 화면(order.js)이 함께 쓰는 추가 옵션 안내.
   - 권하는 말은 TEXT만 고치면 두 화면이 함께 바뀝니다. 금액은 쓰지 않습니다.
   - 주문 화면에서 실제로 고를 수 있는 것만 권합니다. */
(() => {
  'use strict';
  const TEXT = {
    flap: ['날개 달기', '표지를 안으로 접어 넣어 두툼해지고, 작가 소개를 적을 수 있어요.'],
    gold: ['금박 제목', '제목이 빛을 받아 반짝여요. 무광 코팅과 함께 해요.'],
    spot: ['볼록 제목(에폭시)', '제목 글자만 도드라져요. 무광 코팅과 함께 해요.'],
    end: ['면지', '표지를 넘기면 한 장이 더 있어 책다워져요.'],
    matte: ['무광 코팅', '빛 반사가 적어 차분해 보여요.'],
    texture: ['결이 있는 표지', '손끝에 종이 결이 느껴지는 랑데뷰 종이예요.'],
    round: ['둥근 모서리', '모서리를 둥글려 부드러워 보여요.'],
    foil: ['금박 이름', '이름이나 로고가 반짝여요.'],
    logo: ['금박 로고', '다이어리 표지의 우리 로고가 반짝여요.'],
  };

  /* 그림은 모양을 알려 주는 예시입니다. */
  const book = (cover, more = '') => `<rect x="12" y="4" width="32" height="38" rx="2" fill="${cover}"/><path d="M17 4v38" stroke="#fff" stroke-opacity=".3"/>${more}`;
  const title = (c) => `<path d="M22 14h16M25 19h10" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`;
  const card = (rx, more = '') => `<rect x="7" y="10" width="42" height="26" rx="${rx}" fill="#fff" stroke="#7a2e3a" stroke-width="1.6"/>${more}`;
  const ART = {
    flap: book('#7a2e3a', title('#fff') + '<path d="M44 4h8v38h-8z" fill="#d8b7ae"/><path d="M44 4v38" stroke="#7a2e3a" stroke-dasharray="2 2"/>'),
    gold: book('#3d2b33', title('#e0bc62') + '<path d="M38 8l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#f6dc95"/>'),
    spot: book('#7a2e3a', '<rect x="22" y="12" width="17" height="9" rx="4.5" fill="#c98a8f"/><path d="M25 14.5h7" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'),
    end: '<path d="M4 8h22v32H4z" fill="#7a2e3a"/><path d="M26 8h26v32H26z" fill="#e9c9a8"/><path d="M29 11h20v26H29z" fill="#fff"/><path d="M33 18h12M33 23h12M33 28h8" stroke="#b9ada0" stroke-width="1.4"/>',
    matte: book('#8b6f72', title('#f4ece6')),
    texture: book('#cbb9a2', title('#5d3a34') + '<path d="M20 27l3-3M27 30l3-3M34 27l3-3M22 36l3-3M31 37l3-3M38 34l3-3" stroke="#a8937a" stroke-width="1"/>'),
    round: card(9, '<path d="M15 19h15M15 25h22" stroke="#7a2e3a" stroke-width="1.8" stroke-linecap="round"/>'),
    foil: card(2, '<path d="M15 19h16" stroke="#c9a045" stroke-width="3" stroke-linecap="round"/><path d="M15 27h24" stroke="#b9ada0" stroke-width="1.6" stroke-linecap="round"/>'),
    logo: book('#4a3a32', '<circle cx="30" cy="22" r="7" fill="none" stroke="#e0bc62" stroke-width="2.4"/><circle cx="30" cy="22" r="1.8" fill="#e0bc62"/><path d="M10 11h7M10 19h7M10 27h7M10 35h7" stroke="#8c837b" stroke-width="2" stroke-linecap="round"/>'),
  };

  const x = (key, set) => ({ key, set });

  /* 매장: 상품과 '바탕 구성'을 보고 아직 안 들어 있는 것을 세 가지까지 권합니다. */
  const BOOKS = ['essay', 'photo', 'memorial', 'workbook', 'report', 'booklet'];
  function store(id, b) {
    let list = [];
    if (BOOKS.includes(id)) {
      if (/^양장/.test(b.binding)) return [];                 /* 양장은 구성이 따로 있어 견적 때 안내 */
      const spine = ['무선제본', '날개무선'].includes(b.binding);
      list = [
        b.binding === '무선제본' && x('flap', { binding: '날개무선' }),
        spine && b.foil === '없음' && x('gold', { coat: '무광', foil: '금박' }),
        spine && b.end === '없음' && x('end', { end: '앞뒤 1장씩' }),
        b.coat !== '무광' && x('matte', { coat: '무광' }),
        !/^(랑데뷰|아르떼)/.test(b.cover || '') && x('texture', { cover: '랑데뷰 240g' }),
      ];
    } else if (id === 'card') list = [b.corner !== '둥글게' && x('round', { corner: '둥글게' }), b.foil === '없음' && x('foil', { foil: '금박' }), b.coat !== '무광' && x('matte', { coat: '무광' })];
    else if (id === 'diary') list = [b.foil === '없음' && x('logo', { foil: '금박' })];
    else if (['flyer', 'leaflet', 'bind'].includes(id)) list = [b.coat !== '무광' && x('matte', { coat: '무광' })];
    return list.filter(Boolean).slice(0, 3);
  }

  /* 인쇄 주문 화면의 책 주문(잉크플로우 사양). 링·중철·미싱은 코팅과 종이만 권합니다. */
  function order(binding) {
    if (!binding || /^양장/.test(binding)) return [];
    if (['무선제본', '날개무선'].includes(binding)) return [
      x('flap', { binding: '날개무선' }), x('gold', { coating: '무광', foil: '금박' }),
      x('spot', { coating: '무광', epoxy: '에폭시 (글자만)' }), x('end', { endpapers: '앞뒤 1장씩' }),
    ];
    return [x('matte', { coating: '무광' }), x('texture', { coverPaper: '랑데뷰 240g' })];
  }

  const on = (values, set) => Object.keys(set).every((k) => values[k] === set[k]);

  function block(items) {
    if (!items.length) return '';
    return `<section class="mv-add" aria-label="더하면 예뻐지는 옵션"><h3>이렇게 더하면 예뻐요</h3><ul>${items.map((i) => {
      const [name, say] = TEXT[i.key];
      return `<li class="${i.on ? 'mv-on' : ''}"><svg viewBox="0 0 56 46" aria-hidden="true" focusable="false">${ART[i.key]}</svg><div><b>${name}</b><p>${say}</p></div><button type="button" data-addon="${i.key}" aria-label="${name} ${i.on ? '빼기' : '더하기'}">${i.on ? '✓ 빼기' : '+ 더하기'}</button></li>`;
    }).join('')}</ul><p class="mv-note">더하면 비용이 올라가요. 그림은 예시라 실제 색·질감과 달라요.</p></section>`;
  }

  window.MovimentoAddons = { store, order, on, block };
})();
