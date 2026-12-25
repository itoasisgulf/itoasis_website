// Credits page: one row for each licensed 3D model.
(function () {
  const OV = window.OV, $ = OV.$, t = OV.t, esc = OV.esc;
  function draw() {
    $('#crl').innerHTML = OV.MODELS3D.map((m) => { const c = OV.car(m[0]); return '<div><img src="' + OV.img(c) + '" alt="' + esc(OV.name(c)) + '" loading="lazy" width="1200" height="750"><div><b><bdi>' + esc(m[1]) + '</bdi></b><span class="mut sm">' + t('cr_by') + ' <bdi>' + esc(m[2]) + '</bdi></span></div><div class="lk"><a class="link" href="' + m[3] + '" target="_blank" rel="noopener">' + t('cr_src') + '</a><a class="link" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener"><bdi>CC BY 4.0</bdi></a></div></div>'; }).join('');
  }
  document.addEventListener('ov:lang', draw); draw();
})();
