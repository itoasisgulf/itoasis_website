// Map with tiles stored next to the site (satellite + open map data), no keys, no outside tile calls.
window.MapKit = (function(){
  const BASE = document.baseURI.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
  let ready = null;
  function load(){
    if (ready) return ready;
    ready = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); })
      .then(() => {
        const packs = {}, blank = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
        const pack = k => packs[k] || (packs[k] = fetch(BASE + 'tiles/' + k + '.json').then(r => r.ok ? r.json() : {}).catch(() => ({})));
        maplibregl.addProtocol('pack', async params => {
          const [set, z, x, y] = params.url.replace('pack://', '').split('/');
          const b64 = (await pack(set + z))[x + '/' + y];
          if (!b64 && set !== 'sat') return {data: new ArrayBuffer(0)};
          const bin = atob(b64 || blank), u8 = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          return {data: u8.buffer};
        });
        return maplibregl;
      });
    return ready;
  }
  const sources = () => ({
    sat:{type:'raster', tiles:['pack://sat/{z}/{x}/{y}'], tileSize:256, minzoom:5, maxzoom:12, bounds:[51, 22.5, 57, 26.5],
      attribution:'Sentinel-2 cloudless 2016 by <a href="https://s2maps.eu" target="_blank">EOX</a> (CC BY 4.0, modified Copernicus Sentinel data)'},
    omt:{type:'vector', tiles:['pack://v/{z}/{x}/{y}'], minzoom:10, maxzoom:14, bounds:[54.95, 24.95, 55.45, 25.30],
      attribution:'© <a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'}
  });
  const baseLayers = hide => [
    {id:'bg', type:'background', paint:{'background-color':'#141a21'}},
    {id:'sat', type:'raster', source:'sat', paint:{'raster-saturation':-.1, 'raster-opacity':['interpolate',['linear'],['zoom'],11.5,1,14,.35]}},
    {id:'water', type:'fill', source:'omt', 'source-layer':'water', paint:{'fill-color':'#0f3d55', 'fill-opacity':['interpolate',['linear'],['zoom'],11,0,13,.9]}},
    {id:'park', type:'fill', source:'omt', 'source-layer':'park', paint:{'fill-color':'#29452f', 'fill-opacity':['interpolate',['linear'],['zoom'],11,0,13,.7]}},
    {id:'road', type:'line', source:'omt', 'source-layer':'transportation', minzoom:12, paint:{'line-color':'#4a5361', 'line-opacity':.85,
      'line-width':['interpolate',['exponential',1.6],['zoom'],12,['match',['get','class'],['motorway','trunk'],1.6,.4],17,['match',['get','class'],['motorway','trunk'],14,['primary','secondary'],8,3]]}},
    {id:'bld', type:'fill-extrusion', source:'omt', 'source-layer':'building', minzoom:13, filter: hide ? ['!', ['within', hide]] : ['all'],
      paint:{'fill-extrusion-color':['interpolate',['linear'],['coalesce',['get','render_height'],8],0,'#d8d2c6',150,'#9fb0c2'], 'fill-extrusion-opacity':.55,
        'fill-extrusion-height':['coalesce', ['get','render_height'], 8], 'fill-extrusion-base':['coalesce', ['get','render_min_height'], 0]}}
  ];
  const ring = (lng, lat, m, n) => { const pts = []; n = n || 24; for (let i = 0; i <= n; i++){ const a = i / n * Math.PI * 2;
    pts.push([lng + Math.cos(a) * m / (111320 * Math.cos(lat * Math.PI / 180)), lat + Math.sin(a) * m / 111320]); } return pts; };
  const square = (lng, lat, m) => { const dLat = m / 111320, dLng = m / (111320 * Math.cos(lat * Math.PI / 180));
    return [[lng-dLng,lat-dLat],[lng+dLng,lat-dLat],[lng+dLng,lat+dLat],[lng-dLng,lat+dLat],[lng-dLng,lat-dLat]]; };
  return {load, sources, baseLayers, ring, square};
})();
