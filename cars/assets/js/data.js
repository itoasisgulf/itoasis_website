// Orvane demo data. The dealer is invented. The cars are real models named in
// plain text; prices, mileage, stock and equipment are samples, not offers.
window.OV = window.OV || {};
OV.PHONE = '+971 4 000 0000';
// m3 = 3D model file, len = length in metres, tall = sits higher in the picture
OV.CARS = [
  { id: 'lamborghini-huracan', m3: 'huracan', len: 4.46, make: 'Lamborghini', model: 'Huracán LP 610-4', short: 'Huracán', year: 2015, body: 'coupe', paint: 'ember', price: 745000, km: 14200, hp: 610, nm: 560, s: 3.2, top: 325, eng: 'v10na', cyl: 10, snd: 'v10', drive: 'awd', seats: 2, status: 'show', feat: ['f_lift', 'f_ceramic', 'f_carbon', 'f_seats', 'f_audio', 'f_ppf'] },
  { id: 'porsche-911-turbo-s', m3: 'turbos', len: 4.54, make: 'Porsche', model: '911 Turbo S', short: '911', year: 2020, body: 'coupe', paint: 'pearl', price: 890000, km: 9600, hp: 650, nm: 800, s: 2.7, top: 330, eng: 'f6tt', cyl: 6, snd: 'f6', drive: 'awd', seats: 4, status: 'show', feat: ['f_ceramic', 'f_lift', 'f_audio', 'f_seats', 'f_night', 'f_ppf'] },
  { id: 'aston-martin-db4', m3: 'db4', len: 4.48, make: 'Aston Martin', model: 'DB4', short: 'DB4', year: 1961, body: 'classic', paint: 'racing', price: 2450000, km: 61300, hp: 240, nm: 325, s: 9.3, top: 225, eng: 'i6', cyl: 6, snd: 'f6', drive: 'rwd', seats: 4, status: 'new', feat: ['f_restored', 'f_books', 'f_hide', 'f_wire', 'f_history', 'f_storage'] },
  { id: 'rolls-royce-ghost', m3: 'ghost', len: 5.4, tall: 1, make: 'Rolls-Royce', model: 'Ghost', short: 'Ghost', year: 2012, body: 'saloon', paint: 'obsidian', price: 495000, km: 38500, hp: 570, nm: 780, s: 4.9, top: 250, eng: 'v12tt', cyl: 12, snd: 'v12', drive: 'rwd', seats: 5, status: 'show', feat: ['f_hide', 'f_rear', 'f_audio', 'f_soft', 'f_air', 'f_night'] },
  { id: 'lamborghini-aventador', m3: 'aventador', len: 4.78, make: 'Lamborghini', model: 'Aventador LP 700-4', short: 'Aventador', year: 2013, body: 'coupe', paint: 'amber', price: 1290000, km: 18900, hp: 700, nm: 690, s: 2.9, top: 350, eng: 'v12na', cyl: 12, snd: 'v12', drive: 'awd', seats: 2, status: 'show', feat: ['f_doors', 'f_mono', 'f_lift', 'f_ceramic', 'f_carbon', 'f_ppf'] },
  { id: 'mercedes-amg-gt', m3: 'amggt', len: 4.55, make: 'Mercedes-Benz', model: 'AMG GT', short: 'AMG GT', year: 2015, body: 'gt', paint: 'saffron', price: 365000, km: 27400, hp: 462, nm: 600, s: 4.0, top: 304, eng: 'v8tt', cyl: 8, snd: 'v8', drive: 'rwd', seats: 2, status: 'show', feat: ['f_audio', 'f_seats', 'f_carbon', 'f_hide', 'f_ppf', 'f_history'] },
  { id: 'lamborghini-urus', m3: 'urus', len: 5.11, tall: 1, make: 'Lamborghini', model: 'Urus', short: 'Urus', year: 2021, body: 'suv', paint: 'pearl', price: 1080000, km: 16700, hp: 650, nm: 850, s: 3.6, top: 305, eng: 'v8tt', cyl: 8, snd: 'v8', drive: 'awd', seats: 5, status: 'show', feat: ['f_air', 'f_ceramic', 'f_sand', 'f_audio', 'f_carbon', 'f_night'] },
  { id: 'lamborghini-veneno', m3: 'veneno', len: 5.02, make: 'Lamborghini', model: 'Veneno', short: 'Veneno', year: 2013, body: 'hypercar', paint: 'storm', price: 24500000, km: 320, hp: 750, nm: 690, s: 2.8, top: 355, eng: 'v12na', cyl: 12, snd: 'v12', drive: 'awd', seats: 2, status: 'new', feat: ['f_doors', 'f_mono', 'f_aero', 'f_ceramic', 'f_one', 'f_history'] },
  { id: 'mercedes-slr-mclaren', m3: 'slr', len: 4.66, make: 'Mercedes-Benz', model: 'SLR McLaren', short: 'SLR', year: 2005, body: 'gt', paint: 'liquid', price: 1680000, km: 22100, hp: 626, nm: 780, s: 3.8, top: 334, eng: 'v8s', cyl: 8, snd: 'v8', drive: 'rwd', seats: 2, status: 'show', feat: ['f_doors', 'f_mono', 'f_ceramic', 'f_hide', 'f_history', 'f_ppf'] },
  { id: 'porsche-911-930', m3: 'p930', len: 4.29, make: 'Porsche', model: '911 Turbo (930)', short: '930', year: 1975, body: 'classic', paint: 'dune', price: 980000, km: 88200, hp: 260, nm: 343, s: 5.5, top: 250, eng: 'f6t', cyl: 6, snd: 'f6', drive: 'rwd', seats: 4, status: 'reserved', feat: ['f_restored', 'f_books', 'f_hide', 'f_history', 'f_storage', 'f_ppf'] },
  { id: 'audi-r8', m3: 'r8', len: 4.43, make: 'Audi', model: 'R8 4.2 V8', short: 'R8', year: 2008, body: 'coupe', paint: 'storm', price: 185000, km: 71800, hp: 420, nm: 430, s: 4.6, top: 301, eng: 'v8na', cyl: 8, snd: 'v8', drive: 'awd', seats: 2, status: 'show', feat: ['f_carbon', 'f_audio', 'f_seats', 'f_hide', 'f_ppf', 'f_history'] },
  { id: 'tesla-roadster', m3: 'roadster', len: 4.2, make: 'Tesla', model: 'Roadster', short: 'Roadster', year: 2020, body: 'hypercar', paint: 'gulf', price: 920000, km: 0, hp: null, nm: null, s: 2.1, top: 400, eng: 'ev3', cyl: 0, snd: 'ev', ev: 1, drive: 'awd', seats: 4, status: 'wait', feat: ['f_range', 'f_roof', 'f_aero', 'f_tele', 'f_seats', 'f_audio'] }
];
OV.VIEWS = ['hero', 'side', 'rear', 'top'];
OV.img = (c, v) => 'assets/img/cars/' + c.id + '_' + (v || 'hero') + '.webp';
OV.car = (id) => OV.CARS.find((c) => c.id === id);
OV.PAINT_HEX = { ember: '#d8301a', obsidian: '#0d0d10', pearl: '#e9e6df', liquid: '#9aa0a6', gulf: '#12305c', racing: '#0f4a30', dune: '#b08d57', saffron: '#eda312', amethyst: '#3b1e55', storm: '#3d4349', amber: '#e2560a' };
OV.PAINT_COST = { ember: 12000, obsidian: 12000, pearl: 18000, liquid: 26000, gulf: 18000, racing: 18000, dune: 32000, saffron: 26000, amethyst: 45000, storm: 38000, amber: 26000 };
OV.RIM_COST = { silver: 6000, shadow: 8000, bronze: 12000 };
// Every 3D model is a licensed work by the artist named here (CC BY 4.0).
const SK = 'https://sketchfab.com/3d-models/';
OV.MODELS3D = [
  ['lamborghini-huracan', 'Lamborghini huracan', 'jkazulyblanco', SK + 'lamborghini-huracan-dc5d8c922ada44cc87d4bd4f7d147929'],
  ['porsche-911-turbo-s', 'Porsche 911 Turbo S', 'SeKali (formerly fewdd)', SK + 'porsche-911-turbo-s-2020-68d8ef218d7e42adbd4425dc43629705'],
  ['aston-martin-db4', 'Aston Martin DB4 1961', 'Kristina_de_Vries', SK + 'aston-martin-db4-1961-0079cdab2e4542ca805d8922892ab9c6'],
  ['rolls-royce-ghost', 'Rolls Royce Ghost', 'kurojishi', SK + 'rolls-royce-ghost-1f614e803fc24946b83bdc2dd9926d62'],
  ['lamborghini-aventador', '(FREE) Lamborghini Aventador LP 700-4', 'SDC PERFORMANCE', SK + 'free-lamborghini-aventador-lp-700-4-df69d51ba10146f79c8c765810ca2132'],
  ['mercedes-amg-gt', 'Mercedes Benz AMG GT', 'Yan Carvalho', SK + 'mercedes-benz-amg-gt-661dcab94455463784651a3ebc63cfb9'],
  ['lamborghini-urus', '(FREE) Lamborghini Urus SDC Carbone Edition', 'SDC PERFORMANCE', SK + 'free-lamborghini-urus-sdc-carbone-edition-647849f2b10e42a39365a0f572968f5e'],
  ['lamborghini-veneno', 'Lamborghini Veneno 2013 3D model', 'IPfuentes', SK + 'lamborghini-veneno-2013-3d-model-13e3590d9cc440f28d03bc02512f37e4'],
  ['mercedes-slr-mclaren', 'Mercedes Benz SLR Mclaren 3D model', 'IPfuentes', SK + 'mercedes-benz-slr-mclaren-3d-model-378c7f3227a24ebe9859b4f9b936b2ef'],
  ['porsche-911-930', 'FREE 1975 Porsche 911 (930) Turbo', 'Karol Miklas (Lionsharp Studios)', SK + 'free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e'],
  ['audi-r8', 'Audi R8 3D model', 'IPfuentes', SK + 'audi-r8-3d-model-d999506c52cf4313aad5220f4af2da6c'],
  ['tesla-roadster', 'Tesla Roadster 2020', 'metarex.4d', SK + 'tesla-roadster-2020-1fbf29e297bd4a17ac39a00a378441d8']
];
