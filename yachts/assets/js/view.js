// Full screen 3D tour with a yacht picker.
import { mountViewer } from './viewer.js';
const LZ = window.LZ, q = new URLSearchParams(location.search);
let cur = LZ.yacht(q.get('id')) || LZ.yacht('sultana-164');
const pick = document.getElementById('pick');
const v = mountViewer(document.getElementById('viewer'), { spec: cur });
function draw() { pick.innerHTML = LZ.YACHTS.slice().sort((a, b) => b.ft - a.ft).map((y) => `<button type="button" class="chip ${y.id === cur.id ? 'on' : ''}" data-id="${y.id}">${window.yname(y)}</button>`).join('') + `<a class="chip" style="border-color:var(--gold);color:var(--gold2)" href="book?yacht=${cur.id}">${window.T('y_book')} ${window.LANG === 'ar' ? '←' : '→'}</a>`; }
pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; cur = LZ.yacht(b.dataset.id); if (v) v.setYacht(cur); history.replaceState(null, '', '?id=' + cur.id); draw(); });
document.addEventListener('lz:lang', draw);
draw();
const on = pick.querySelector('.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
