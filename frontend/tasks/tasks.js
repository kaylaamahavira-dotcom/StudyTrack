// ==========================================================================
// StudyTrack - Fitur Tasks (fitur/tasks/tasks.js)
// Logika tugas: Render Daftar, Filter, Search, Tambah & Edit Tugas.
// ==========================================================================

let curFilter = 'all',
  editId = null;

// Normalisasi status selesai: backend/localStorage bisa mengirim true/1/"1"/"true",
// sedangkan "0"/"false" (string) bernilai truthy di JS sehingga salah dianggap selesai.
const isDone = (x) => x.done === true || x.done === 1 || x.done === '1' || x.done === 'true';

function render() {
  if (typeof tasks !== 'function') return;
  const all = tasks().map((x) => ({ ...x, done: isDone(x) })),
    q = ($('#q').value || '').toLowerCase().trim();
  const open = all.filter((x) => !x.done);
  const late = open.filter((x) => daysLeft(x.date) < 0);
  $('#tTotal').textContent = all.length;
  $('#tOpen').textContent = open.length;
  $('#tDone').textContent = all.filter((x) => x.done).length;
  $('#tLate').textContent = late.length;

  let filtered = all.filter((x) => {
    if (curFilter === 'open') return !x.done;
    if (curFilter === 'done') return x.done;
    // Prioritas Tinggi: hanya tugas yang belum selesai
    if (curFilter === 'Tinggi') return !x.done && calcPrio(x.date) === 'Tinggi';
    return true;
  });
  if (q)
    filtered = filtered.filter((x) =>
      (x.name + ' ' + (x.course || '')).toLowerCase().includes(q),
    );

  filtered.sort((a, b) => a.date.localeCompare(b.date));
  const groups = {
    Terlambat: filtered.filter((x) => !x.done && daysLeft(x.date) < 0),
    'Hari Ini & Besok': filtered.filter(
      (x) => !x.done && daysLeft(x.date) >= 0 && daysLeft(x.date) <= 1,
    ),
    Mendatang: filtered.filter((x) => !x.done && daysLeft(x.date) > 1),
    Selesai: curFilter === 'open' || curFilter === 'Tinggi' ? [] : filtered.filter((x) => x.done),
  };

  let html = '';
  for (const [k, arr] of Object.entries(groups)) {
    if (!arr.length) continue;
    html +=
      `<div class="grp ${k === 'Terlambat' ? 'late' : ''}"><h2>${k} <span>${arr.length}</span></h2><div class="grp-b">` +
      arr
        .map((x) => {
          const dl = daysLeft(x.date);
          const whenTxt = x.done
            ? 'Selesai'
            : dl < 0
              ? `Terlambat ${Math.abs(dl)} hari`
              : dl === 0
                ? 'Hari ini'
                : dl === 1
                  ? 'Besok'
                  : `${dl} hari lagi`;
          return `<div class="tk p-${x.prio} ${x.done ? 'done' : ''} ${String(editId) === String(x.id) ? 'sel' : ''}">
                <input type="checkbox" data-c="${x.id}" ${x.done ? 'checked' : ''}>
                <div class="t"><b>${esc(x.name)}</b><small>${esc(x.course || '-')}${x.notes ? ' · ' + esc(x.notes) : ''}</small></div>
                <div class="when"><em class="${dl < 0 && !x.done ? 'warn' : ''}">${whenTxt}</em><small>${fmt(x.date)}</small></div>
                <div class="act"><button data-e="${x.id}">${svg('edit')}</button><button data-d="${x.id}">${svg('trash')}</button></div>
              </div>`;
        })
        .join('') +
      `</div></div>`;
  }
  $('#list').innerHTML = html || '<div class="emptyx">Tidak ada tugas yang sesuai filter.</div>';
}

$('#filters').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  curFilter = b.dataset.f;
  $$('#filters button').forEach((x) => x.classList.toggle('on', x === b));
  render();
};
$('#q').oninput = render;

// Update otomatis teks kolom Prioritas (readonly) saat tanggal deadline dipilih
$('#newForm').d.oninput = (e) => {
  $('#newForm').p.value = calcPrio(e.target.value);
};
$('#editForm').d.oninput = (e) => {
  $('#editForm').p.value = calcPrio(e.target.value);
};

$('#newBtn').onclick = () => {
  $('#newForm').reset();
  const today = iso(new Date());
  $('#newForm').d.value = today;
  $('#newForm').p.value = calcPrio(today);
  $('#modal').hidden = false;
};
$('#modalClose').onclick = () => ($('#modal').hidden = true);
$('#newForm').onsubmit = (e) => {
  e.preventDefault();
  const f = e.target,
    t = tasks();
  // Prioritas 100% otomatis dihitung dari deadline:
  // 1-3 hari (atau hari ini/lewat) = Tinggi
  // 4-6 hari = Sedang
  // 7 hari ke atas = Rendah
  t.push({
    id: Date.now(),
    name: f.n.value.trim(),
    course: f.c.value.trim(),
    date: f.d.value,
    prio: calcPrio(f.d.value),
    notes: f.m.value.trim(),
    done: false,
  });
  saveTasks(t);
  $('#modal').hidden = true;
  render();
};

$('#list').onclick = async (e) => {
  const t = tasks();
  if (e.target.dataset.c) {
    const item = t.find((x) => x.id == e.target.dataset.c);
    if (item) item.done = e.target.checked;
    saveTasks(t);
    render();
  } else if (e.target.closest('button[data-e]')) {
    const id = e.target.closest('button[data-e]').dataset.e;
    openEdit(id);
  } else if (e.target.closest('button[data-d]')) {
    const id = e.target.closest('button[data-d]').dataset.d;
    const taskItem = t.find((x) => String(x.id) === String(id));
    const taskName = taskItem ? `"${taskItem.name}"` : 'tugas ini';

    const ok = await showConfirm({
      title: 'Hapus Tugas',
      message: `Apakah Anda yakin ingin menghapus ${taskName}? Tindakan ini tidak dapat dibatalkan.`,
      okText: 'Ya, Hapus Tugas',
      cancelText: 'Batal',
      type: 'danger'
    });

    if (ok) {
      saveTasks(t.filter((x) => String(x.id) !== String(id)));
      if (editId == id) closeEdit();
      render();
    }
  }
};

function openEdit(id) {
  const item = tasks().find((x) => x.id == id);
  if (!item) return;
  editId = id;
  const f = $('#editForm');
  f.n.value = item.name;
  f.c.value = item.course || '';
  f.d.value = item.date;
  f.p.value = item.prio || calcPrio(item.date);
  f.m.value = item.notes || '';
  $('#layout').classList.add('editing');
  render();
}

function closeEdit() {
  editId = null;
  $('#layout').classList.remove('editing');
  render();
}
$('#fClose').onclick = closeEdit;
$('#editForm').onsubmit = (e) => {
  e.preventDefault();
  const f = e.target,
    t = tasks();
  const item = t.find((x) => x.id == editId);
  if (item) {
    item.name = f.n.value.trim();
    item.course = f.c.value.trim();
    item.date = f.d.value;
    item.prio = calcPrio(f.d.value); // Otomatis diperbarui berdasarkan deadline baru
    item.notes = f.m.value.trim();
    saveTasks(t);
  }
  closeEdit();
};

window.render = render;
window.addEventListener('studytrack:ready', render);
render();
