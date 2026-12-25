const DM = window.DM, $ = DM.$;
function render() {
  $('#info').innerHTML = `<div>${DM.ic.pin}<p><b>${DM.t('cn_i1')}</b><span>${DM.t('addr')}</span></p></div><div>${DM.ic.clock}<p><b>${DM.t('cn_i2')}</b><span>${DM.t('hours')}</span></p></div><div>${DM.ic.phone}<p><b>${DM.t('cn_i3')}</b><span class="ltr">+971 4 000 0000</span> <span>${DM.t('cn_i3p')}</span></p></div>`;
  $('#faq').innerHTML = [1, 2, 3, 4, 5].map(i => `<details><summary>${DM.t('fq' + i)}</summary><p>${DM.t('fq' + i + 'a')}</p></details>`).join('');
  form();
}
function form() {
  const h = $('#src');
  h.innerHTML = `<h3 style="font-size:2rem;margin-bottom:6px">${DM.t('cn_ft')}</h3><p class="mu" style="margin-bottom:18px">${DM.t('cn_fp')}</p><form class="form">${DM.fields(DM.person.concat([
    { n: 'email', l: 'f_email', t: 'email', ph: 'ph_email' }, { n: 'want', l: 'f_want', req: 1, ph: 'ph_want', max: 120 },
    { row: [{ n: 'budget', l: 'f_budget', t: 'select', opts: ['bd_1', 'bd_2', 'bd_3', 'bd_4'] }, { n: 'when', l: 'f_when', t: 'select', opts: ['wn_1', 'wn_2', 'wn_3'] }] },
    { n: 'notes', l: 'f_notes', t: 'textarea', ph: 'ph_notes' }]))}${DM.note()}<button class="btn gold block" type="submit">${DM.t('cn_go')}</button></form>`;
  DM.bindForm(h.querySelector('form'), { host: h, okT: 'cn_okT', okP: 'cn_okP', again: form });
}
$('#bookBtn').addEventListener('click', () => DM.openViewing(null));
document.addEventListener('dm:lang', render); render();
