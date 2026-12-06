// Penyimpanan data di browser (localStorage) dengan antarmuka mirip API, supaya mudah disambungkan ke backend nanti
const _ls = {
  get() {
    try {
      return JSON.parse(localStorage.getItem('st_local'));
    } catch {
      return null;
    }
  },
  set(d) {
    localStorage.setItem('st_local', JSON.stringify(d));
  },
};
function _seed() {
  const f = (n) => {
      const x = new Date();
      x.setDate(x.getDate() + n);
      return x.toISOString().slice(0, 10);
    },
    t = (i, n, d, p, x) => ({
      id: Date.now() + i,
      name: n,
      date: f(d),
      prio: p,
      notes: '',
      done: !!x,
    });
  const d = {
    seq: 3,
    session: null,
    plans: {},
    users: [
      {
        id: 1,
        username: 'admin',
        email: 'admin@studytrack.id',
        phone: '',
        password: 'admin123',
        role: 'admin',
        avatar: '',
      },
      {
        id: 2,
        username: 'satrio',
        email: 'Mahasiswa@student.ac.id',
        phone: '',
        password: 'test',
        role: 'user',
        avatar: '',
      },
    ],
    notif: { 2: _notif0 },
    tasks: {
      2: [
        t(1, 'Menyusun dokumen SRS', 1, 'Tinggi'),
        t(2, 'Membuat ERD', 3, 'Sedang'),
        t(3, 'Membuat wireframe', 7, 'Sedang'),
        t(4, 'Melakukan konfigurasi jaringan', 2, 'Tinggi'),
        t(5, 'Membuat Diagram UML', -1, 'Sedang', 1),
      ],
    },
  };
  _ls.set(d);
  return d;
}
const _notif0 = {
  mail: 'Mahasiswa@student.ac.id',
  wa: '',
  onMail: true,
  onWa: true,
  rem: ['7', '3', '1'],
};
function local(m, u, b) {
  const db = _ls.get() || _seed(),
    iso = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    save = () => _ls.set(db),
    fail = (c, t) => {
      throw Object.assign(new Error(t), { status: c });
    };
  b = b || {};
  if (!db.v) {
    db.v = 2;
    if (db.users.some((x) => x.id === 2) && !db.notif[2]) db.notif[2] = _notif0;
    _ls.set(db);
  }
  const pub = (x) => ({
    id: x.id,
    username: x.username,
    email: x.email,
    phone: x.phone,
    role: x.role,
    avatar: x.avatar,
  });
  const find = (n) =>
    db.users.find((x) => x.username.toLowerCase() === String(n || '').toLowerCase());
  const cur = () => db.users.find((x) => x.id === db.session) || fail(401, 'Belum login');
  const adm = () => cur().role === 'admin' || fail(403, 'Khusus admin');
  const okU = (n) =>
    /^[\w.\-]{3,30}$/.test(n) ||
    fail(400, 'Username 3-30 karakter (huruf, angka, titik, strip, garis bawah).');
  const pw = (p) => String(p || '').length >= 6 || fail(400, 'Password minimal 6 karakter.');
  const id = +(u.match(/\/(\d+)/) || [])[1],
    tg = (self) => {
      const x = db.users.find((y) => y.id === id) || fail(404, 'Pengguna tidak ditemukan.');
      if (self && x.id === cur().id) fail(400, 'Tidak bisa mengubah akun sendiri.');
      return x;
    };
  switch (m + ' ' + u.replace(/\/\d+/, '/:id')) {
    case 'POST /auth/register':
      okU(b.username);
      if (!/^\S+@\S+\.\S+$/.test(b.email || '')) fail(400, 'Email tidak valid.');
      if (b.phone && !/^\d{8,15}$/.test(b.phone)) fail(400, 'Nomor telepon harus angka 8-15 digit.');
      pw(b.password);
      if (find(b.username)) fail(409, 'Username sudah dipakai.');
      db.users.push({
        id: db.seq++,
        username: b.username,
        email: b.email,
        phone: b.phone || '',
        password: b.password,
        role: 'user',
        avatar: '',
      });
      save();
      return { ok: true };
    case 'POST /auth/login': {
      const x = find(b.username);
      if (!x || x.password !== b.password) fail(401, 'Username atau password salah.');
      db.session = x.id;
      save();
      return pub(x);
    }
    case 'POST /auth/logout':
      db.session = null;
      save();
      return { ok: true };
    case 'POST /auth/reset': {
      const x = find(b.username);
      if (
        !x ||
        x.email.toLowerCase() !==
          String(b.email || '')
            .trim()
            .toLowerCase()
      )
        fail(400, 'Username dan email tidak cocok.');
      pw(b.password);
      x.password = b.password;
      save();
      return { ok: true };
    }
    case 'GET /me':
      return pub(cur());
    case 'PUT /me': {
      const x = cur();
      if (b.username !== undefined && b.username !== x.username) {
        okU(b.username);
        if (
          db.users.some(
            (y) => y.id !== x.id && y.username.toLowerCase() === b.username.toLowerCase(),
          )
        )
          fail(409, 'Username sudah dipakai.');
        x.username = b.username;
      }
      if (b.password) {
        pw(b.password);
        x.password = b.password;
      }
      if (b.avatar !== undefined) x.avatar = b.avatar;
      save();
      return pub(x);
    }
    case 'GET /bootstrap': {
      const x = cur();
      return {
        user: pub(x),
        tasks: db.tasks[x.id] || [],
        plans: db.plans[x.id] || [],
        notif: db.notif[x.id] || null,
      };
    }
    case 'PUT /tasks':
      db.tasks[cur().id] = b;
      save();
      return { ok: true };
    case 'PUT /plans':
      db.plans[cur().id] = b;
      save();
      return { ok: true };
    case 'PUT /notif':
      if (b.mail && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(b.mail))
        fail(400, 'Format email tidak valid.');
      if (b.wa && !/^\d{8,15}$/.test(b.wa)) fail(400, 'Nomor telepon harus angka 8-15 digit.');
      db.notif[cur().id] = b;
      save();
      return { ok: true };
    case 'GET /admin/overview':
      adm();
      return {
        users: db.users.map((x) => ({
          ...pub(x),
          tasks: (db.tasks[x.id] || []).map((t) => ({ done: t.done, prio: t.prio })),
          mins: (db.plans[x.id] || []).reduce((s, p) => s + p.min, 0),
        })),
      };
    case 'GET /admin/notifications': {
      adm();
      const today = new Date().setHours(0, 0, 0, 0),
        items = [];
      db.users.forEach((x) => {
        const n = db.notif[x.id];
        if (!n) return;
        (db.tasks[x.id] || [])
          .filter((t) => !t.done)
          .forEach((t) =>
            (n.rem || []).forEach((h) => {
              const d = new Date(t.date + 'T00:00');
              d.setDate(d.getDate() - h);
              [
                ['Email', n.onMail, n.mail, /^\S+@\S+\.\S+$/],
                ['WhatsApp', n.onWa, n.wa, /^\+?\d{8,15}$/],
              ].forEach(([c, on, to, re]) => {
                if (!on) return;
                const ok = re.test(to || '');
                items.push({
                  user: x.username,
                  channel: c,
                  to: to || '-',
                  task: t.name,
                  h: +h,
                  date: iso(d),
                  status: !ok ? 'Tidak Terkirim' : d > today ? 'Tertunda' : 'Berhasil',
                  note: !ok
                    ? to
                      ? 'Format tujuan tidak valid'
                      : c === 'Email'
                        ? 'Alamat email belum diisi'
                        : 'Nomor WhatsApp belum diisi'
                    : d > today
                      ? 'Dijadwalkan'
                      : 'Terkirim',
                });
              });
            }),
          );
      });
      return { items: items.sort((a, b) => b.date.localeCompare(a.date)) };
    }
    case 'PUT /admin/users/:id/password':
      adm();
      pw(b.password);
      tg().password = b.password;
      save();
      return { ok: true };
    case 'PUT /admin/users/:id/role':
      adm();
      if (!['user', 'admin'].includes(b.role)) fail(400, 'Role tidak valid.');
      tg(1).role = b.role;
      save();
      return { ok: true };
    case 'DELETE /admin/users/:id':
      adm();
      tg(1);
      db.users = db.users.filter((x) => x.id !== id);
      [db.tasks, db.plans, db.notif].forEach((o) => delete o[id]);
      save();
      return { ok: true };
  }
  fail(404, 'Endpoint tidak ditemukan.');
}

