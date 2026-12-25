// Home page: the scroll story, the fleet rail, the 3D tour teaser, occasions and the route map.
import { mountStory } from './story.js';
import { card, paintAll } from './stills.js';
import { mountMap, routeCards } from './map.js';

const LZ = window.LZ, T = window.T;
function rest() {
  const pick = ['sultana-164', 'aurelia-130', 'falak-95', 'rimal-85', 'zephyra-58', 'layali-75', 'sirocco-62', 'najma-52'].map(LZ.yacht);
  const occPic = { birthday: ['falak-95', 'night'], proposal: ['aurelia-130', 'sunset'], corporate: ['sultana-164', 'hero'], sunset: ['mahara-60', 'sunset'], family: ['zephyra-58', 'hero'], wedding: ['sultana-164', 'night'] };
  const draw = () => {
    document.getElementById('rail').innerHTML = pick.map(card).join('');
    document.getElementById('occ').innerHTML = LZ.OCCASIONS.map((o, i) => `<a class="rv" style="--d:${(i % 3) * 0.1}s" href="concierge?occasion=${o}">
      <img data-still="${occPic[o][0]}|${occPic[o][1]}|tall" alt="" loading="lazy">
      <div class="in"><div class="ico">${window.icon(o)}</div><h3>${T('oc_' + o)}</h3><p>${T('oc_' + o + '_p')}</p><span class="more">${T('oc_more')} ${window.LANG === 'ar' ? '←' : '→'}</span></div></a>`).join('');
    document.getElementById('revs').innerHTML = [1, 2, 3].map((i) => `<div class="rev rv" style="--d:${(i - 1) * 0.1}s"><div class="stars">★★★★★</div><q>${T('rv_' + i)}</q><div class="who"><span>${T('rv_' + i + '_w')}</span><i>${T('sample')}</i></div></div>`).join('');
    const names = LZ.YACHTS.map((y) => `<span>${window.yname(y)}</span><span>✦</span>`).join('');
    document.getElementById('marq').innerHTML = names + names;
    paintAll(); window.reveal();
  };
  draw(); document.addEventListener('lz:lang', draw);

  // 3D teaser: only start it when the visitor gets close, to keep the first screen fast.
  const vEl = document.getElementById('viewer'); let mounted = false;
  new IntersectionObserver((en, o) => { if (en[0].isIntersecting && !mounted) { mounted = true; o.disconnect(); import('./viewer.js').then((m) => m.mountViewer(vEl, { spec: LZ.yacht('sultana-164'), embed: true })); } }, { rootMargin: '400px' }).observe(vEl);
  vEl.style.minHeight = '460px';

  let cards = null;
  setTimeout(() => {
  const map = mountMap(document.getElementById('map'), { selected: 'palm', onPick: () => cards && cards.draw() });
  cards = routeCards(document.getElementById('routeCards'), map); window.reveal();
  }, 30);
}
mountStory(document.getElementById('story'));
setTimeout(rest);
