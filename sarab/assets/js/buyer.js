// Buyer maths shared by the property, map, match and saved pages. Demo figures, not advice.
(function(){
window.PLACES = [
  {id:'difc', en:'DIFC', ar:'مركز دبي المالي', lng:55.2797, lat:25.2131},
  {id:'dic', en:'Internet City', ar:'مدينة دبي للإنترنت', lng:55.1593, lat:25.0956},
  {id:'dxb', en:'DXB Airport', ar:'مطار دبي', lng:55.3644, lat:25.2532},
  {id:'mall', en:'Dubai Mall', ar:'دبي مول', lng:55.2796, lat:25.1972}
];
const km = (a, b, c, d) => { const R = 6371, r = Math.PI/180, x = (c-a)*r*Math.cos((b+d)/2*r), y = (d-b)*r; return Math.sqrt(x*x + y*y) * R; };
// straight line x 1.3 for roads, 55 km/h average, plus 6 min to get going
window.driveMin = (p, pl) => Math.max(5, Math.round(6 + km(p.lng, p.lat, pl.lng, pl.lat) * 1.3 / 55 * 60));
window.placeById = id => PLACES.find(x => x.id === id);
window.Fin = {
  yieldOf: p => parseFloat(areaById(p.area).yield) / 100,
  scRate: p => (p.type === 'villa' || p.type === 'townhouse') ? 6 : 18, // AED per sq ft per year, demo
  minDown: price => price > 5e6 ? 30 : 20,
  costs(price, loan){
    const dld = price * .04, agent = price * .02 * 1.05, trustee = (price >= 500000 ? 4000 : 2000) * 1.05, mreg = loan > 0 ? loan * .0025 + 290 : 0;
    return {dld, agent, trustee, mreg, fees: dld + agent + trustee + mreg};
  },
  monthly(loan, ratePct, years){ const r = ratePct / 1200, n = years * 12; return loan <= 0 ? 0 : r ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n; },
  invest(p, growthPct){
    const rent = p.price * Fin.yieldOf(p), sc = p.sqft * Fin.scRate(p), costs = Fin.costs(p.price, 0).fees;
    const net = (rent - sc) / (p.price + costs);
    const yrs = [1,2,3,4,5].map(y => ({y, value: p.price * Math.pow(1 + growthPct/100, y), rent: (rent - sc) * y}));
    return {rent, sc, net, yrs, gain: yrs[4].value - p.price + yrs[4].rent - costs};
  },
  goldenVisa: p => p.price >= 2e6
};
window.bedsLabel = p => p.beds ? p.beds + ' ' + t('bed') : t('studio');
window.pct = (v, d) => (Math.round(v * 1000) / 10).toFixed(d == null ? 1 : d) + '%';
})();
