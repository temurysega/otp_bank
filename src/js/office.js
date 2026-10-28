/* ОТП Офис: здание в разрезе — три этажа, шесть зон из концепции, лифт.
   Аватар ходит по клику или стрелкам, коллеги стоят в зонах, награды лежат подарками. */
(function () {
  'use strict';
  const OM = (window.OM = window.OM || {});
  const D = OM.DATA;

  const W = 1200, H = 820;
  const SURF = [740, 540, 340];          // поверхность пола этажей 0, 1, 2
  const ROOM_H = 190;
  const LX = [80, 556], RX = [644, 1120];
  const EX = 600;                          // центр лифта
  const AV_H = 120, AV_W = 75;
  const SPEED = 270;

  const ZONE_POS = { reception: [0, 'l'], wardrobe: [0, 'r'], team: [1, 'l'], gallery: [1, 'r'], academy: [2, 'l'], lab: [2, 'r'] };
  const NPC = {
    reception: [['olga', 160], ['ruslan', 512]],
    wardrobe: [['maxim', 952]],
    team: [['artem', 160], ['natalia', 262], ['aliya', 412], ['irina', 512]],
    gallery: [['anna', 690], ['kamila', 960]],
    academy: [['vera', 250], ['maria', 360], ['sergey', 470], ['timur', 525]],
    lab: [['elena', 940], ['pavel', 1020], ['dmitry', 1090]],
  };
  const HOTS = [
    { id: 'desk', zone: 'reception', x: 350, label: 'Стойка ресепшена', act: 'reception' },
    { id: 'mirror', zone: 'wardrobe', x: 731, label: 'Примерочная', act: 'wardrobe' },
    { id: 'rack', zone: 'wardrobe', x: 868, label: 'Коллекция одежды', act: 'wardrobe' },
    { id: 'shop', zone: 'wardrobe', x: 1040, label: 'Магазин', act: 'shop' },
    { id: 'board', zone: 'team', x: 205, label: 'Доска благодарностей', act: 'board' },
    { id: 'frames', zone: 'gallery', x: 830, label: 'Галерея достижений', act: 'gallery' },
    { id: 'trophy', zone: 'gallery', x: 1045, label: '«Выбор коллег»', act: 'vote' },
    { id: 'shelf', zone: 'academy', x: 160, label: 'Полка наставников', act: 'academy' },
    { id: 'screen', zone: 'academy', x: 355, label: 'Экран Академии', act: 'academy' },
    { id: 'ideas', zone: 'lab', x: 790, label: 'Доска идей', act: 'ideas' },
  ];
  const GIFT_X = { team: 335, reception: 455, gallery: 900, wardrobe: 800, academy: 200, lab: 860 };

  const floorOf = (zone) => ZONE_POS[zone][0];
  const top = (f) => SURF[f] - ROOM_H;
  const zoneAt = (f, x) => {
    if (x < LX[1]) return D.rooms.find((r) => r.floor === f && r.side === 'l').id;
    if (x > RX[0]) return D.rooms.find((r) => r.floor === f && r.side === 'r').id;
    return null;
  };

  // ---------- художественные слои ----------
  function sky() {
    let s = `<defs><linearGradient id="of-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCEFFF"/><stop offset="1" stop-color="#F6FBFF"/></linearGradient>
      <linearGradient id="of-mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E6DAF2"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#of-sky)"/>`;
    [[150, 70, 1], [380, 40, 0.8], [880, 60, 1.1], [1080, 34, 0.7]].forEach(([x, y, k]) => {
      s += `<g fill="#fff" opacity=".9"><ellipse cx="${x}" cy="${y}" rx="${46 * k}" ry="${15 * k}"/><ellipse cx="${x + 26 * k}" cy="${y - 10 * k}" rx="${26 * k}" ry="${15 * k}"/></g>`;
    });
    // силуэты города
    let x = 0;
    s += '<g fill="#CFE3F5">';
    while (x < W) {
      const w = 40 + ((x * 37) % 50), h = 60 + ((x * 53) % 120);
      s += `<rect x="${x}" y="${760 - h}" width="${w}" height="${h}"/>`;
      x += w + 8;
    }
    s += '</g>';
    // земля
    s += `<rect y="756" width="${W}" height="64" fill="#E8EAED"/><rect y="790" width="${W}" height="30" fill="#D9DCE0"/>`;
    for (let i = 0; i < 12; i++) s += `<rect x="${20 + i * 104}" y="803" width="52" height="4" rx="2" fill="#fff"/>`;
    [[30, 1], [1170, 0.9]].forEach(([tx, k]) => {
      s += `<rect x="${tx - 4}" y="${756 - 40 * k}" width="8" height="${40 * k}" fill="#B7BCC3"/><circle cx="${tx}" cy="${756 - 58 * k}" r="${28 * k}" fill="#D5FF6B"/><circle cx="${tx + 10 * k}" cy="${756 - 50 * k}" r="${16 * k}" fill="#C1FF05"/>`;
    });
    return s;
  }

  function shell() {
    let s = `<rect x="60" y="134" width="1080" height="626" fill="#2E2E30"/>`;
    s += `<rect x="44" y="118" width="1112" height="26" rx="10" fill="#222"/>`;
    s += `<path d="M560 72 V118 M640 72 V118" stroke="#222" stroke-width="5"/><rect x="474" y="62" width="252" height="50" rx="25" fill="#C1FF05"/>`;
    s += `<circle cx="512" cy="87" r="11" fill="none" stroke="#222" stroke-width="6"/><circle cx="512" cy="87" r="3" fill="#222"/>`;
    s += `<text x="532" y="96" font-family="Onest, Arial, sans-serif" font-size="25" fill="#222"><tspan font-weight="700">отп</tspan><tspan font-weight="500" font-style="italic"> мания</tspan></text>`;
    s += `<rect x="52" y="752" width="1096" height="12" rx="4" fill="#222"/>`;
    // шахта лифта
    s += `<rect x="560" y="150" width="80" height="590" fill="#3A3A3E"/><path d="M572 150 V740 M628 150 V740" stroke="#4A4A4F" stroke-width="3"/>`;
    [0, 1, 2].forEach((f) => {
      s += `<rect x="562" y="${top(f) + 4}" width="76" height="${ROOM_H - 4}" rx="6" fill="none" stroke="#55555B" stroke-width="2"/>`;
    });
    return s;
  }

  function room(f, side, wall, floor) {
    const x0 = side === 'l' ? LX[0] : RX[0], x1 = side === 'l' ? LX[1] : RX[1];
    const t = top(f), b = SURF[f];
    return `<rect x="${x0}" y="${t}" width="${x1 - x0}" height="${ROOM_H}" fill="${wall}"/>` +
      `<rect x="${x0}" y="${b - 16}" width="${x1 - x0}" height="16" fill="${floor}"/>` +
      `<rect x="${x0}" y="${t}" width="${x1 - x0}" height="6" fill="#000" opacity=".06"/>`;
  }

  const glow = (x, y, w, h) => `<rect class="hot-glow" x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="14" fill="#C1FF05" fill-opacity=".18" stroke="#C1FF05" stroke-width="3"/>`;
  const hot = (id, inner, box) => `<g class="hot" data-hot="${id}">${glow.apply(null, box)}${inner}</g>`;

  function plant(x, b, k) {
    k = k || 1;
    return `<path d="M${x - 14 * k} ${b - 34 * k} h${28 * k} l-3 ${32 * k} h-${22 * k} Z" fill="#2E2E30"/>` +
      `<ellipse cx="${x - 9 * k}" cy="${b - 52 * k}" rx="${9 * k}" ry="${20 * k}" transform="rotate(-24 ${x - 9 * k} ${b - 52 * k})" fill="#5E9E00"/>` +
      `<ellipse cx="${x + 9 * k}" cy="${b - 54 * k}" rx="${9 * k}" ry="${21 * k}" transform="rotate(22 ${x + 9 * k} ${b - 54 * k})" fill="#9BD400"/>` +
      `<ellipse cx="${x}" cy="${b - 62 * k}" rx="${8 * k}" ry="${22 * k}" fill="#7CC000"/>`;
  }

  function reception() {
    const t = top(0), b = SURF[0];
    let s = room(0, 'l', '#F3F4F6', '#E2E4E8');
    s += `<rect x="232" y="${t + 22}" width="236" height="88" rx="14" fill="#222"/>` +
      `<circle cx="270" cy="${t + 66}" r="15" fill="none" stroke="#C1FF05" stroke-width="7"/><circle cx="270" cy="${t + 66}" r="4" fill="#C1FF05"/>` +
      `<text x="296" y="${t + 76}" font-family="Onest, Arial, sans-serif" font-size="27" fill="#C1FF05"><tspan font-weight="700">отп</tspan><tspan font-style="italic" font-weight="500"> мания</tspan></text>`;
    s += hot('desk',
      `<rect x="250" y="${b - 70}" width="200" height="56" rx="10" fill="#fff" stroke="#DEDFE1" stroke-width="2"/><rect x="242" y="${b - 78}" width="216" height="12" rx="6" fill="#222"/>` +
      `<rect x="250" y="${b - 42}" width="200" height="8" fill="#C1FF05"/><rect x="392" y="${b - 104}" width="36" height="25" rx="3" fill="#222"/><rect x="396" y="${b - 100}" width="28" height="17" rx="2" fill="#80C0FA"/><rect x="407" y="${b - 80}" width="6" height="4" fill="#222"/>` +
      `<text x="350" y="${b - 22}" text-anchor="middle" font-family="Onest, Arial, sans-serif" font-size="12" font-weight="500" fill="#717171">Знакомство</text>`,
      [242, b - 104, 216, 90]);
    s += plant(108, b - 14, 1);
    s += `<rect x="462" y="${b - 46}" width="84" height="30" rx="10" fill="#9E6FC3"/><rect x="462" y="${b - 66}" width="84" height="24" rx="10" fill="#8D5FB4"/>`;
    return s;
  }

  function wardrobe() {
    const t = top(0), b = SURF[0];
    let s = room(0, 'r', '#F1E8F9', '#E3D6EF');
    s += `<path d="M664 ${t + 16} H800" stroke="#222" stroke-width="4" stroke-linecap="round"/>`;
    s += `<rect x="666" y="${t + 18}" width="26" height="${ROOM_H - 34}" fill="#9E6FC3"/><rect x="772" y="${t + 18}" width="26" height="${ROOM_H - 34}" fill="#9E6FC3"/>`;
    s += `<path d="M674 ${t + 18} V${b - 16} M684 ${t + 18} V${b - 16} M780 ${t + 18} V${b - 16} M790 ${t + 18} V${b - 16}" stroke="#8D5FB4" stroke-width="2"/>`;
    s += hot('mirror',
      `<path d="M700 ${b - 18} V${t + 66} Q700 ${t + 36} 731 ${t + 36} Q762 ${t + 36} 762 ${t + 66} V${b - 18} Z" fill="url(#of-mirror)" stroke="#C1FF05" stroke-width="6"/>` +
      `<path d="M712 ${t + 70} L724 ${t + 56} M712 ${t + 86} L736 ${t + 60}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>`,
      [697, t + 33, 68, ROOM_H - 48]);
    let rack = `<path d="M818 ${t + 52} H948 M822 ${t + 52} V${b - 16} M944 ${t + 52} V${b - 16}" stroke="#222" stroke-width="4" stroke-linecap="round"/>`;
    [['#C1FF05', 836], ['#2E2E30', 868], ['#9E6FC3', 900], ['#80C0FA', 928]].forEach(([c, x]) => {
      rack += `<path d="M${x} ${t + 52} v6" stroke="#717171" stroke-width="2"/><path d="M${x - 14} ${t + 66} L${x - 6} ${t + 58} H${x + 6} L${x + 14} ${t + 66} L${x + 10} ${t + 72} L${x + 8} ${t + 70} V${t + 112} H${x - 8} V${t + 70} L${x - 10} ${t + 72} Z" fill="${c}"/>`;
    });
    rack += `<rect x="830" y="${b - 38}" width="104" height="22" rx="6" fill="#fff" stroke="#DEDFE1" stroke-width="2"/>`;
    s += hot('rack', rack, [814, t + 46, 138, ROOM_H - 60]);
    s += hot('shop',
      `<rect x="996" y="${t + 34}" width="92" height="30" rx="15" fill="#C1FF05"/><text x="1042" y="${t + 54}" text-anchor="middle" font-family="Onest, Arial, sans-serif" font-size="14" font-weight="600" fill="#222">Магазин</text>` +
      `<rect x="978" y="${b - 72}" width="128" height="58" rx="10" fill="#fff" stroke="#DEDFE1" stroke-width="2"/><rect x="972" y="${b - 80}" width="140" height="12" rx="6" fill="#222"/>` +
      `<rect x="992" y="${b - 104}" width="30" height="24" rx="4" fill="#C1FF05"/><path d="M1007 ${b - 104} V${b - 80} M992 ${b - 93} H1022" stroke="#9E6FC3" stroke-width="4"/>` +
      `<rect x="1034" y="${b - 98}" width="24" height="18" rx="4" fill="#9E6FC3"/><path d="M1046 ${b - 98} V${b - 80}" stroke="#C1FF05" stroke-width="3"/>` +
      `<rect x="1068" y="${b - 110}" width="26" height="30" rx="4" fill="#80C0FA"/>`,
      [972, t + 30, 140, ROOM_H - 44]);
    return s;
  }

  function team() {
    const t = top(1), b = SURF[1];
    let s = room(1, 'l', '#F5FFD9', '#E5EEC6');
    let board = `<rect x="110" y="${t + 22}" width="196" height="104" rx="10" fill="#fff" stroke="#DEDFE1" stroke-width="3"/>` +
      `<text x="126" y="${t + 46}" font-family="Onest, Arial, sans-serif" font-size="15" font-weight="700" fill="#222">Спасибо!</text>`;
    [['#C1FF05', 124, 58], ['#D9C6EC', 174, 56], ['#BFE0FC', 226, 60], ['#C1FF05', 270, 54], ['#FFE3C7', 150, 90], ['#D9C6EC', 204, 92], ['#C1FF05', 252, 94]].forEach(([c, x, y]) => {
      board += `<rect x="${x}" y="${t + y}" width="34" height="28" rx="3" fill="${c}"/><path d="M${x + 6} ${t + y + 9} h20 M${x + 6} ${t + y + 16} h14" stroke="#222" stroke-width="2" opacity=".35" stroke-linecap="round"/>`;
    });
    s += hot('board', board, [110, t + 22, 196, 104]);
    s += `<rect x="200" y="${b - 66}" width="270" height="12" rx="6" fill="#222"/><path d="M216 ${b - 54} V${b - 16} M454 ${b - 54} V${b - 16}" stroke="#222" stroke-width="6"/>` +
      `<rect x="232" y="${b - 82}" width="38" height="16" rx="3" fill="#D9DCE0"/><rect x="380" y="${b - 82}" width="38" height="16" rx="3" fill="#D9DCE0"/>` +
      `<rect x="296" y="${b - 80}" width="14" height="14" rx="3" fill="#fff" stroke="#222" stroke-width="2"/><rect x="430" y="${b - 80}" width="14" height="14" rx="3" fill="#C1FF05" stroke="#222" stroke-width="2"/>`;
    s += `<rect x="384" y="${t + 48}" width="132" height="64" rx="8" fill="#DCEFFF" stroke="#fff" stroke-width="6"/><path d="M450 ${t + 48} V${t + 112} M384 ${t + 80} H516" stroke="#fff" stroke-width="4"/>` +
      `<path d="M396 ${t + 104} q14 -14 30 -4 q12 -12 26 -2" stroke="#BFD9F0" stroke-width="3" fill="none"/>`;
    return s;
  }

  function gallery() {
    const t = top(1), b = SURF[1];
    let s = room(1, 'r', '#FFFFFF', '#EDE3D6');
    let frames = '';
    [['anna', 676, 'learning'], ['dmitry', 784, 'result'], ['kamila', 892, 'enjoyment']].forEach(([id, x, cat]) => {
      const p = OM.person(id);
      const bd = OM.avatar.BACKDROPS[p.prof.backdrop];
      frames += `<rect x="${x}" y="${t + 46}" width="84" height="98" rx="6" fill="#222"/><rect x="${x + 6}" y="${t + 52}" width="72" height="72" rx="3" fill="${bd.c1}"/>` +
        `<svg x="${x + 6}" y="${t + 52}" width="72" height="72" viewBox="28 24 144 144">${OM.avatar.svg(p.av, { view: 'bust' }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>` +
        `<rect x="${x + 6}" y="${t + 128}" width="72" height="10" rx="2" fill="${D.cats[cat].color}"/>`;
    });
    s += hot('frames', frames, [676, t + 46, 300, 98]);
    s += hot('trophy',
      `<rect x="1016" y="${b - 66}" width="58" height="50" rx="4" fill="#222"/><text x="1045" y="${b - 36}" text-anchor="middle" font-family="Onest, Arial, sans-serif" font-size="9" font-weight="600" fill="#C1FF05">ВЫБОР</text><text x="1045" y="${b - 25}" text-anchor="middle" font-family="Onest, Arial, sans-serif" font-size="9" font-weight="600" fill="#C1FF05">КОЛЛЕГ</text>` +
      `<path d="M1030 ${b - 112} h30 v14 a15 15 0 0 1 -30 0 Z" fill="#C1FF05" stroke="#222" stroke-width="2.5"/><path d="M1030 ${b - 106} h-8 a7 7 0 0 0 9 9 M1060 ${b - 106} h8 a7 7 0 0 1 -9 9" fill="none" stroke="#222" stroke-width="2.5"/><path d="M1045 ${b - 83} v10 M1035 ${b - 70} h20" stroke="#222" stroke-width="4"/>`,
      [1012, b - 116, 66, 100]);
    s += `<rect x="736" y="${b - 44}" width="150" height="12" rx="6" fill="#C9CDD3"/><path d="M748 ${b - 32} V${b - 16} M874 ${b - 32} V${b - 16}" stroke="#A2A7AE" stroke-width="5"/>`;
    return s;
  }

  function academy() {
    const t = top(2), b = SURF[2];
    let s = room(2, 'l', '#E3F2FC', '#CFE2F2');
    let shelf = `<rect x="100" y="${t + 22}" width="122" height="${ROOM_H - 38}" rx="6" fill="#fff" stroke="#BFD6EA" stroke-width="3"/>`;
    const colors = ['#C1FF05', '#9E6FC3', '#80C0FA', '#2E2E30', '#FF9F5A', '#86DDB6'];
    [t + 32, t + 78, t + 124].forEach((y, r) => {
      shelf += `<path d="M104 ${y + 40} H218" stroke="#BFD6EA" stroke-width="3"/>`;
      for (let i = 0; i < 7; i++) {
        const h = 26 + ((i * 7 + r * 5) % 12);
        shelf += `<rect x="${110 + i * 15}" y="${y + 40 - h}" width="11" height="${h}" rx="2" fill="${colors[(i + r) % colors.length]}"/>`;
      }
    });
    s += hot('shelf', shelf, [100, t + 22, 122, ROOM_H - 38]);
    s += hot('screen',
      `<rect x="262" y="${t + 22}" width="190" height="104" rx="10" fill="#222"/><text x="282" y="${t + 52}" font-family="Onest, Arial, sans-serif" font-size="16" font-weight="700" fill="#C1FF05">Академия ОТП</text>` +
      `<path d="M282 ${t + 102} L318 ${t + 84} L350 ${t + 92} L388 ${t + 70} L430 ${t + 76}" fill="none" stroke="#80C0FA" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="352" y="${t + 126}" width="10" height="24" fill="#222"/>`,
      [262, t + 22, 190, 128]);
    s += `<rect x="290" y="${b - 44}" width="40" height="8" rx="4" fill="#2E2E30"/><path d="M296 ${b - 36} V${b - 16} M324 ${b - 36} V${b - 16}" stroke="#2E2E30" stroke-width="4"/>` +
      `<rect x="380" y="${b - 44}" width="40" height="8" rx="4" fill="#2E2E30"/><path d="M386 ${b - 36} V${b - 16} M414 ${b - 36} V${b - 16}" stroke="#2E2E30" stroke-width="4"/>`;
    return s;
  }

  function lab() {
    const t = top(2), b = SURF[2];
    let s = room(2, 'r', '#E6F7EF', '#CDEBDD');
    let board = `<rect x="676" y="${t + 22}" width="228" height="112" rx="10" fill="#fff" stroke="#BFE3D2" stroke-width="3"/>`;
    ['Идеи', 'В работе', 'Внедрено'].forEach((n, i) => {
      const x = 688 + i * 72;
      board += `<text x="${x}" y="${t + 44}" font-family="Onest, Arial, sans-serif" font-size="11" font-weight="600" fill="#717171">${n}</text>`;
      const cnt = [3, 2, 2][i];
      for (let j = 0; j < cnt; j++) board += `<rect x="${x}" y="${t + 52 + j * 26}" width="62" height="20" rx="4" fill="${['#FFF1DC', '#E3F2FC', '#EEFFBF'][i]}" stroke="${['#FFD3A1', '#BFE0FC', '#C1FF05'][i]}" stroke-width="1.5"/>`;
    });
    s += hot('ideas', board, [676, t + 22, 228, 112]);
    s += `<path d="M1085 ${t} V${t + 52}" stroke="#222" stroke-width="2"/><circle cx="1085" cy="${t + 68}" r="17" fill="#C1FF05"/><circle cx="1085" cy="${t + 68}" r="30" fill="#C1FF05" opacity=".25"/><rect x="1077" y="${t + 46}" width="16" height="8" rx="2" fill="#222"/>`;
    s += `<rect x="924" y="${b - 66}" width="186" height="12" rx="6" fill="#222"/><path d="M936 ${b - 54} V${b - 16} M1098 ${b - 54} V${b - 16}" stroke="#222" stroke-width="6"/>` +
      `<rect x="1040" y="${b - 104}" width="44" height="38" rx="5" fill="#fff" stroke="#222" stroke-width="2.5"/><rect x="1050" y="${b - 86}" width="24" height="12" rx="2" fill="#9E6FC3"/>` + plant(956, b - 66, 0.55);
    return s;
  }

  const LABEL_POS = { reception: 92, wardrobe: 812, team: 330, gallery: 656, academy: 452, lab: 918 };
  function labels(visited) {
    let s = '';
    D.rooms.forEach((r) => {
      const [f] = ZONE_POS[r.id];
      const on = visited.includes(r.id);
      const w = 24 + r.name.length * 7.4;
      const lx = LABEL_POS[r.id];
      const ly = top(f) + 12;
      s += `<g class="room-label" data-zone="${r.id}"><rect x="${lx}" y="${ly}" width="${w + (on ? 22 : 0)}" height="26" rx="13" fill="#fff" opacity=".95"/>` +
        `<text x="${lx + 12}" y="${ly + 17.5}" font-family="Onest, Arial, sans-serif" font-size="13" font-weight="600" fill="#222">${r.name}</text>` +
        (on ? `<g class="stamp" transform="translate(${lx + w + 8} ${ly + 13})"><circle r="9" fill="#222"/><path d="M-4 0 l2.6 2.6 L4.2 -3" stroke="#C1FF05" stroke-width="2" fill="none" stroke-linecap="round"/></g>` : '') +
        `</g>`;
    });
    return s;
  }

  function avatarNested(av, w, h, cls) {
    const inner = OM.avatar.svg(av, { view: 'full' }).replace(/^<svg[^>]*>|<\/svg>$/g, '');
    return `<svg class="${cls || ''}" width="${w}" height="${h}" viewBox="0 0 200 320" overflow="visible">${inner}</svg>`;
  }

  function npcs() {
    let s = '';
    Object.keys(NPC).forEach((zone) => {
      const f = floorOf(zone);
      NPC[zone].forEach(([id, x], i) => {
        if (OM.isMe(id)) return;
        const p = OM.person(id);
        if (!p) return;
        const y = SURF[f] - AV_H - 2;
        const name = OM.esc(p.name.split(' ')[0]);
        const tw = 16 + name.length * 8;
        s += `<g class="npc idle" data-npc="${id}" transform="translate(${x - AV_W / 2} ${y})" style="--d:${i * 0.4}s">` +
          `<rect x="-6" y="0" width="${AV_W + 12}" height="${AV_H}" fill="transparent"/>` +
          avatarNested(p.av, AV_W, AV_H) +
          `<g class="tag"><rect x="${AV_W / 2 - tw / 2}" y="-26" width="${tw}" height="22" rx="11" fill="#222"/><text x="${AV_W / 2}" y="-11" text-anchor="middle" font-family="Onest, Arial, sans-serif" font-size="12" font-weight="500" fill="#fff">${name}</text></g>` +
          `</g>`;
      });
    });
    return s;
  }

  function gifts(pending) {
    return pending.map((p) => {
      const room = p.room || 'team';
      const f = floorOf(room);
      const x = GIFT_X[room] || 300;
      const y = SURF[f] - 18;
      const bow = p.cur === 'ru' ? '#9E6FC3' : '#222';
      return `<g class="gift" data-gift="${p.id}" transform="translate(${x} ${y})"><g class="gift-bob">` +
        `<ellipse cx="0" cy="14" rx="20" ry="4" fill="#000" opacity=".1"/><circle cx="0" cy="-12" r="30" fill="#C1FF05" opacity=".22"/>` +
        `<rect x="-17" y="-22" width="34" height="30" rx="5" fill="#C1FF05" stroke="#222" stroke-width="2.5"/><rect x="-20" y="-28" width="40" height="10" rx="4" fill="#C1FF05" stroke="#222" stroke-width="2.5"/>` +
        `<path d="M0 -28 V8" stroke="${bow}" stroke-width="5"/><path d="M0 -28 C-10 -40 -18 -32 -8 -28 M0 -28 C10 -40 18 -32 8 -28" stroke="${bow}" stroke-width="3.5" fill="none"/>` +
        `</g></g>`;
    }).join('');
  }

  // ---------- класс сцены ----------
  class Office {
    constructor(stage, opts) {
      this.stage = stage;
      this.opts = opts || {};
      const last = OM.officePos || { floor: 0, x: 360 };
      this.p = { floor: last.floor, x: last.x, y: SURF[last.floor], dir: 1, ride: null };
      this.pet = { x: last.x - 50, dir: 1 };
      this.path = [];
      this.keys = {};
      this.zone = zoneAt(this.p.floor, this.p.x);
      this.render();
      this.bind();
      this.last = 0;
      this.tick = this.tick.bind(this);
      this.raf = requestAnimationFrame(this.tick);
    }

    render() {
      const s = OM.state;
      const npcLayer = npcs();
      const av = s.av;
      const petMarkup = av.pet && av.pet !== 'none' ? OM.avatar.pet(av.pet, av.petColor, { shadow: true }).replace('<svg ', '<svg width="50" height="42" ') : '';
      this.stage.innerHTML = `<svg class="office-svg" viewBox="0 0 ${W} ${H}" role="application" aria-label="ОТП Офис">
        ${sky()}${shell()}
        ${reception()}${wardrobe()}${team()}${gallery()}${academy()}${lab()}
        <g class="cabin" id="of-cabin" transform="translate(0 ${SURF[this.p.floor] - SURF[0]})">
          <rect x="566" y="${SURF[0] - 180}" width="68" height="176" rx="8" fill="#F3F4F6"/><rect x="566" y="${SURF[0] - 180}" width="68" height="8" rx="4" fill="#C1FF05"/>
          <path d="M572 ${SURF[0] - 90} H628" stroke="#C9CDD3" stroke-width="3" stroke-linecap="round"/><rect x="566" y="${SURF[0] - 16}" width="68" height="12" fill="#DADDE1"/>
        </g>
        <g id="of-floors">${[0, 1, 2].map((f) => `<g transform="translate(${EX} ${top(f) - 2})"><rect x="-15" y="-11" width="30" height="16" rx="8" fill="#222"/><text y="1.5" text-anchor="middle" font-family="Onest, Arial, sans-serif" font-size="11" font-weight="600" fill="#C1FF05">${f + 1} эт.</text></g>`).join('')}</g>
        <g id="of-target" style="display:none"><ellipse class="tgt-ring" cx="0" cy="0" rx="24" ry="7" fill="none" stroke="#C1FF05" stroke-width="4"/><ellipse cx="0" cy="0" rx="12" ry="3.5" fill="#222" opacity=".25"/>
          <path class="tgt-pin" d="M0 -6 C0 -6 -15 -17 -15 -27 C-15 -34 -9 -41 0 -41 C9 -41 15 -34 15 -27 C15 -17 0 -6 0 -6 Z" fill="#C1FF05" stroke="#222" stroke-width="2.5"/><circle cx="0" cy="-27" r="5" fill="#222"/></g>
        <g id="of-labels">${labels(s.visited)}</g>
        <g id="of-npcs">${npcLayer}</g>
        <g id="of-gifts">${gifts(s.pending)}</g>
        <g id="of-pet">${petMarkup}</g>
        <g id="of-player"><g class="pl-body">${avatarNested(av, AV_W, AV_H)}</g>
          <g class="me-tag"><rect x="${AV_W / 2 - 17}" y="-30" width="34" height="22" rx="11" fill="#C1FF05" stroke="#222" stroke-width="2"/><text x="${AV_W / 2}" y="-14.5" text-anchor="middle" font-family="Onest, Arial, sans-serif" font-size="12" font-weight="700" fill="#222">Вы</text></g>
        </g>
      </svg>`;
      this.svg = this.stage.querySelector('svg');
      this.elPlayer = this.svg.querySelector('#of-player');
      this.elBody = this.svg.querySelector('#of-player .pl-body');
      this.elPet = this.svg.querySelector('#of-pet');
      this.elCabin = this.svg.querySelector('#of-cabin');
      this.elTarget = this.svg.querySelector('#of-target');
      this.place();
    }

    // Метка цели на полу и подпись «Идём к…», чтобы было видно, что клик сработал
    mark(t) {
      if (!t) {
        this.elTarget.style.display = 'none';
        if (this.opts.onTarget) this.opts.onTarget(null);
        return;
      }
      this.elTarget.setAttribute('transform', `translate(${t.x} ${SURF[t.floor] - 4})`);
      this.elTarget.style.display = '';
      const z = zoneAt(t.floor, t.x);
      const label = t.label || (z ? D.rooms.find((r) => r.id === z).name : 'Лифт');
      if (this.opts.onTarget) this.opts.onTarget(label);
    }

    refresh() {
      const s = OM.state;
      const g = this.svg.querySelector('#of-gifts');
      if (g) g.innerHTML = gifts(s.pending);
      const l = this.svg.querySelector('#of-labels');
      if (l) l.innerHTML = labels(s.visited);
    }

    bind() {
      this.onClick = (e) => {
        const npc = e.target.closest('[data-npc]');
        const hotEl = e.target.closest('[data-hot]');
        const gift = e.target.closest('[data-gift]');
        if (gift) {
          const p = OM.state.pending.find((x) => x.id === gift.dataset.gift);
          if (p) this.goTo({ floor: floorOf(p.room || 'team'), x: GIFT_X[p.room || 'team'], kind: 'gift', id: p.id });
        } else if (npc) {
          const id = npc.dataset.npc;
          const z = Object.keys(NPC).find((k) => NPC[k].some((n) => n[0] === id));
          const x = NPC[z].find((n) => n[0] === id)[1];
          this.goTo({ floor: floorOf(z), x: x + (x > this.p.x ? -52 : 52), kind: 'npc', id });
        } else if (hotEl) {
          const h = HOTS.find((x) => x.id === hotEl.dataset.hot);
          this.goTo({ floor: floorOf(h.zone), x: h.x, kind: 'hot', id: h.id, act: h.act, label: h.label });
        } else {
          const pt = this.toSvg(e);
          const f = [0, 1, 2].find((k) => pt.y >= top(k) && pt.y <= SURF[k] + 6);
          if (f != null && pt.x >= LX[0] && pt.x <= RX[1]) this.goTo({ floor: f, x: pt.x, kind: 'walk' });
        }
      };
      this.svg.addEventListener('click', this.onClick);
      this.onKeyDown = (e) => {
        if (this.blocked(e)) return;
        const k = e.code;
        if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(k)) { this.keys[k] = true; this.path = []; if (this.target) { this.target = null; this.mark(null); } e.preventDefault(); }
        if (['ArrowUp', 'KeyW'].includes(k)) { e.preventDefault(); this.ride(this.p.floor + 1); }
        if (['ArrowDown', 'KeyS'].includes(k)) { e.preventDefault(); this.ride(this.p.floor - 1); }
        if (['KeyE', 'Enter'].includes(k)) { e.preventDefault(); this.interact(); }
      };
      this.onKeyUp = (e) => { delete this.keys[e.code]; };
      window.addEventListener('keydown', this.onKeyDown);
      window.addEventListener('keyup', this.onKeyUp);
    }

    blocked(e) {
      const t = e.target;
      return (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) || document.querySelector('.modal-overlay');
    }

    toSvg(e) {
      const pt = this.svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(this.svg.getScreenCTM().inverse());
    }

    // Маршрут: по этажу до лифта, лифт, по этажу до цели
    goTo(target) {
      if (this.p.ride) return;
      target.x = Math.max(110, Math.min(1090, target.x));
      this.path = [];
      if (target.floor !== this.p.floor) {
        this.path.push({ type: 'walk', x: EX });
        this.path.push({ type: 'ride', floor: target.floor });
      }
      this.path.push({ type: 'walk', x: target.x });
      this.target = target;
      this.mark(target);
    }

    ride(floor) {
      if (floor < 0 || floor > 2 || this.p.ride) return;
      this.goTo({ floor, x: EX, kind: 'walk' });
    }

    interact() {
      const n = this.near;
      if (!n) return;
      this.arrive(n);
    }

    arrive(t) {
      if (!t || t.kind === 'walk') return;
      if (this.opts.onArrive) this.opts.onArrive(t);
    }

    nearest() {
      const f = this.p.floor, x = this.p.x;
      let best = null, bd = 70;
      HOTS.forEach((h) => {
        if (floorOf(h.zone) !== f) return;
        const d = Math.abs(h.x - x);
        if (d < bd) { bd = d; best = { kind: 'hot', id: h.id, act: h.act, label: h.label, floor: f, x: h.x }; }
      });
      OM.state.pending.forEach((p) => {
        const room = p.room || 'team';
        if (floorOf(room) !== f) return;
        const d = Math.abs(GIFT_X[room] - x);
        if (d < bd + 10) { bd = d; best = { kind: 'gift', id: p.id, label: 'Подарок: ваша награда', floor: f, x: GIFT_X[room] }; }
      });
      Object.keys(NPC).forEach((z) => {
        if (floorOf(z) !== f) return;
        NPC[z].forEach(([id, nx]) => {
          if (OM.isMe(id)) return;
          const d = Math.abs(nx - x);
          if (d < Math.min(bd, 58)) { bd = d; best = { kind: 'npc', id, label: OM.person(id).name, floor: f, x: nx }; }
        });
      });
      return best;
    }

    tick(ts) {
      const dt = this.last ? Math.min(0.05, (ts - this.last) / 1000) : 0.016;
      this.last = ts;
      const p = this.p;
      let moving = false;

      if (p.ride) {
        const r = p.ride;
        r.t = Math.min(1, r.t + dt / r.dur);
        const e = r.t < 0.5 ? 2 * r.t * r.t : 1 - Math.pow(-2 * r.t + 2, 2) / 2;
        p.y = SURF[r.from] + (SURF[r.to] - SURF[r.from]) * e;
        if (r.t >= 1) { p.floor = r.to; p.y = SURF[r.to]; p.ride = null; this.path.shift(); }
      } else if (this.keys.ArrowLeft || this.keys.KeyA || this.keys.ArrowRight || this.keys.KeyD) {
        const d = this.keys.ArrowLeft || this.keys.KeyA ? -1 : 1;
        p.x = Math.max(110, Math.min(1090, p.x + d * SPEED * dt));
        p.dir = d;
        moving = true;
      } else if (this.path.length) {
        const step = this.path[0];
        if (step.type === 'walk') {
          const d = step.x - p.x;
          if (Math.abs(d) < 3) {
            p.x = step.x;
            this.path.shift();
            if (!this.path.length && this.target) {
              const t = this.target;
              this.target = null;
              this.mark(null);
              if (t.kind === 'walk') { if (this.opts.onStop) this.opts.onStop(this.zone); } else this.arrive(t);
            }
          } else {
            p.dir = Math.sign(d);
            p.x += p.dir * Math.min(Math.abs(d), SPEED * dt);
            moving = true;
          }
        } else if (step.type === 'ride') {
          if (step.floor === p.floor) this.path.shift();
          else p.ride = { from: p.floor, to: step.floor, t: 0, dur: 0.55 + 0.35 * Math.abs(step.floor - p.floor) };
        }
      }

      // зона
      if (!p.ride) {
        const z = zoneAt(p.floor, p.x);
        if (z && z !== this.zone) {
          this.zone = z;
          if (this.opts.onZone) this.opts.onZone(z);
        }
      }
      // подсказка «рядом»
      const n = p.ride || moving ? null : this.nearest();
      const key = n ? n.kind + n.id : '';
      if (key !== this.nearKey) {
        this.nearKey = key;
        this.near = n;
        this.svg.querySelectorAll('.hot.near').forEach((el) => el.classList.remove('near'));
        if (n && n.kind === 'hot') { const el = this.svg.querySelector(`[data-hot="${n.id}"]`); if (el) el.classList.add('near'); }
        if (this.opts.onNear) this.opts.onNear(n);
      }

      // питомец догоняет
      const want = p.x - p.dir * 52;
      const pd = want - this.pet.x;
      if (Math.abs(pd) > 2) { this.pet.x += pd * Math.min(1, dt * 4.5); this.pet.dir = Math.sign(pd) || this.pet.dir; }
      this.moving = moving || !!p.ride;
      this.place();
      OM.officePos = { floor: p.floor, x: p.x };
      this.raf = requestAnimationFrame(this.tick);
    }

    place() {
      const p = this.p;
      this.elPlayer.setAttribute('transform', `translate(${(p.x - AV_W / 2).toFixed(1)} ${(p.y - AV_H - 2).toFixed(1)})`);
      this.elBody.classList.toggle('walking', !!this.moving && !p.ride);
      this.elBody.classList.toggle('idle', !this.moving);
      this.elCabin.setAttribute('transform', `translate(0 ${(p.y - SURF[0]).toFixed(1)})`);
      const petY = p.y - 40;
      const flip = this.pet.dir < 0 ? ` translate(50 0) scale(-1 1)` : '';
      this.elPet.setAttribute('transform', `translate(${(this.pet.x - 25).toFixed(1)} ${petY.toFixed(1)})${flip}`);
      // На узком экране сцена шире окна — камера следует за аватаром
      const st = this.stage;
      if (st.scrollWidth > st.clientWidth + 4 && (this.moving || !this.followed)) {
        this.followed = true;
        st.scrollLeft = (p.x / W) * st.scrollWidth - st.clientWidth / 2;
      }
    }

    destroy() {
      cancelAnimationFrame(this.raf);
      window.removeEventListener('keydown', this.onKeyDown);
      window.removeEventListener('keyup', this.onKeyUp);
      if (this.svg) this.svg.removeEventListener('click', this.onClick);
    }
  }

  Office.HOTS = HOTS;
  Office.zoneFloor = floorOf;
  Office.zoneX = (z) => { const [, side] = ZONE_POS[z]; return side === 'l' ? 330 : 870; };
  OM.Office = Office;
})();
