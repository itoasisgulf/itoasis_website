// Watch cards. The stills were rendered from the same 3D models the viewer uses.
const DM = window.DM;
export const hasGL = !!window.WebGL2RenderingContext; // the real test is opening the viewer, a trial canvas here would cost a long pause
export const seen = im => (im.decode ? im.decode() : Promise.resolve()).then(() => requestAnimationFrame(() => { if (!performance.getEntriesByName('picture-ready').length) performance.mark('picture-ready'); })).catch(() => {});
export const still = (w, k = '') => `assets/img/w/${w.id}${k}.webp`;
export function card(w, i = 0) {
  return `<a class="card rv d${i % 4}" href="watch?id=${w.id}"><span class="tag ${w.cond}">${w.cond === 'new' ? DM.t('c_new') : DM.t('c_pre') + ' ' + w.year}</span>
  <div class="ph"><img alt="${DM.esc(DM.name(w))}" src="${still(w)}" loading="lazy" decoding="async" width="720" height="720"></div>
  <div class="bd"><span class="br">${DM.esc(w.brand)}</span><h3>${DM.esc(w.model)}</h3><span class="mt">${w.v.size} mm · ${DM.t('m_' + w.v.metal)} · ${DM.t('s_' + w.style)}</span>
  <div class="pr">${DM.money(w.price)}<span class="link">${DM.t('view')} <span class="ar">→</span></span></div></div></a>`;
}
export function thumbs(root = document) {
  root.querySelectorAll('.card .ph img').forEach(im => { const ok = () => { im.classList.add('ok'); im.parentNode.classList.add('done'); }; if (im.complete && im.naturalWidth) ok(); else { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', () => im.parentNode.classList.add('done'), { once: true }); } });
}
