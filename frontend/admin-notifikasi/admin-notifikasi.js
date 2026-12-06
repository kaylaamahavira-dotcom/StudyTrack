// ==========================================================================
// StudyTrack - Fitur Admin Riwayat Notifikasi (fitur/admin-notifikasi/admin-notifikasi.js)
// Logika riwayat notifikasi: Load Log, Filter Status, Search Pengguna/Tugas.
// ==========================================================================

let D = [],
  f = '';
const cls = (s) => (s === 'Tidak Terkirim' ? 'Gagal' : s);

function render() {
  const q = ($('#q').value || '').toLowerCase(),
    c = (s) => D.filter((x) => x.status === s).length;
  $('#nAll').textContent = D.length;
  $('#nOk').textContent = c('Berhasil');
  $('#nWait').textContent = c('Tertunda');
  $('#nFail').textContent = c('Tidak Terkirim');
  $('#rows').innerHTML =
    D.filter((x) => (!f || x.status === f) && (x.user + x.task).toLowerCase().includes(q))
      .map(
        (x) =>
          `<tr>
            <td>${fmt(x.date)}</td>
            <td>${esc(x.user)}</td>
            <td>${x.channel}<small>${esc(x.to)}</small></td>
            <td>${esc(x.task)}</td>
            <td>H-${x.h}</td>
            <td><span class="b ${cls(x.status)}">${x.status}</span></td>
            <td>${esc(x.note || '')}</td>
          </tr>`,
      )
      .join('') ||
    '<tr><td colspan="7" style="text-align:center;padding:20px">Belum ada riwayat notifikasi.</td></tr>';
}

function loadLogs() {
  return api('GET', '/admin/notifications')
    .then((r) => {
      D = r.items || [];
      render();
    })
    .catch((e) => alert(e.message));
}

$('#q').oninput = render;
$('#filters').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  f = b.dataset.f;
  $$('#filters button').forEach((x) => x.classList.toggle('on', x === b));
  render();
};

// Form Uji Coba Kirim Notifikasi WhatsApp
const formTest = $('#formTestWa');
const resultEl = $('#testResult');
const btnSubmit = $('#btnTestSubmit');

if (formTest) {
  formTest.onsubmit = async (e) => {
    e.preventDefault();
    const phone = $('#testPhone').value.trim();
    const message = $('#testMsg').value.trim();

    if (!phone || !message) {
      alert('Nomor telepon dan pesan wajib diisi.');
      return;
    }

    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Mengirim...';
    resultEl.style.display = 'none';
    resultEl.className = 'test-result';

    try {
      const res = await api('POST', '/admin/wa/test', { phone, message });
      resultEl.style.display = 'block';
      if (res.success) {
        resultEl.className = 'test-result ok';
        resultEl.innerHTML = `✅ <b>Berhasil Terkirim!</b> Pesan WhatsApp berhasil diterima oleh gateway Fonnte.<br><small style="color:#1e7e34">Detail: ${esc(res.detail || 'Pesan berhasil dikirim')}</small>`;
      } else {
        resultEl.className = 'test-result err';
        resultEl.innerHTML = `❌ <b>Pengiriman Gagal:</b> ${esc(res.detail || 'Terjadi kesalahan')}<br><small style="color:#721c24">Pastikan FONNTE_TOKEN di backend/.env sudah diisi dan nomor WA terhubung.</small>`;
      }
    } catch (err) {
      resultEl.style.display = 'block';
      resultEl.className = 'test-result err';
      resultEl.innerHTML = `❌ <b>Error:</b> ${esc(err.message || 'Gagal menghubungi server backend')}`;
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Kirim Pesan Uji Coba';
      loadLogs();
    }
  };
}

// Tombol Proses Antrean Tertunda Manual
const btnPending = $('#btnSendPending');
if (btnPending) {
  btnPending.onclick = async () => {
    const ok = await showConfirm({
      title: 'Proses Antrean WhatsApp',
      message: 'Jalankan proses pengiriman sekarang untuk semua notifikasi WhatsApp yang tertunda?',
      okText: 'Ya, Jalankan Sekarang',
      cancelText: 'Batal',
      type: 'info'
    });

    if (!ok) return;

    btnPending.disabled = true;
    btnPending.textContent = '⏳ Memproses...';

    try {
      const res = await api('POST', '/admin/wa/send-pending');
      const r = res.result || {};
      showToast(`Selesai! Diproses: ${r.total || 0}, Berhasil: ${r.success || 0}, Gagal: ${r.failed || 0}`, 'success', 'Antrean Diproses');
      loadLogs();
    } catch (err) {
      showToast('Gagal memproses antrean: ' + (err.message || err), 'error');
    } finally {
      btnPending.disabled = false;
      btnPending.textContent = '⚡ Proses Antrean Tertunda';
    }
  };
}

loadLogs();
