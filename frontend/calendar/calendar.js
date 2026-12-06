// ==========================================================================
// StudyTrack - Fitur Kalender (fitur/calendar/calendar.js)
// Logika kalender: Render Kisi Bulan, Indikator Deadline, List Hari Terpilih.
// ==========================================================================

let cur = new Date(),
  sel = iso(new Date());

function render() {
  if (typeof tasks !== 'function') return;
  const y = cur.getFullYear(),
    m = cur.getMonth();
  $('#month').textContent = new Date(y, m, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const t = tasks();
  const has = (d) => t.some((x) => x.date === d && !x.done);

  let h = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
    .map((d) => `<div class="dn">${d}</div>`)
    .join('');
  for (let i = 0; i < first; i++) h += '<div></div>';
  for (let d = 1; d <= days; d++) {
    const dt = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = dt === iso(new Date());
    h += `<button class="day ${dt === sel ? 'sel' : ''} ${isToday ? 'today' : ''}" data-d="${dt}">${d}${has(dt) ? '<span class="dot"></span>' : ''}</button>`;
  }
  $('#grid').innerHTML = h;
  renderDay();
}

function renderDay() {
  $('#dayTitle').textContent = `Tugas: ${fmt(sel)}`;
  const list = tasks().filter((x) => x.date === sel);
  $('#dayList').innerHTML = list.length
    ? list
        .map(
          (x) =>
            `<div class="ev">${esc(x.name)}<small>${esc(x.course || '-')} · ${x.prio}${x.done ? ' · (Selesai)' : ''}</small></div>`,
        )
        .join('')
    : '<div class="empty">Tidak ada tugas pada tanggal ini.</div>';
}

$('#prev').onclick = () => {
  cur = new Date(cur.getFullYear(), cur.getMonth() - 1, 1); // tanggal 1 agar tidak loncat bulan saat hari ke-29/30/31
  render();
};
$('#next').onclick = () => {
  cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
  render();
};
$('#grid').onclick = (e) => {
  const b = e.target.closest('.day');
  if (!b) return;
  sel = b.dataset.d;
  $$('.day').forEach((x) => x.classList.toggle('sel', x === b));
  renderDay();
};

window.render = render;
window.addEventListener('studytrack:ready', render);
render();
