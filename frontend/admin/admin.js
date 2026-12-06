// ==========================================================================
// StudyTrack - Fitur Dashboard Admin (fitur/admin/admin.js)
// Logika admin: Ringkasan Platform, Distribusi Prioritas, Top Pengguna.
// ==========================================================================

function render() {
  api('GET', '/admin/overview')
    .then((r) => {
      const u = r.users,
        admins = u.filter((x) => x.role === 'admin').length;
      $('#aUsers').textContent = u.length;
      $('#aAdmins').textContent = `${admins} Admin · ${u.length - admins} Mahasiswa`;

      const allTasks = u.flatMap((x) => x.tasks);
      const done = allTasks.filter((x) => x.done).length;
      const rate = allTasks.length ? Math.round((done / allTasks.length) * 100) : 0;
      $('#aTasks').textContent = allTasks.length;
      $('#aOpen').textContent = `${allTasks.length - done} belum selesai`;
      $('#aRate').textContent = rate + '%';
      $('#aBar').style.width = rate + '%';

      // API /admin/overview mengirim total menit di field `mins` (bukan array `plans`)
      const totalMins = u.reduce(
        (s, x) => s + (typeof x.mins === 'number' ? x.mins : (x.plans || []).reduce((a, b) => a + b.min, 0)),
        0,
      );
      $('#aHours').textContent =
        (totalMins / 60).toFixed(totalMins % 60 ? 1 : 0).replace('.', ',') + ' jam';

      // Distribusi Prioritas
      const P = [
        { n: 'Tinggi', c: '#c0392b', k: allTasks.filter((x) => x.prio === 'Tinggi').length },
        { n: 'Sedang', c: '#8fa800', k: allTasks.filter((x) => x.prio === 'Sedang').length },
        { n: 'Rendah', c: '#2a5a99', k: allTasks.filter((x) => x.prio === 'Rendah').length },
      ];
      const maxK = Math.max(1, ...P.map((x) => x.k));
      $('#prio').innerHTML = P.map(
        (p) =>
          `<div class="pr" style="--c:${p.c}"><span>${p.n}</span><div class="bar"><span style="width:${(p.k / maxK) * 100}%"></span></div><b>${p.k}</b></div>`,
      ).join('');

      // Top 3 Pengguna Produktif
      const sorted = u
        .slice()
        .sort(
          (a, b) =>
            b.tasks.filter((x) => x.done).length - a.tasks.filter((x) => x.done).length,
        )
        .slice(0, 3);
      $('#top3').innerHTML =
        sorted
          .map(
            (x, i) =>
              `<div class="rk"><span>#${i + 1} ${esc(x.username)}</span><span>${x.tasks.filter((t) => t.done).length} / ${x.tasks.length} Selesai</span></div>`,
          )
          .join('') || '<div>Belum ada data aktivitas.</div>';
    })
    .catch((e) => alert(e.message));
}

render();