// Konfigurasi URL backend (default: http://localhost:5000 atau relatif jika di-host bersamaan)
const API_BASE = window.STUDYTRACK_BACKEND_URL || (location.port === '5000' ? '' : 'http://localhost:5000');

const api = async (m, u, b) => {
  try {
    const token = localStorage.getItem('st_bearer_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const opts = {
      method: m,
      headers,
      credentials: 'include'
    };
    if (b && m !== 'GET') opts.body = JSON.stringify(b);
    
    const res = await fetch(`${API_BASE}${u}`, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw Object.assign(new Error(data.message || 'Request gagal'), { status: res.status });
    }

    // Simpan token jika didapat dari login
    if (u === '/auth/login' && data.token) {
      localStorage.setItem('st_bearer_token', data.token);
    }
    if (u === '/auth/logout') {
      localStorage.removeItem('st_bearer_token');
    }

    return data;
  } catch (err) {
    // Jika backend belum dijalankan atau tidak terjangkau (network error), fallback ke localStorage
    if (err instanceof TypeError) {
      // fetch gagal karena jaringan (pesan error beda tiap browser: Chrome 'Failed to fetch', Safari 'Load failed', Firefox 'NetworkError')
      console.warn('Backend tidak terjangkau, menggunakan penyimpanan lokal (localStorage):', u);
      return local(m, u, b);
    }
    throw err;
  }
};
