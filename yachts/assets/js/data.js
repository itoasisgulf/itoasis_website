// All content on this demo is invented: company, yachts, builders, prices and reviews.
(function () {
  const BRAND = { name: 'Lazward Yachts', ar: 'لازورد لليخوت', phone: '+971 4 000 0000', wa: '97140000000', email: 'hello@lazward.example' };

  // type: sport | classic | fly | super
  const YACHTS = [
    { id: 'najma-52', name: 'Najma 52', ar: 'نجمة 52', type: 'sport', ft: 52, m: 16, beam: 3.7, guests: 12, cabins: 2, crew: 2, rate: 1200, minH: 2, year: 2023, builder: 'Vellaro Cantieri', knots: 38 },
    { id: 'dana-55', name: 'Dana 55', ar: 'دانة 55', type: 'sport', ft: 55, m: 17, beam: 5.1, guests: 12, cabins: 2, crew: 2, rate: 1500, minH: 2, year: 2023, builder: 'Vellaro Cantieri', knots: 30 },
    { id: 'zephyra-58', name: 'Zephyra 58', ar: 'زفيرا 58', type: 'classic', ft: 58, m: 17.6, beam: 5.6, guests: 16, cabins: 3, crew: 3, rate: 1900, minH: 2, year: 2021, builder: 'Harrow & Tide', knots: 16 },
    { id: 'mahara-60', name: 'Mahara 60', ar: 'محارة 60', type: 'sport', ft: 60, m: 18, beam: 5.7, guests: 14, cabins: 2, crew: 2, rate: 1700, minH: 2, year: 2025, builder: 'Vellaro Cantieri', knots: 36 },
    { id: 'sirocco-62', name: 'Sirocco 62', ar: 'سيروكو 62', type: 'sport', ft: 62, m: 19, beam: 5.8, guests: 15, cabins: 3, crew: 2, rate: 1800, minH: 2, year: 2024, builder: 'Vellaro Cantieri', knots: 34 },
    { id: 'layali-75', name: 'Layali 75', ar: 'ليالي 75', type: 'fly', ft: 75, m: 23, beam: 6.6, guests: 20, cabins: 3, crew: 3, rate: 2600, minH: 2, year: 2022, builder: 'Norvik Marine', knots: 26 },
    { id: 'rimal-85', name: 'Rimal 85', ar: 'رمال 85', type: 'fly', ft: 85, m: 26, beam: 5.7, guests: 25, cabins: 4, crew: 4, rate: 3400, minH: 3, year: 2021, builder: 'Norvik Marine', knots: 24 },
    { id: 'falak-95', name: 'Falak 95', ar: 'فلك 95', type: 'fly', ft: 95, m: 29, beam: 7.9, guests: 30, cabins: 4, crew: 5, rate: 4500, minH: 3, year: 2023, builder: 'Astoria Hull Works', knots: 23 },
    { id: 'aurelia-130', name: 'Aurelia 130', ar: 'أوريليا 130', type: 'super', ft: 130, m: 40, beam: 8.1, guests: 55, cabins: 5, crew: 8, rate: 9500, minH: 4, year: 2024, builder: 'Khaleej Custom Yachts', knots: 17 },
    { id: 'sultana-164', name: 'Sultana 164', ar: 'سلطانة 164', type: 'super', ft: 164, m: 50, beam: 10.1, guests: 80, cabins: 6, crew: 11, rate: 16000, minH: 4, year: 2025, builder: 'Khaleej Custom Yachts', knots: 16 },
  ];
  YACHTS.forEach((y) => { y.sleeps = y.cabins * 2; });

  // Deck by deck plan. Used by the 3D model and by the deck panel, so both always agree.
  // room: k = kind, g = guests it holds, z = where it sits (in | aft | fore)
  function deckPlan(y) {
    const decks = [];
    const cab = [];
    const names = ['master', 'vip', 'twin', 'double', 'twin', 'double'];
    for (let i = 0; i < y.cabins; i++) cab.push(names[i]);
    const order = cab.slice(2).concat(cab[0] ? ['master'] : [], cab[1] ? ['vip'] : []);
    const lower = [{ k: y.type === 'super' ? 'beach' : 'engine', g: y.type === 'super' ? 8 : 0 }, { k: 'crew', g: y.crew }]
      .concat(order.map((k) => ({ k, g: 2 })));
    decks.push({ key: 'lower', rooms: lower, cap: y.sleeps, capKind: 'sleeps' });
    const seat = (f) => Math.max(4, Math.round(y.guests * f / 2) * 2);
    if (y.type === 'sport') {
      decks.push({ key: 'main', rooms: [{ k: 'aft', g: seat(0.5), z: 'aft' }, { k: 'salon', g: seat(0.35) }, { k: 'helm', g: 2 }, { k: 'sunpad', g: 4, z: 'fore' }], cap: y.guests, capKind: 'guests' });
    } else {
      decks.push({ key: 'main', rooms: [{ k: 'aft', g: seat(0.3), z: 'aft' }, { k: 'salon', g: seat(0.3) }, { k: 'dining', g: seat(y.type === 'super' ? 0.3 : 0.4) }, { k: 'galley', g: 0 }, { k: 'sunpad', g: 6, z: 'fore' }], cap: Math.round(y.guests * 0.6), capKind: 'guests' });
      if (y.type === 'super') {
        decks.push({ key: 'upper', rooms: [{ k: 'lounge', g: seat(0.25), z: 'aft' }, { k: 'bar', g: 6 }, { k: 'sky', g: seat(0.25) }, { k: 'helm', g: 3 }], cap: Math.round(y.guests * 0.45), capKind: 'guests' });
        if (y.m >= 45) decks.push({ key: 'bridge', rooms: [{ k: 'dining', g: seat(0.2), z: 'aft' }, { k: 'owner', g: 2 }, { k: 'cinema', g: 10 }], cap: Math.round(y.guests * 0.3), capKind: 'guests' });
        decks.push({ key: 'sun', rooms: [{ k: 'sunbeds', g: 8 }, { k: 'jacuzzi', g: 6 }, { k: 'bar', g: 6 }, { k: 'dj', g: 0 }], cap: Math.round(y.guests * 0.4), capKind: 'guests' });
      } else {
        decks.push({ key: 'fly', rooms: [{ k: 'lounge', g: seat(0.35) }, { k: 'bar', g: 4 }, { k: 'helm', g: 2 }].concat(y.m >= 26 ? [{ k: 'jacuzzi', g: 4 }] : []), cap: Math.round(y.guests * 0.5), capKind: 'guests' });
      }
    }
    // two yachts carry their front sun deck one level higher, as on the real model
    if (y.id === 'falak-95') { const s = decks[1].rooms.pop(); decks[2].rooms.push(s); }
    if (y.id === 'aurelia-130') { const s = decks[1].rooms.pop(); decks[2].rooms.push(s, { k: 'jacuzzi', g: 6 }); decks[3].rooms.splice(1, 1); }
    // what a deck holds is the sum of its rooms, never more than the yacht may carry
    decks.forEach((d) => { if (d.capKind === 'guests') d.cap = Math.min(y.guests, d.rooms.reduce((s, r) => s + r.g, 0)); });
    return decks;
  }

  const EXTRAS = [
    { id: 'chef', price: 220, per: 'guest', icon: 'chef' },
    { id: 'jetski', price: 650, per: 'unit', max: 4, icon: 'jet' },
    { id: 'dj', price: 1500, per: 'trip', icon: 'dj' },
    { id: 'flowers', price: 950, per: 'trip', icon: 'flower' },
    { id: 'photo', price: 1200, per: 'trip', icon: 'cam' },
    { id: 'drone', price: 1400, per: 'trip', icon: 'drone' },
    { id: 'oud', price: 1100, per: 'trip', icon: 'oud' },
    { id: 'cake', price: 450, per: 'trip', icon: 'cake' },
  ];

  // Routes on the hand-drawn coast map (map.js holds the drawing).
  const ROUTES = [
    { id: 'marina', minH: 1, fee: 0, nm: 6 },
    { id: 'palm', minH: 2, fee: 0, nm: 14 },
    { id: 'burj', minH: 3, fee: 0, nm: 22 },
    { id: 'world', minH: 5, fee: 1500, nm: 38 },
  ];

  const SALE = [
    { id: 'najma-52', price: 4200000, hours: 310, berth: 'be_harbour' },
    { id: 'rimal-85', price: 14500000, hours: 620, berth: 'be_marina' },
    { id: 'falak-95', price: 22500000, hours: 480, berth: 'be_rashid' },
  ];

  const OCCASIONS = ['birthday', 'proposal', 'corporate', 'sunset', 'family', 'wedding'];

  const RULES = { vat: 0.05, deposit: 0.3, weekend: 0.1, maxHours: 12 };

  // Price of a booking. One place, so every screen shows the same number.
  function quote(b) {
    const y = YACHTS.find((x) => x.id === b.yacht) || YACHTS[0];
    const r = ROUTES.find((x) => x.id === b.route);
    const hours = Math.max(y.minH, Math.min(RULES.maxHours, b.hours || y.minH));
    const guests = Math.max(1, Math.min(y.guests, b.guests || 1));
    const lines = [];
    const charter = y.rate * hours;
    lines.push({ k: 'charter', amount: charter, note: hours });
    let wk = 0;
    if (b.date) { const d = new Date(b.date + 'T12:00:00').getDay(); if (d === 5 || d === 6 || d === 0) wk = Math.round(charter * RULES.weekend); }
    if (wk) lines.push({ k: 'weekend', amount: wk });
    if (r && r.fee) lines.push({ k: 'routefee', amount: r.fee });
    const ex = b.extras || {};
    EXTRAS.forEach((e) => {
      const q = ex[e.id] || 0; if (!q) return;
      const amount = e.per === 'guest' ? e.price * guests : e.per === 'unit' ? e.price * q : e.price;
      lines.push({ k: 'x_' + e.id, amount, extra: e, qty: e.per === 'guest' ? guests : q });
    });
    const sub = lines.reduce((s, l) => s + l.amount, 0);
    const vat = Math.round(sub * RULES.vat);
    const total = sub + vat;
    return { y, hours, guests, lines, sub, vat, total, deposit: Math.round(total * RULES.deposit) };
  }

  window.LZ = { BRAND, YACHTS, EXTRAS, ROUTES, SALE, OCCASIONS, RULES, deckPlan, quote, yacht: (id) => YACHTS.find((y) => y.id === id) };
})();
