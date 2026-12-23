// Map search: every home as a price pin, gold towers for our buildings, optional drive time to a place.
(function(){
const $ = id => document.getElementById(id);
const q = new URLSearchParams(location.search);
let status = '', drive = q.get('drive') || '', map, pins = {}, placeMk = null, sel = null;
document.querySelector('.ftr') && document.querySelector('.ftr').remove();
$('mDrive').innerHTML = `<option value="">${t('mp_none')}</option>` + PLACES.map(p => `<option value="${p.id}" ${p.id === drive ? 'selected' : ''}>${tx(p.en, p.ar)}</option>`).join('');
const blds = {};
LISTINGS.forEach(p => { (blds[p.bld] = blds[p.bld] || []).push(p); });
const shown = () => LISTINGS.filter(p => !status || p.status === status);
function list(){
  const pl = placeById(drive);
  let l = shown().map(p => ({p, m: pl ? driveMin(p, pl) : 0}));
  if (pl) l.sort((a, b) => a.m - b.m);
  $('mlist').innerHTML = l.map(({p, m}) => `<div class="mcard ${sel === p.id ? 'on' : ''}" data-id="${p.id}"><img src="assets/img/${p.imgs[0]}" alt="" loading="lazy"><div>
    <b>${fmtAED(p.price)}</b><h4>${esc(tx(p.en, p.ar))}</h4><span class="muted small">${tx(areaById(p.area).en, areaById(p.area).ar)} · ${bedsLabel(p)}</span>
    ${pl ? `<div class="dr">🚗 ${m} ${t('min')} · ${tx(pl.en, pl.ar)}</div>` : ''}</div></div>`).join('');
}
function paintPins(){
  const pl = placeById(drive);
  Object.entries(blds).forEach(([b, ps]) => {
    const vis = ps.filter(p => !status || p.status === status), el = pins[b].el;
    el.style.display = vis.length ? '' : 'none';
    if (!vis.length) return;
    const low = vis.reduce((a, c) => c.price < a.price ? c : a);
    el.innerHTML = fmtShort(low.price) + (vis.length > 1 ? ' +' + (vis.length - 1) : '') + (pl ? `<small>🚗 ${driveMin(low, pl)} ${t('min')}</small>` : '');
    el.classList.toggle('on', vis.some(p => p.id === sel));
  });
  if (placeMk) { placeMk.remove(); placeMk = null; }
  if (pl) { const e = document.createElement('div'); e.className = 'mplace'; e.textContent = '◎ ' + tx(pl.en, pl.ar);
    placeMk = new maplibregl.Marker({element:e}).setLngLat([pl.lng, pl.lat]).addTo(map); }
  if (map.getSource('lines')) map.getSource('lines').setData({type:'FeatureCollection', features: pl ? shown().map(p => ({type:'Feature', properties:{}, geometry:{type:'LineString', coordinates:[[p.lng, p.lat], [pl.lng, pl.lat]]}})) : []});
}
function pick(id, fly){
  const p = LISTINGS.find(x => x.id === id); if (!p) return; sel = id;
  list(); paintPins();
  const c = document.querySelector(`.mcard[data-id="${id}"]`); c && c.scrollIntoView({block:'nearest', behavior:'smooth'});
  if (fly) map.flyTo({center:[p.lng, p.lat], zoom: p.floors > 3 ? 15.6 : 16.4, pitch:60, bearing: map.getBearing() + 40, duration:2600, essential:true});
  const html = `<div style="width:220px;color:#f3efe7"><img src="assets/img/${p.imgs[0]}" style="width:100%;height:110px;object-fit:cover;border-radius:10px;margin-bottom:8px">
    <b style="color:#f0d79e">${fmtAED(p.price)}</b><div style="font-size:.85rem;margin:2px 0 8px">${esc(tx(p.en, p.ar))}</div>
    <a class="btn gold sm" style="width:100%" href="property.html?id=${p.id}">${t('mp_open')} <span class="arr">→</span></a></div>`;
  if (map._pop) map._pop.remove();
  map._pop = new maplibregl.Popup({offset:24, closeButton:true, maxWidth:'260px', className:'mpop'}).setLngLat([p.lng, p.lat]).setHTML(html).addTo(map);
}
MapKit.load().then(gl => {
  const hide = {type:'MultiPolygon', coordinates: Object.values(blds).map(ps => [MapKit.ring(ps[0].lng, ps[0].lat, (ps[0].floors > 3 ? 18 : 14) * 2.6)])};
  map = new gl.Map({container:'mmap', center:[55.2, 25.13], zoom: innerWidth < 800 ? 10 : 10.8, pitch:40, bearing:-12, maxZoom:17.5, minZoom:8, maxPitch:75,
    attributionControl:{compact:true}, cooperativeGestures:false,
    style:{version:8, sources:Object.assign(MapKit.sources(), {
      ours:{type:'geojson', data:{type:'FeatureCollection', features:Object.values(blds).map(ps => ({type:'Feature', properties:{h:ps[0].h},
        geometry:{type:'Polygon', coordinates:[MapKit.square(ps[0].lng, ps[0].lat, ps[0].floors > 3 ? 18 : 14)]}}))}},
      lines:{type:'geojson', data:{type:'FeatureCollection', features:[]}}
    }), layers: MapKit.baseLayers(hide).concat([
      {id:'lines', type:'line', source:'lines', paint:{'line-color':'#25d366', 'line-width':1.6, 'line-dasharray':[2, 2], 'line-opacity':.8}},
      {id:'ours', type:'fill-extrusion', source:'ours', paint:{'fill-extrusion-color':'#d9b36c', 'fill-extrusion-opacity':.95, 'fill-extrusion-height':['get','h'], 'fill-extrusion-base':0}}
    ])}
  });
  map.addControl(new gl.NavigationControl({visualizePitch:true}), LANG === 'ar' ? 'bottom-right' : 'bottom-left');
  Object.entries(blds).forEach(([b, ps]) => {
    const el = document.createElement('div'); el.className = 'mpin';
    el.onclick = e => { e.stopPropagation(); const vis = ps.filter(p => !status || p.status === status); pick((vis[0] || ps[0]).id, true); };
    pins[b] = {el, mk: new gl.Marker({element:el, anchor:'bottom', offset:[0, -6]}).setLngLat([ps[0].lng, ps[0].lat]).addTo(map)};
  });
  map.on('load', () => { paintPins(); if (q.get('id')) pick(q.get('id').toUpperCase().trim(), true); });
  paintPins();
});
list();
$('mlist').onclick = e => { const c = e.target.closest('.mcard'); if (c) { pick(c.dataset.id, true); $('mside').classList.remove('open'); } };
$('mStatus').onclick = e => { const b = e.target.closest('button'); if (!b) return; status = b.dataset.v;
  $('mStatus').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); list(); map && paintPins(); };
$('mDrive').onchange = e => { drive = e.target.value; list(); if (map) { paintPins(); const pl = placeById(drive);
  if (pl) { const b = new maplibregl.LngLatBounds(); shown().forEach(p => b.extend([p.lng, p.lat])); b.extend([pl.lng, pl.lat]); map.fitBounds(b, {padding:80, pitch:40, duration:1800}); } } };
$('mlistBtn').onclick = () => $('mside').classList.toggle('open');
})();
