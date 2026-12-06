
// ==========================================================================
// StudyTrack - Fitur Notifications
// US-03: Profil dan Preferensi Notifikasi
// Validasi Email dan Nomor Telepon sebelum pengaturan disimpan.
// ==========================================================================

// ==========================================================================
// VALIDASI (BUG-02)
// ==========================================================================

// Email: ada teks sebelum @, ada domain, dan domain punya titik + TLD (min. 2 huruf).
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/;
// Telepon: hanya angka, 8-15 digit (sama dengan aturan di riwayat notifikasi admin).
const PHONE_MIN = 8,
  PHONE_MAX = 15;
const PHONE_RE = new RegExp(`^\\d{${PHONE_MIN},${PHONE_MAX}}$`);

const isValidEmail = (v) => EMAIL_RE.test(String(v || '').trim());
const isValidPhone = (v) => PHONE_RE.test(String(v || '').trim());

function render() {
  if (typeof me !== 'function') return;

  const u = me();
  if (!u) return; // data user belum dimuat (render dipanggil lagi saat 'studytrack:ready')

  const n = (typeof notif === 'function' ? notif() : null) || {
    mail: u.email || '',
    wa: u.phone || '',
    onMail: true,
    onWa: false,
    rem: ['7', '3', '1'],
  };

  // Menampilkan preferensi notifikasi
  $('#onMail').checked = !!n.onMail;
  $('#mail').value = n.mail || u.email || '';
  $('#onWa').checked = !!n.onWa;
  $('#wa').value = n.wa || u.phone || '';

  // Menampilkan pilihan reminder
  const remList = (n.rem || []).map((x) => String(x));

  $$('.rem').forEach((c) => {
    c.checked = remList.includes(String(c.value));
  });

  // Menampilkan status WhatsApp
  updateWaStatus();

  // Log simulasi pengiriman berdasarkan deadline tugas
  const remDays = $$('.rem:checked').map((c) =>
    parseInt(c.value, 10)
  );

  const t = tasks().filter((x) => !x.done);
  const hits = [];

  t.forEach((x) => {
    const d = daysLeft(x.date);

    if (remDays.includes(d)) {
      if ($('#onMail').checked && $('#mail').value) {
        hits.push({
          ch: 'Email',
          to: $('#mail').value,
          h: d,
          task: x.name
        });
      }

      if ($('#onWa').checked && $('#wa').value) {
        hits.push({
          ch: 'WhatsApp',
          to: $('#wa').value,
          h: d,
          task: x.name
        });
      }
    }
  });

  $('#log').innerHTML = hits.length
    ? hits.map((h) =>
        `<div class="item"><b>[${h.ch}]</b> <span class="n">${esc(h.task)} (H-${h.h})</span> <small>ke ${esc(h.to)}</small></div>`
      ).join('')
    : '<div class="empty">Tidak ada pengingat yang aktif untuk hari ini.</div>';
}

// ==========================================================================
// UPDATE STATUS WHATSAPP
// ==========================================================================

function updateWaStatus() {
  const waStatusLabel = $('#onWa').checked
    ? '<span style="color:#10b981;font-weight:600;">(Aktif)</span>'
    : '<span style="color:#ef4444;font-weight:600;">(Nonaktif - Pengiriman Stop)</span>';

  const waLabelEl = $('#onWa').closest('.chan')?.querySelector('b');

  if (waLabelEl) {
    waLabelEl.innerHTML = `WhatsApp ${waStatusLabel}`;
  }
}

$('#onWa').onchange = updateWaStatus;

// ==========================================================================
// UPDATE STATUS EMAIL
// ==========================================================================

function updateMailStatus() {
  const mailStatusLabel = $('#onMail').checked
    ? '<span style="color:#10b981;font-weight:600;">(Aktif)</span>'
    : '<span style="color:#ef4444;font-weight:600;">(Nonaktif - Pengiriman Stop)</span>';

  const mailLabelEl = $('#onMail').closest('.chan')?.querySelector('b');
  
  if (mailLabelEl) {
    mailLabelEl.innerHTML = `Email ${mailStatusLabel}`;
  } 

  $('#mail').disabled = !$('#onMail').checked;
}

$('#onMail').onchange = updateMailStatus;
updateMailStatus();

// ==========================================================================
// US-03: VALIDASI DAN SIMPAN PREFERENSI NOTIFIKASI
// ==========================================================================

$('#save').onclick = () => {

  // Ambil nilai input
  const mail = $('#mail').value.trim();
  const wa = $('#wa').value.trim();

  const onMail = $('#onMail').checked;
  const onWa = $('#onWa').checked;

  // BUG-02: validasi format SEBELUM data disimpan.
  // Jika tidak valid -> tampilkan pesan kesalahan dan JANGAN panggil API.
  if (mail && !isValidEmail(mail)) {
    showToast(
      'Format email tidak valid. Contoh yang benar: nama@domain.com (harus ada @ dan domain).',
      'error'
    );
    $('#mail').focus();
    return;
  }

  if (wa && !isValidPhone(wa)) {
    showToast(
      `Nomor telepon tidak valid. Gunakan angka saja (${PHONE_MIN}-${PHONE_MAX} digit), tanpa huruf, spasi, atau simbol.`,
      'error'
    );
    $('#wa').focus();
    return;
  }

  // Email wajib diisi jika notifikasi Email aktif
  if (onMail && !mail) {
    showToast('Email wajib diisi jika notifikasi Email diaktifkan.', 'error');
    $('#mail').focus();
    return;
  }

  // Nomor telepon wajib diisi jika WhatsApp aktif
  if (onWa && !wa) {
    showToast('Nomor telepon wajib diisi jika WhatsApp diaktifkan.', 'error');
    $('#wa').focus();
    return;
  }

  // Ambil pilihan reminder
  const rem = $$('.rem:checked').map((c) => c.value);

  // Data preferensi yang akan disimpan
  const payload = {
    mail,
    wa,
    onMail,
    onWa,
    rem,
  };

  // Kirim data ke backend
  api('PUT', '/notif', payload)
    .then(() => {

      if (typeof S !== 'undefined') {
        S.notif = payload;
      }

      const msg = payload.onWa
        ? 'Pengaturan berhasil disimpan! Pengingat WhatsApp AKTIF.'
        : 'Pengaturan berhasil disimpan! Pengingat WhatsApp DINONAKTIFKAN.';

      showToast(msg, 'success');

      render();
    })
    .catch((e) => {
      showToast(e.message || 'Gagal menyimpan pengaturan.', 'error');
    });
};

// ==========================================================================
// INISIALISASI
// ==========================================================================

window.render = render;

window.addEventListener('studytrack:ready', render);

render();
