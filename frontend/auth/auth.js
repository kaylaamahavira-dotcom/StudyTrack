// ==========================================================================
// StudyTrack - Fitur Auth (fitur/auth/auth.js)
// Logika autentikasi: Login, Register, Lupa Password, Animasi Slide.
// ==========================================================================

const $ = (s) => document.querySelector(s),
  box = $('#box');
const post = (u, b) => api('POST', '/auth' + u, b);
const goHome = (u) =>
  location.replace(
    u.role === 'admin' ? '../admin/admin.html' : '../dashboard/dashboard.html',
  );
const msg = (f, t, ok) => {
  const m = f.querySelector('.msg');
  m.textContent = t;
  m.className = 'msg' + (ok ? ' ok' : '');
};

api('GET', '/me')
  .then(goHome)
  .catch(() => {});

const run = (f, fn) => {
  f.onsubmit = async (e) => {
    e.preventDefault();
    msg(f, '');
    const b = f.querySelector('.btn');
    b.disabled = true;
    try {
      await fn(f);
    } catch (x) {
      msg(f, x.message);
    }
    b.disabled = false;
  };
};

$('#goReg').onclick = () => box.classList.add('active');
$('#goLogin').onclick = () => box.classList.remove('active');
const ovTitle = $('.ovL h2');
const ovP1 = $('.ovL p:nth-of-type(1)');
const ovP2 = $('.ovL p:nth-of-type(2)');
const ovBtn = $('#goReg');

$('#toReset').onclick = (e) => {
  e.preventDefault();
  $('#fLogin').classList.add('hide');
  $('#fReset').classList.remove('hide');
  if (ovTitle) ovTitle.textContent = 'Lupa Password?';
  if (ovP1) ovP1.textContent = 'Jangan khawatir, masukkan username dan email terdaftar untuk memperbarui kata sandi Anda.';
  if (ovP2) ovP2.innerHTML = 'Atau ingin membuat akun baru? <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px"><path d="M12 4v16M6 14l6 6 6-6" /></svg>';
  if (ovBtn) ovBtn.textContent = 'Daftar Baru';
};

$('#toLogin').onclick = (e) => {
  e.preventDefault();
  $('#fReset').classList.add('hide');
  $('#fLogin').classList.remove('hide');
  if (ovTitle) ovTitle.textContent = 'Halo, Teman!';
  if (ovP1) ovP1.textContent = 'Sebelum memulai, silakan buat akun jika belum memilikinya';
  if (ovP2) ovP2.innerHTML = 'Ketuk button dibawah ini untuk membuat akun anda <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px"><path d="M12 4v16M6 14l6 6 6-6" /></svg>';
  if (ovBtn) ovBtn.textContent = 'Sign Up';
};

run($('#fLogin'), async (f) =>
  goHome(await post('/login', { username: f.u.value.trim(), password: f.p.value })),
);

run($('#fReg'), async (f) => {
  const email = f.e.value.trim(),
    phone = f.t.value.trim();
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(email))
    throw new Error('Format email tidak valid. Contoh: nama@domain.com');
  if (phone && !/^\d{8,15}$/.test(phone))
    throw new Error('Nomor telepon harus angka saja (8-15 digit).');
  if (f.p.value.length < 6) throw new Error('Password minimal 6 karakter.');
  await post('/register', {
    username: f.u.value.trim(),
    email: f.e.value.trim(),
    password: f.p.value,
    phone: f.t.value.trim(),
  });
  f.reset();
  msg(f, 'Akun dibuat! Silakan Sign In.', true);
  setTimeout(() => {
    box.classList.remove('active');
    msg(f, '');
  }, 900);
});

run($('#fReset'), async (f) => {
  await post('/reset', {
    username: f.u.value.trim(),
    email: f.e.value.trim(),
    password: f.p.value,
  });
  msg(f, 'Password diperbarui. Silakan Sign In.', true);
  setTimeout(() => {
    $('#toLogin').click();
    f.reset();
    msg(f, '');
  }, 900);
});
