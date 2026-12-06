// ==========================================================================
// StudyTrack - Fitur Admin Kelola Pengguna (fitur/admin-pengguna/admin-pengguna.js)
// Logika admin pengguna: Load, Search, Reset Password, Ubah Role, Hapus Akun.
// ==========================================================================

let D = [];
const load = () =>
  api('GET', '/admin/overview')
    .then((r) => {
      D = r.users;
      render();
    })
    .catch((e) => alert(e.message));

function render() {
  const q = ($('#q').value || '').toLowerCase();
  $('#rows').innerHTML =
    D.filter(
      (u) =>
        u.username.toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q),
    )
      .map((u) => {
        const self = u.id == me().id;
        return `<tr>
          <td><div class="u"><div class="av">${avatar(u)}</div><div><b>${esc(u.username)}</b>${self ? ' (Anda)' : ''}<small>${esc(u.email || '-')}</small></div></div></td>
          <td><span class="role ${u.role === 'admin' ? 'admin' : ''}">${u.role === 'admin' ? 'Admin' : 'Mahasiswa'}</span></td>
          <td>${u.tasks.length}</td>
          <td>${u.tasks.filter((x) => x.done).length}</td>
          <td><div class="acts">
            <button data-a="pw" data-id="${u.id}">Reset Password</button>
            ${self ? '' : `<button data-a="role" data-id="${u.id}">${u.role === 'admin' ? 'Cabut Admin' : 'Jadikan Admin'}</button><button class="del" data-a="del" data-id="${u.id}">Hapus</button>`}
          </div></td>
        </tr>`;
      })
      .join('') ||
    '<tr><td colspan="5" style="text-align:center;padding:20px">Tidak ada pengguna ditemukan.</td></tr>';
}

$('#q').oninput = render;
$('#rows').onclick = async(e) => { 
  const b = e.target.closest('button');
  if (!b) return;
  const id = b.dataset.id,
    u = D.find((x) => x.id == id),
    a = b.dataset.a,
    err = (x) => alert(x.message);
  if (a === 'pw') {
    const p = prompt(`Password baru untuk ${u.username} (min. 6 karakter):`);
    if (!p) return;
    if (p.length < 6) return alert('Password minimal 6 karakter.');
    api('PUT', `/admin/users/${id}/password`, { password: p })
      .then(() => alert('Password berhasil diperbarui.'))
      .catch(err);
  }
  if (a === 'role') {
    api('PUT', `/admin/users/${id}/role`, { role: u.role === 'admin' ? 'user' : 'admin' })
      .then(load)
      .catch(err);
  }
  if (a === 'del') {
    const ok = await showConfirm({
      title: 'Hapus Pengguna',
      message: `Hapus pengguna "${u.username}" beserta seluruh data tugas & catatannya? Tindakan ini tidak dapat dibatalkan.`,
      okText: 'Ya, Hapus Pengguna',
      cancelText: 'Batal',
      type: 'danger'
    });
    if (ok) {
      api('DELETE', `/admin/users/${id}`)
        .then(() => {
          showToast(`Pengguna "${u.username}" berhasil dihapus.`, 'success');
          load();
        })
        .catch(err);
    }
  }
};

load();
