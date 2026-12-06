// ==========================================================================
// StudyTrack - Fitur Dashboard (fitur/dashboard/dashboard.js)
// Logika data dashboard: Render Ringkasan, Filter Prioritas, Rencana Harian.
// ==========================================================================

let filter = 'all';

function render() {
  if (typeof tasks !== 'function') return;
  const t = tasks();
  const act = t.filter((x) => !x.done);
  const pr = t.length ? Math.round(((t.length - act.length) / t.length) * 100) : 0;
  const pl = plans();
  const doneMins = pl.filter((p) => p.done).reduce((s, p) => s + p.min, 0);
  const totalMins = pl.reduce((s, p) => s + p.min, 0);

  const sortedAct = act.slice().sort((a, b) => a.date.localeCompare(b.date));
  const earliestDate = sortedAct.length ? sortedAct[0].date : null;
  const closestTasks = earliestDate ? sortedAct.filter((x) => x.date === earliestDate) : [];

  let nextSubText = 'Semua tugas selesai';
  if (closestTasks.length === 1) {
    nextSubText = closestTasks[0].name;
  } else if (closestTasks.length > 1) {
    // Tampilkan nama-nama tugas atau ringkasan jika lebih dari 1 tugas di hari yang sama
    const names = closestTasks.map((x) => x.name);
    nextSubText = `${names.slice(0, 2).join(', ')}${names.length > 2 ? ` (+${names.length - 2} lainnya)` : ` (${names.length} tugas)`}`;
  }

  $('#sActive').textContent = act.length;
  $('#sNext').textContent = earliestDate ? fmt(earliestDate) : 'Tidak ada';
  $('#sNextSub').textContent = nextSubText;
  $('#sNextSub').title = closestTasks.map((x) => x.name).join(', ');
  $('#sProg').textContent = pr + '%';
  $('#sBar').style.width = pr + '%';
  
  // Hanya menampilkan jam belajar yang SUDAH SELESAI (dicentang)
  const doneHours = (doneMins / 60).toFixed(doneMins % 60 ? 1 : 0).replace('.', ',');
  const totalHours = (totalMins / 60).toFixed(totalMins % 60 ? 1 : 0).replace('.', ',');
  $('#sStudy').textContent = doneHours + ' jam';
  const studySub = $('#sStudySub');
  if (studySub) {
    studySub.textContent = totalMins ? `Target: ${totalHours} jam (${doneMins}/${totalMins} m)` : 'Belum ada rencana';
  }

  let l = act.slice().sort((a, b) => a.date.localeCompare(b.date));
  if (filter === 'urgent') l = l.filter((x) => daysLeft(x.date) <= 3);
  if (filter === 'high') l = l.filter((x) => x.prio === 'Tinggi');

  $('#list').innerHTML = l.length
    ? l
        .map(
          (x) =>
            `<div class="item">${badge(x)}<span class="n">${esc(x.name)}</span><span>Due: ${fmt(x.date)}</span></div>`,
        )
        .join('')
    : `<div class="empty"><b>${act.length ? 'Tidak ada tugas pada filter ini' : 'Semua tugas selesai'}</b><p>Belum ada tugas baru yang perlu diselesaikan, silahkan tambah tugas baru kapan saja</p><br><a class="btn" href="../tasks/tasks.html">+ Tambah Tugas</a></div>`;

  $('#planCount').textContent = `${pl.filter((p) => p.done).length} dari ${pl.length} Selesai`;
  $('#plans').innerHTML = pl
    .map(
      (p) =>
        `<div class="item ${p.done ? 'done' : ''}"><input type="checkbox" style="width:auto" data-id="${p.id}" ${p.done ? 'checked' : ''}><span class="n">${esc(p.name)}</span><span class="tag">${p.min}m</span><button data-del="${p.id}">${svg('x')}</button></div>`,
    )
    .join('');
}

$('#filters').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  filter = b.dataset.f;
  $$('#filters button').forEach((x) => x.classList.toggle('on', x === b));
  render();
};

$('.presets').onclick = (e) => {
  if (e.target.tagName === 'BUTTON') $('#pMin').value = parseInt(e.target.textContent);
};

$('#pAdd').onclick = () => {
  const n = $('#pName').value.trim(),
    m = parseInt($('#pMin').value);
  if (!n || !m || m < 1) return alert('Isi nama materi dan durasi (menit).');
  const p = plans();
  p.push({ id: Date.now(), name: n, min: m, done: false, date: iso(new Date()) });
  savePlans(p);
  $('#pName').value = $('#pMin').value = '';
  render();
};

$('#plans').onclick = async (e) => {
  const p = plans();
  const delBtn = e.target.closest('button[data-del]');
  const checkInput = e.target.closest('input[data-id]');

  if (delBtn) {
    const delId = delBtn.dataset.del;
    const targetItem = p.find((x) => String(x.id) === String(delId));
    const itemName = targetItem ? `"${targetItem.name}"` : 'rencana ini';

    const ok = await showConfirm({
      title: 'Hapus Rencana Belajar',
      message: `Apakah kamu yakin ingin menghapus ${itemName}?`,
      okText: 'Ya, Hapus',
      cancelText: 'Batal',
      type: 'danger'
    });

    if (!ok) return;

    savePlans(p.filter((x) => String(x.id) !== String(delId)));
    render();
  } else if (checkInput) {
    const item = p.find((x) => String(x.id) === String(checkInput.dataset.id));
    if (item) {
      item.done = checkInput.checked;
      savePlans(p);
      render();
    }
  }
};

render();
