// Credits page. The same list is in docs/credits.md.
const T = window.T, LZ = window.LZ, host = document.getElementById('cr');
const BY = 'https://creativecommons.org/licenses/by/4.0/', CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/';
const MODELS = [["najma-52", "Small Yacht", "miguelangelo2k", "09a9fc4a0061464fba1bc3ba76848869"],
  ["dana-55", "Crustacea Cape cod", "angeloraffaelecatalano", "98aeec3157124afe8ae14d399a6ade0c"],
  ["zephyra-58", "2002 Grand Banks", "boatusfoundation", "14564c5ec6ee4f11a3ea8e213b981cb1"],
  ["mahara-60", "ZEFIRO", "angeloraffaelecatalano", "5c29921a556346f09684eadfbc51a91d"],
  ["sirocco-62", "motoryacht 35", "angeloraffaelecatalano", "0bdd7a0de7254426890bb5745bb7da6d"],
  ["layali-75", "Yacht", "K3DDesign", "36f922655d5a4f79a48a7fb2188b6b5c"],
  ["rimal-85", "peri yacht 27m", "ahmetksoku", "e9d4154300bc4fcb9580e4fea8894758"],
  ["falak-95", "Yate", "deathcow", "38cd0b9138c64c4fa5fb125c5f6796f6"],
  ["aurelia-130", "Yacht", "sergeif", "0dd451f295d049cea20c17d3ffa87ee3"],
  ["sultana-164", "yacht", "Vizgravity", "de831db373194bf88f2d26fe543fd4d3"],
  ["", "Dubai-Burj khalifa", "awt", "b6dd1d0ba1984bfeb7d275a33ccd7007"]];
const HAVEN = [["Sky", "Kloofendal 48d Partly Cloudy (Pure Sky)", "Greg Zaal, Jarod Guest", "kloofendal_48d_partly_cloudy_puresky"],
  ["Sky", "Belfast Sunset (Pure Sky)", "Greg Zaal, Dimitrios Savva, Jarod Guest", "belfast_sunset_puresky"],
  ["Sky", "Qwantani Dusk 2 (Pure Sky)", "Greg Zaal, Jarod Guest", "qwantani_dusk_2_puresky"],
  ["Sky", "Qwantani Moonrise (Pure Sky)", "Greg Zaal, Jarod Guest", "qwantani_moonrise_puresky"],
  ["Texture", "Wood Floor Deck", "Dimitrios Savva", "wood_floor_deck"],
  ["Texture", "Weathered Planks", "Dario Barresi, Dimitrios Savva", "weathered_planks"],
  ["Texture", "American Walnut Veneer", "Jenelle van Heerden", "american_walnut_veneer"],
  ["Furniture", "Ottoman 01", "Caspian Fortune", "Ottoman_01"],
  ["Furniture", "Bar Chair Round 01", "Dairon Sanchez", "bar_chair_round_01"],
  ["Furniture", "Coffee Table Round 01", "Ulan Cabanilla", "coffee_table_round_01"],
  ["Furniture", "Dining Chair 02", "James Ray Cock", "dining_chair_02"],
  ["Furniture", "Mid Century Lounge Chair", "Kuutti Siitonen", "mid_century_lounge_chair"],
  ["Furniture", "Modern Arm Chair 01", "Vibrant Nordic", "modern_arm_chair_01"],
  ["Furniture", "Modern Coffee Table 01", "Amin", "modern_coffee_table_01"],
  ["Furniture", "Modern Wooden Cabinet", "Patrik Pangerl", "modern_wooden_cabinet"],
  ["Furniture", "Potted Plant 04", "James Ray Cock", "potted_plant_04"],
  ["Furniture", "Sofa 02", "Kirill Sannikov", "sofa_02"]];
const CODE = [['three.js r160', 'mrdoob and three.js authors', 'https://github.com/mrdoob/three.js', 'MIT'], ['meshoptimizer', 'Arseny Kapoulkine', 'https://github.com/zeux/meshoptimizer', 'MIT'], ['Cormorant Garamond', 'Christian Thalmann', 'https://github.com/CatharsisFonts/Cormorant', 'OFL 1.1'], ['Inter', 'Rasmus Andersson', 'https://github.com/rsms/inter', 'OFL 1.1'], ['Tajawal', 'Boutros Fonts', 'https://fonts.google.com/specimen/Tajawal', 'OFL 1.1'], ['Amiri', 'Khaled Hosny', 'https://github.com/aliftype/amiri', 'OFL 1.1']];
const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${window.esc(t)}</a>`;
function draw() {
  host.innerHTML = `<h2 class="crh">${T('cr_models')}</h2><div class="crs">${MODELS.map(([id, t, a, u]) => `<article class="cr">${id ? `<img src="assets/img/${id}-side.webp" alt="" loading="lazy">` : '<img src="assets/img/story-sea.webp" alt="" loading="lazy">'}<div><small>${T('cr_used')}</small><h3>${id ? window.yname(LZ.yacht(id)) : T('cr_city')}</h3><p><bdi>${link('https://sketchfab.com/3d-models/' + u, t)}</bdi><br>${T('cr_by')} <bdi>${window.esc(a)}</bdi><br>${T('cr_lic')}: ${link(BY, 'CC BY 4.0')}</p></div></article>`).join('')}</div>
  <p class="lead" style="margin:26px 0 60px">${T('cr_changes')}</p><h2 class="crh">${T('cr_other')}</h2>
  <ul class="crl">${HAVEN.map(([, n, a, s]) => `<li><bdi>${link('https://polyhaven.com/a/' + s, n)}</bdi><span><bdi>${window.esc(a)}</bdi> · ${link(CC0, 'CC0')}</span></li>`).join('')}${CODE.map(([n, a, u, l]) => `<li><bdi>${link(u, n)}</bdi><span><bdi>${window.esc(a)}</bdi> · ${l}</span></li>`).join('')}</ul>`;
}
draw(); document.addEventListener('lz:lang', draw);
