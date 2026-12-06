// ==========================================================================
// StudyTrack - Fitur Statistik (fitur/stats/stats.js)
// Logika statistik: Render Cards, Bar Chart Mingguan, Donut Chart Prioritas.
// ==========================================================================

function render() {
  if (typeof tasks !== 'function') return;
  const t = tasks(),
    open = t.filter((x) => !x.done),
    done = t.filter((x) => x.done);
  $('#sTotal').textContent = t.length;
  $('#sOpen').textContent = open.length;
  $('#sDone').textContent = done.length;

  const pl = plans(),
    now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const perDay = days.map((_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = iso(d);
    return pl.filter((p) => p.date === key).reduce((s, p) => s + p.min, 0) / 60;
  });

  const totHours = perDay.reduce((a, b) => a + b, 0);
  $('#sHours').textContent = totHours.toFixed(1).replace('.', ',') + ' Jam';

  const max = Math.max(1, ...perDay);
  $('#chart').innerHTML = perDay
    .map(
      (v, i) =>
        `<div><b>${v ? v.toFixed(1) : ''}</b><i style="height:${(v / max) * 100}%"></i><span>${days[i]}</span></div>`,
    )
    .join('');

  const prio = {
    Tinggi: { c: '#c0392b', n: t.filter((x) => x.prio === 'Tinggi').length },
    Sedang: { c: '#8fa800', n: t.filter((x) => x.prio === 'Sedang').length },
    Rendah: { c: '#2a5a99', n: t.filter((x) => x.prio === 'Rendah').length },
  };
  const tot = t.length || 1;
  let deg = 0,
    grad = [];
  for (const k in prio) {
    const d = (prio[k].n / tot) * 360;
    grad.push(`${prio[k].c} ${deg}deg ${deg + d}deg`);
    deg += d;
  }
  $('#donut').style.background = t.length ? `conic-gradient(${grad.join(',')})` : '#ddd';
  $('#legend').innerHTML = Object.entries(prio)
    .map(([k, v]) => `<div class="lg" style="--c:${v.c}"><u>${k}</u><b>${v.n} tugas</b></div>`)
    .join('');

  const pct = t.length ? Math.round((done.length / t.length) * 100) : 0;
  $('#pct').textContent = pct + '%';
  $('#pbar').style.width = pct + '%';
  $('#pmsg').textContent = `${done.length} dari ${t.length} tugas telah diselesaikan`;
}

window.render = render;
window.addEventListener('studytrack:ready', render);
render();
