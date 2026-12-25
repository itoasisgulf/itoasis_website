// Yacht pictures. Each one is a render of the real 3D model, made once with tools/stills.mjs and stored as a small file.
// data-still = "yacht id | view | tall (optional)"
const SRC = (id, view, tall) => `assets/img/${id}-${view || 'hero'}${tall ? '-tall' : ''}.webp`;
export function paintAll(root) {
  (root || document).querySelectorAll('img[data-still]').forEach((img) => {
    if (img.dataset.done) return; img.dataset.done = 1;
    const [id, view, tall] = img.dataset.still.split('|');
    img.onload = () => img.classList.add('ok'); img.onerror = () => img.classList.add('ok');
    img.src = SRC(id, view, tall === 'tall'); if (img.complete) img.classList.add('ok');
  });
}
// One yacht card, used on the home page and the fleet page.
const CARD_VIEW = { 'najma-52': 'hero', 'dana-55': 'stern', 'zephyra-58': 'hero', 'mahara-60': 'sunset', 'sirocco-62': 'hero', 'layali-75': 'side', 'rimal-85': 'aerial', 'falak-95': 'night', 'aurelia-130': 'sunset', 'sultana-164': 'hero' };
export function card(y) {
  const T = window.T;
  return `<a class="ycard rv" href="yacht?id=${y.id}">
    <div class="pic"><img data-still="${y.id}|${CARD_VIEW[y.id] || 'hero'}" width="1280" height="800" alt="${window.esc(window.yname(y))}" loading="lazy"><span class="tag">${T('type_' + y.type)}</span></div>
    <div class="body"><h3><span>${window.yname(y)}</span><small>${y.ft} ${T('ft')}</small></h3>
    <div class="facts"><span><b>${y.guests}</b> ${T('guests')}</span><span><b>${y.cabins}</b> ${T('cabins')}</span><span><b>${y.crew}</b> ${T('crew')}</span></div>
    <div class="foot"><div class="price"><b>${window.money(y.rate)}</b> <span>${T('per_hour')}</span></div><span class="btn sm">${T('view')}</span></div></div></a>`;
}
