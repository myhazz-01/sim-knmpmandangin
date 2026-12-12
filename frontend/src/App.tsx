import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor, LayoutDashboard, Globe, LogOut, Users, Database, FileText, Settings as SettingsIcon,
  Plus, Trash2, Save, RefreshCw, ShieldCheck, Mail, Phone, MapPin, Snowflake, Wallet, Building2,
  Download, ChevronRight, Lock, Receipt, TrendingUp
} from 'lucide-react';
import { api, getSessionToken, publicGet, setSessionToken } from './api';
import { APP_NAME } from './config';
import { money, dateNow, rentangPeriode, Periode } from './utils';
import PublicSite from './PublicSite';
import ContentManager from './ContentManager';
import Kasir from './Kasir';
import SettingsPage, { quickPinActive, checkQuickPin } from './Settings';
import FinanceCategories from './FinanceCategories';
import PeriodFilter from './PeriodFilter';

const FinanceChart = lazy(() => import('./FinanceChart'));
const TrendChart = lazy(() => import('./TrendChart'));

declare global { interface Window { google?: any; } }

const ROLES: Record<string, string> = {
  SUPER_ADMIN: 'Master User / Super Admin', ADMIN: 'Admin', MANAJER_OPERASIONAL: 'Manajer Operasional',
  KEPALA_PRODUKSI: 'Kepala Produksi', PENJAMIN_MUTU: 'Penjamin Mutu',
  ADMIN_KEUANGAN: 'Administrasi Keuangan', OPERATOR_UNIT: 'Operator Unit'
};
const ROLE_CHOICES = Object.entries(ROLES).filter(([k]) => k !== 'SUPER_ADMIN');
const MODULES = [
  { id: 'operasional', label: 'Operasional Unit', permission: 'ops', icon: Snowflake },
  { id: 'keuangan', label: 'Keuangan', permission: 'finance', icon: Wallet },
  { id: 'sdm', label: 'Data SDM', permission: 'hr', icon: Users }
];
const UNIT_OPTIONS = ['Gudang Beku (Cold Storage & ABF)', 'Pabrik Es', 'Kios Perbekalan', 'Sekretariat'];
const blankContent = {
  brandName: 'KNMP Pulau Mandangin', tagline: 'Kampung Nelayan Merah Putih • Kab. Sampang, Jawa Timur',
  heroTitle: 'Pusat Rantai Dingin & Ekosistem Perikanan Terpadu Pulau Mandangin',
  heroSubtitle: 'Platform digital dan pengelolaan kawasan perikanan KNMP Pulau Mandangin yang menghubungkan hasil tangkapan nelayan lokal dengan standar mutu modern, transparansi operasional, dan peluang kerja sama mitra strategis.',
  aboutText: 'KNMP Pulau Mandangin diarahkan untuk memperkuat ekonomi pesisir melalui sarana perikanan, rantai dingin, peningkatan mutu hasil tangkapan, serta tata kelola yang transparan.',
  contactEmail: '', contactPhone: '', contactAddress: 'Pulau Mandangin, Kecamatan Sampang, Kabupaten Sampang, Jawa Timur',
  stageBadge: 'Tahap Pembangunan & Persiapan Operasional',
  units: [
    { id: 'u1', name: 'Gudang Beku (Cold Storage & ABF)', summary: 'Direncanakan untuk penerimaan ikan nelayan/pemasok, pembekuan cepat (Air Blast Freezer), pemantauan suhu ruang simpan, serta pengelolaan stok dan distribusi.', status: 'Tahap Persiapan', points: ['Penerimaan & sortir ikan', 'Siklus pembekuan ABF', 'Monitoring suhu & stok'] },
    { id: 'u2', name: 'Pabrik Es', summary: 'Direncanakan untuk memenuhi kebutuhan es balok dan es slurry guna menjaga rantai dingin melaut maupun penanganan pascapanen di darat.', status: 'Tahap Persiapan', points: ['Produksi es balok & slurry', 'Stok & distribusi nelayan', 'Pencatatan air & listrik'] },
    { id: 'u3', name: 'Kios Perbekalan', summary: 'Direncanakan untuk menyediakan kebutuhan operasional melaut dan perlengkapan pendukung nelayan secara terdata dan transparan.', status: 'Tahap Persiapan', points: ['Manajemen stok barang', 'Pencatatan transaksi', 'Laporan persediaan'] }
  ], fishCatalog: [], gallery: [], articles: []
};

type User = { id: string; email: string; nama: string; role: string; unit: string; status: string };
type RecordItem = { id: string; modul: string; tanggal: string; unit: string; kategori: string; judul: string; keterangan: string; nominal: number; jenis: string; status: string; nama: string; email: string; jabatan: string; volume: number; satuan: string };
type Summary = { summary: any; byUnit: { unit: string; total: number }[]; recent: any[]; audit: any[]; trend: any[]; generatedAt: string };

const blankRecordForm = () => ({ tanggal: dateNow(), unit: 'Gudang Beku (Cold Storage & ABF)', kategori: '', judul: '', keterangan: '', volume: '', satuan: 'kg', jenis: 'PEMASUKAN', nominal: '', status: 'Tercatat', nama: '', email: '', jabatan: '' });

export default function App() {
  const [screen, setScreen] = useState<'public' | 'login' | 'dashboard' | 'records' | 'users' | 'content' | 'partners' | 'kasir' | 'settings'>('public');
  const [publicContent, setPublicContent] = useState<any>(blankContent);
  const [user, setUser] = useState<User | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [module, setModule] = useState('operasional');
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [form, setForm] = useState<any>(blankRecordForm());
  const [editingId, setEditingId] = useState('');
  const [periode, setPeriode] = useState<Periode>('semua');
  const [customRange, setCustomRange] = useState({ from: '', to: '' });
  const [dashPeriode, setDashPeriode] = useState<Periode>('bulanan');
  const [dashCustom, setDashCustom] = useState({ from: '', to: '' });
  const [financeCategories, setFinanceCategories] = useState<any[]>([]);
  const [partnerForm, setPartnerForm] = useState({ nama: '', instansi: '', email: '', telepon: '', pesan: '', topik: 'Kemitraan Pasokan Ikan / Buyer' });
  const [accessForm, setAccessForm] = useState({ nama: '', email: '', roleDiminta: 'OPERATOR_UNIT', unit: '', alasan: '' });
  const [contentDraft, setContentDraft] = useState<any>(blankContent);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('knmp_theme') as any) || 'light');
  const [locked, setLocked] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);

  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); localStorage.setItem('knmp_theme', theme); }, [theme]);

  const isMaster = user?.role === 'SUPER_ADMIN';
  const roleGrants: Record<string, string[]> = {
    ADMIN: ['ops', 'finance', 'hr', 'content', 'partners', 'users', 'kasir'],
    MANAJER_OPERASIONAL: ['ops', 'finance', 'hr', 'content', 'kasir'],
    KEPALA_PRODUKSI: ['ops', 'hr', 'content'], PENJAMIN_MUTU: ['ops', 'content'],
    ADMIN_KEUANGAN: ['finance', 'content', 'kasir'], OPERATOR_UNIT: ['ops']
  };
  const can = useCallback((p: string) => isMaster || (roleGrants[user?.role || ''] || []).includes(p), [user, isMaster]);

  const notify = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(''), 3500); };
  const loadPublic = useCallback(async () => {
    try { const data: any = await publicGet(); setPublicContent({ ...blankContent, ...(data.content || {}) }); }
    catch (e: any) { setError(e.message); }
  }, []);
  const refreshDashboard = useCallback(async () => {
    if (!getSessionToken()) return;
    setLoading(true);
    try {
      const range = rentangPeriode(dashPeriode, dashCustom.from, dashCustom.to);
      const data: any = await api('dashboard.summary', { from: range.from, to: range.to });
      setSummary(data);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [dashPeriode, dashCustom]);
  const refreshRecords = useCallback(async (mod = module) => {
    if (!user) return;
    setLoading(true);
    try {
      const range = rentangPeriode(periode, customRange.from, customRange.to);
      const data: any = await api('records.list', { module: mod, from: range.from, to: range.to });
      setRecords(data.items || []);
    } catch (e: any) { setError(e.message); setRecords([]); }
    finally { setLoading(false); }
  }, [user, module, periode, customRange]);
  const refreshUsers = useCallback(async () => {
    if (!user || !isMaster) return;
    setLoading(true);
    try { const data: any = await api('users.list'); setUsers(data.users || []); setRequests(data.requests || []); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [user, isMaster]);
  const refreshPartners = useCallback(async () => {
    try { const data: any = await api('partners.list'); setPartners(data.items || []); }
    catch (e: any) { setError(e.message); }
  }, []);

  useEffect(() => { loadPublic(); }, [loadPublic]);
  useEffect(() => {
    const token = getSessionToken();
    if (!token) return;
    (async () => {
      try { const me: any = await api('auth.me'); setUser(me); setScreen('dashboard'); }
      catch { setSessionToken(''); }
    })();
  }, []);
  useEffect(() => { if (user && screen === 'dashboard') refreshDashboard(); }, [user, screen, refreshDashboard]);
  useEffect(() => { if (user && screen === 'records') refreshRecords(module); }, [user, screen, module, refreshRecords]);
  useEffect(() => { if (user && screen === 'users' && isMaster) refreshUsers(); }, [user, screen, isMaster, refreshUsers]);
  useEffect(() => { if (user && screen === 'partners') refreshPartners(); }, [user, screen, refreshPartners]);

  const onGoogleCredential = useCallback(async (response: any) => {
    setError(''); setLoading(true);
    try {
      const result: any = await api('auth.login', { idToken: response.credential }, '');
      setSessionToken(result.token); setUser(result.user); setScreen('dashboard'); notify('Login berhasil. Selamat datang, ' + result.user.nama + '.');
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    if (screen !== 'login') return;
    let attempts = 0;
    const setup = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({ client_id: (window as any).__KNMP_CLIENT_ID || '', callback: onGoogleCredential });
        const el = document.getElementById('google-signin');
        if (el) window.google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', width: 280, text: 'signin_with' });
      } else if (attempts++ < 20) window.setTimeout(setup, 300);
    };
    (async () => {
      try { const cfg: any = await publicGet('auth.config'); (window as any).__KNMP_CLIENT_ID = cfg.googleClientId || ''; setup(); }
      catch (e: any) { setError(e.message); }
    })();
  }, [screen, onGoogleCredential]);

  async function logout() {
    try { await api('auth.logout', {}); } catch { }
    setSessionToken(''); setUser(null); setSummary(null); setRecords([]); setScreen('public'); notify('Anda telah keluar.');
  }
  async function submitAccess(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true);
    try { await api('auth.requestAccess', accessForm, ''); notify('Permintaan akses terkirim. Tunggu persetujuan Master User.'); setAccessForm({ nama: '', email: '', roleDiminta: 'OPERATOR_UNIT', unit: '', alasan: '' }); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }
  async function submitPartner(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true);
    try { await api('partners.submit', partnerForm, ''); notify('Pesan kemitraan terkirim. Terima kasih.'); setPartnerForm({ nama: '', instansi: '', email: '', telepon: '', pesan: '', topik: 'Kemitraan Pasokan Ikan / Buyer' }); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }
  async function saveRecord(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await api('records.save', { module, id: editingId || undefined, values: form });
      notify('Data berhasil disimpan.'); setEditingId(''); setForm({ ...blankRecordForm(), unit: user?.unit || 'Gudang Beku (Cold Storage & ABF)' });
      await refreshRecords(module); await refreshDashboard();
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }
  function editRecord(r: RecordItem) { setEditingId(r.id); setForm({ ...r }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  async function deleteRecord(id: string) {
    if (!confirm('Yakin ingin menghapus data ini?')) return;
    try { await api('records.delete', { module, id }); notify('Data dihapus.'); await refreshRecords(module); await refreshDashboard(); }
    catch (e: any) { setError(e.message); }
  }
  async function approve(id: string, decision: string, role: string) {
    try { await api('users.approve', { requestId: id, decision, role }); notify('Permintaan diproses.'); await refreshUsers(); await refreshDashboard(); }
    catch (e: any) { setError(e.message); }
  }
  async function updateUser(id: string, status: string) {
    try { await api('users.update', { id, status }); notify('Status akun diperbarui.'); await refreshUsers(); }
    catch (e: any) { setError(e.message); }
  }
  async function saveContent(e?: React.FormEvent) {
    e?.preventDefault();
    // Katalog, galeri, dan artikel dikelola di sheet sendiri — jangan ikut tersimpan ke JSON konten.
    const { fishCatalog, gallery, articles, ...konten } = contentDraft || {};
    try { await api('content.save', { content: konten }); await loadPublic(); notify('Konten website diperbarui.'); }
    catch (err: any) { setError(err.message); }
  }
  async function exportXlsx() {
    setLoading(true);
    try {
      const XLSX = await import('xlsx');
      const modules = ['operasional', 'keuangan', 'sdm'];
      const workbook = XLSX.utils.book_new();
      for (const m of modules) {
        try {
          const data: any = await api('records.list', { module: m });
          const rows = data.items || [];
          if (rows.length) XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), m.slice(0, 31));
        } catch { }
      }
      try { const inv: any = await api('invoices.list', {}); if (inv.items?.length) XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(inv.items.map((i: any) => ({ ...i, items: JSON.stringify(i.items) }))), 'Tagihan'); } catch { }
      if (!workbook.SheetNames.length) XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([['Tidak ada data yang dapat diekspor']]), 'Ringkasan');
      XLSX.writeFile(workbook, `Laporan_SIM_KNMP_${dateNow()}.xlsx`);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }
  async function exportDashboardPdf() {
    if (!dashboardRef.current) return;
    setLoading(true);
    try {
      const mod: any = await import('html2pdf.js');
      const html2pdf = mod.default || mod;
      await html2pdf().set({ margin: 8, filename: `Dashboard_KNMP_${dateNow()}.pdf`, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' } }).from(dashboardRef.current).save();
    } catch { notify('Gagal membuat PDF, gunakan tombol Cetak sebagai alternatif.'); }
    finally { setLoading(false); }
  }

  const visibleModules = MODULES.filter(m => can(m.permission));
  const currencyData = summary ? [{ name: 'Pemasukan', jumlah: summary.summary.income }, { name: 'Pengeluaran', jumlah: summary.summary.expense }] : [];
  const categoryOptions = useMemo(() => financeCategories.filter(c => c.jenis === (form.jenis || 'PEMASUKAN') && c.aktif !== 'TIDAK'), [financeCategories, form.jenis]);

  if (locked && user) return <LockOverlay onUnlock={() => setLocked(false)} />;

  return <div className="min-h-screen">
    {screen === 'public' && <div className="stage-banner"><span>⚠ TAHAP PERSIAPAN · DATA DUMMY SIMULASI</span><small>KNMP Pulau Mandangin, Kab. Sampang — Siap diakses via HP maupun Laptop</small>{!user && <button className="btn btn-outline sm" onClick={() => setScreen('login')}><Lock size={13} /> Login Pengelola / Editor</button>}</div>}
    <header className="topbar">
      <button className="brand" onClick={() => setScreen('public')}><span className="brand-mark"><Anchor size={22} /></span><span><b>{publicContent.brandName || 'KNMP Pulau Mandangin'}</b><small>{publicContent.tagline}</small></span></button>
      {screen === 'public' ? (
        <nav className="topnav public-nav">
          <a href="#profil">Profil & Visi</a><a href="#unit-usaha">Unit Usaha</a><a href="#katalog">Katalog Ikan</a><a href="#galeri">Galeri & Kegiatan</a><a href="#wawasan">Wawasan & Ekspor</a><a href="#kemitraan">Kemitraan</a>
        </nav>
      ) : (
        <nav className="topnav">
          <button onClick={() => setScreen('public')}><Globe size={16} /> Website Publik</button>
          {user && <button className={screen === 'dashboard' ? 'active' : ''} onClick={() => setScreen('dashboard')}><LayoutDashboard size={16} /> Dashboard</button>}
        </nav>
      )}
      <div className="top-actions">
        {user ? <>
          <span className="user-chip">{user.nama} · {ROLES[user.role] || user.role}</span>
          {quickPinActive() && <button className="icon-btn" title="Kunci layar" onClick={() => setLocked(true)}><Lock size={15} /></button>}
          <button className="btn btn-outline" onClick={logout}><LogOut size={16} /> Keluar</button>
        </> : <button className="btn btn-primary pill" onClick={() => setScreen('login')}><ShieldCheck size={15} /> Portal Tim</button>}
      </div>
    </header>

    {error && <div className="error-banner"><span>{error}</span><button onClick={() => setError('')}>Tutup</button></div>}
    {toast && <div className="toast">{toast}</div>}

    {screen === 'public' && <PublicSite content={publicContent} partnerForm={partnerForm} setPartnerForm={setPartnerForm} submitPartner={submitPartner} loading={loading} onLogin={() => setScreen('login')} />}

    {screen === 'login' && <main className="page narrow">
      <button className="back-link" onClick={() => setScreen('public')}>← Kembali ke website publik</button>
      <section className="panel login-panel"><div className="section-kicker">AREA INTERNAL</div><h1>Login Pengelola KNMP</h1><p>Gunakan akun Google yang telah disetujui Master User. Akun yang belum disetujui tidak dapat masuk.</p><div id="google-signin" className="google-signin"></div>{loading && <p className="muted">Memproses autentikasi...</p>}</section>
      <section className="panel"><h2>Ajukan akses pengguna</h2><p className="muted">Setiap permintaan harus ditinjau Master User. Maksimal 6 akun internal aktif termasuk Master User.</p>
        <form onSubmit={submitAccess} className="form-grid">
          <label>Nama lengkap<input required value={accessForm.nama} onChange={e => setAccessForm({ ...accessForm, nama: e.target.value })} /></label>
          <label>Email Google<input required type="email" value={accessForm.email} onChange={e => setAccessForm({ ...accessForm, email: e.target.value })} /></label>
          <label>Peran yang diminta<select value={accessForm.roleDiminta} onChange={e => setAccessForm({ ...accessForm, roleDiminta: e.target.value })}>{ROLE_CHOICES.map(([v, l]) => <option value={v} key={v}>{l}</option>)}</select></label>
          <label>Unit kerja<input value={accessForm.unit} onChange={e => setAccessForm({ ...accessForm, unit: e.target.value })} placeholder="Contoh: Gudang Beku" /></label>
          <label className="full">Alasan / kebutuhan akses<textarea value={accessForm.alasan} onChange={e => setAccessForm({ ...accessForm, alasan: e.target.value })} /></label>
          <button disabled={loading} className="btn btn-primary full">Kirim Permintaan Akses</button>
        </form>
      </section>
    </main>}

    {screen === 'dashboard' && user && <main className="app-layout">
      <Sidebar screen={screen} setScreen={setScreen} visibleModules={visibleModules} can={can} isMaster={isMaster} user={user} logout={logout} setModule={setModule} setEditingId={setEditingId} setForm={setForm} setContentDraft={setContentDraft} publicContent={publicContent} />
      <section className="workspace" ref={dashboardRef}>
        <div className="workspace-head"><div><div className="section-kicker">RINGKASAN MANAJEMEN</div><h1>Dashboard KNMP</h1><p className="muted">Selamat datang, {user.nama}. Data diperbarui dari database pusat.</p></div>
          <div className="button-row no-print"><PeriodFilter periode={dashPeriode} setPeriode={setDashPeriode} custom={dashCustom} setCustom={setDashCustom} /><button className="btn btn-outline" onClick={refreshDashboard}><RefreshCw size={16} /> Segarkan</button><button className="btn btn-primary" onClick={exportXlsx}><Download size={16} /> Excel</button><button className="btn btn-dark" onClick={exportDashboardPdf}><FileText size={16} /> PDF</button></div>
        </div>
        {summary && <><div className="stat-grid">
          <Stat label="Aktivitas Operasional" value={summary.summary.operational.toLocaleString('id-ID')} note="Periode terpilih" icon={<Snowflake />} />
          <Stat label="Pemasukan" value={money(summary.summary.income)} note="Periode terpilih" icon={<Wallet />} />
          <Stat label="Pengeluaran" value={money(summary.summary.expense)} note="Periode terpilih" icon={<Wallet />} />
          <Stat label="Saldo" value={money(summary.summary.balance)} note="Pemasukan dikurangi pengeluaran" icon={<Database />} />
          <Stat label="Pegawai" value={String(summary.summary.staff)} note="Catatan SDM" icon={<Users />} />
          <Stat label="Akun Aktif" value={`${summary.summary.activeUsers}/${summary.summary.maxActive}`} note="Termasuk Master User" icon={<ShieldCheck />} />
          <Stat label="Tagihan Belum Lunas" value={String(summary.summary.invoiceBelumLunas)} note={`${summary.summary.invoiceTotal} total tagihan`} icon={<Receipt />} />
          <Stat label="Kemitraan" value={String(summary.summary.partnerInquiries)} note="Pesan masuk" icon={<Building2 />} />
        </div><div className="dashboard-grid">
          <section className="panel chart-panel"><div className="panel-heading"><h2>Ringkasan Keuangan (Periode)</h2></div><div className="chart"><Suspense fallback={<div className="muted">Memuat grafik...</div>}><FinanceChart data={currencyData} money={money} /></Suspense></div></section>
          <section className="panel chart-panel"><div className="panel-heading"><h2><TrendingUp size={16} /> Tren 6 Bulan Terakhir</h2></div><div className="chart"><Suspense fallback={<div className="muted">Memuat grafik...</div>}><TrendChart data={summary.trend || []} money={money} /></Suspense></div></section>
          <section className="panel"><div className="panel-heading"><h2>Aktivitas Terakhir</h2></div>{summary.audit.length ? summary.audit.map((a: any) => <div className="activity-row" key={a.id}><b>{a.aksi} · {a.modul}</b><small>{a.nama} · {new Date(a.waktu).toLocaleString('id-ID')}</small></div>) : <p className="muted">Belum ada aktivitas tercatat.</p>}</section>
        </div></>}
      </section>
    </main>}

    {screen === 'records' && user && <main className="page">
      <div className="workspace-head"><div><div className="section-kicker">PENGELOLAAN DATA</div><h1>{MODULES.find(x => x.id === module)?.label}</h1><p className="muted">Data terpusat di Google Sheets dan dibatasi sesuai peran akun.</p></div>
        <div className="button-row no-print"><PeriodFilter periode={periode} setPeriode={setPeriode} custom={customRange} setCustom={setCustomRange} /><button className="btn btn-outline" onClick={() => refreshRecords(module)}><RefreshCw size={16} /> Segarkan</button><button className="btn btn-dark" onClick={() => window.print()}><FileText size={16} /> Cetak</button></div>
      </div>
      {module === 'keuangan' && can('finance') && <FinanceCategories onChange={setFinanceCategories} setError={setError} />}
      <div className="two-col"><section className="panel"><div className="panel-heading"><h2>{editingId ? 'Ubah data' : 'Tambah data baru'}</h2></div>
        <form onSubmit={saveRecord} className="form-grid">
          <label>Tanggal<input type="date" required value={form.tanggal || ''} onChange={e => setForm({ ...form, tanggal: e.target.value })} /></label>
          <label>Unit<select value={form.unit || ''} onChange={e => setForm({ ...form, unit: e.target.value })}>{UNIT_OPTIONS.map(x => <option key={x}>{x}</option>)}</select></label>
          {module === 'operasional' && <><label>Kategori<input value={form.kategori || ''} onChange={e => setForm({ ...form, kategori: e.target.value })} placeholder="Contoh: Penerimaan ikan" /></label><label>Judul / aktivitas<input required value={form.judul || ''} onChange={e => setForm({ ...form, judul: e.target.value })} /></label><label>Volume<input type="number" min="0" value={form.volume || ''} onChange={e => setForm({ ...form, volume: e.target.value })} /></label><label>Satuan<input value={form.satuan || ''} onChange={e => setForm({ ...form, satuan: e.target.value })} /></label><label>Status<select value={form.status || 'Tercatat'} onChange={e => setForm({ ...form, status: e.target.value })}><option>Tercatat</option><option>Diproses</option><option>Selesai</option><option>Persiapan</option></select></label></>}
          {module === 'keuangan' && <><label>Jenis transaksi<select value={form.jenis || 'PEMASUKAN'} onChange={e => setForm({ ...form, jenis: e.target.value, kategori: '' })}><option value="PEMASUKAN">Pemasukan</option><option value="PENGELUARAN">Pengeluaran</option></select></label>
            <label>Kategori<input list="kategori-list" value={form.kategori || ''} onChange={e => setForm({ ...form, kategori: e.target.value })} placeholder="Pilih / ketik kategori" /><datalist id="kategori-list">{categoryOptions.map(c => <option key={c.id} value={c.nama} />)}</datalist></label>
            <label>Nominal (Rp)<input type="number" min="0" required value={form.nominal || ''} onChange={e => setForm({ ...form, nominal: e.target.value })} /></label><label>Uraian<input required value={form.keterangan || ''} onChange={e => setForm({ ...form, keterangan: e.target.value })} /></label></>}
          {module === 'sdm' && <><label>Nama pegawai<input required value={form.nama || ''} onChange={e => setForm({ ...form, nama: e.target.value })} /></label><label>Email<input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} /></label><label>Jabatan<input value={form.jabatan || ''} onChange={e => setForm({ ...form, jabatan: e.target.value })} /></label><label>Status<input value={form.status || 'Aktif'} onChange={e => setForm({ ...form, status: e.target.value })} /></label></>}
          <label className="full">Catatan<textarea value={form.keterangan || ''} onChange={e => setForm({ ...form, keterangan: e.target.value })} /></label>
          <div className="button-row full"><button className="btn btn-primary" disabled={loading}><Save size={16} /> Simpan</button>{editingId && <button type="button" className="btn btn-outline" onClick={() => { setEditingId(''); setForm({ ...blankRecordForm(), unit: user.unit || UNIT_OPTIONS[0] }); }}>Batal</button>}</div>
        </form>
      </section>
      <section className="panel"><div className="panel-heading"><h2>Daftar data ({records.length})</h2><button className="btn btn-outline no-print" onClick={exportXlsx}><Download size={15} /> Excel</button></div>
        <div className="table-wrap"><table><thead><tr><th>Tanggal</th><th>Unit</th><th>Nama / Aktivitas</th><th>Nilai</th><th>Status</th><th className="no-print">Aksi</th></tr></thead><tbody>{records.map(r => <tr key={r.id}><td>{r.tanggal}</td><td>{r.unit}</td><td><b>{r.judul || r.nama || r.kategori}</b><small>{r.keterangan}</small></td><td>{module === 'keuangan' ? money(r.nominal) : `${r.volume || 0} ${r.satuan || ''}`}</td><td>{r.status}</td><td className="no-print"><div className="button-row"><button className="icon-btn" onClick={() => editRecord(r)}>Ubah</button><button className="icon-btn danger-text" onClick={() => deleteRecord(r.id)}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div>
      </section></div>
    </main>}

    {screen === 'kasir' && user && can('kasir') && <Kasir notify={notify} setError={setError} />}

    {screen === 'users' && user && isMaster && <main className="page"><div className="workspace-head"><div><div className="section-kicker">KENDALI AKSES</div><h1>Master Pengguna</h1><p className="muted">Master User menyetujui pendaftaran dan mengelola akun. Batas maksimum 6 pengguna aktif termasuk akun Master User.</p></div><div className="quota-box">{users.filter(x => x.status === 'AKTIF').length}/6 <small>akun aktif</small></div></div>
      <section className="panel"><div className="panel-heading"><h2>Permintaan akses menunggu ({requests.length})</h2><button className="btn btn-outline" onClick={refreshUsers}><RefreshCw size={16} /> Segarkan</button></div>
        {requests.length === 0 ? <p className="muted">Tidak ada permintaan yang menunggu.</p> : requests.map(r => <RequestCard key={r.id} item={r} onApprove={(decision, role) => approve(r.id, decision, role)} />)}
      </section><section className="panel"><div className="panel-heading"><h2>Daftar akun internal</h2><span className="muted">Akun aktif dihitung ke kuota</span></div>
        <div className="table-wrap"><table><thead><tr><th>Nama</th><th>Email Google</th><th>Peran</th><th>Unit</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{users.map(u => <tr key={u.id}><td><b>{u.nama}</b></td><td>{u.email}</td><td>{ROLES[u.role] || u.role}</td><td>{u.unit}</td><td><span className={u.status === 'AKTIF' ? 'status-active' : 'status-inactive'}>{u.status}</span></td><td>{u.role === 'SUPER_ADMIN' ? <small>Akun utama</small> : <button className="icon-btn" onClick={() => updateUser(u.id, u.status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF')}>{u.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan'}</button>}</td></tr>)}</tbody></table></div>
      </section>
    </main>}

    {screen === 'content' && user && can('content') && <ContentManager contentDraft={contentDraft} setContentDraft={setContentDraft} saveContent={saveContent} notify={notify} setError={setError} />}

    {screen === 'partners' && user && can('partners') && <main className="page"><div className="workspace-head"><div><div className="section-kicker">KOMUNIKASI PUBLIK</div><h1>Permintaan Kemitraan</h1></div><button className="btn btn-outline" onClick={refreshPartners}><RefreshCw size={16} /> Segarkan</button></div><section className="panel">{partners.map(p => <div className="partner-row" key={p.id}><b>{p.nama || p.instansi} · {p.instansi}</b><p>{p.email} · {p.telepon}</p><p>{p.pesan}</p><span className="muted">Status: {p.status} · {new Date(p.createdAt).toLocaleString('id-ID')}</span></div>)}</section></main>}

    {screen === 'settings' && user && <SettingsPage user={user} theme={theme} setTheme={setTheme} isMaster={isMaster} goUsers={() => setScreen('users')} />}

    <footer className="footer"><span>© {new Date().getFullYear()} {APP_NAME}</span><span>Informasi publik · Akses internal terotorisasi</span></footer>
  </div>;
}

function Sidebar({ screen, setScreen, visibleModules, can, isMaster, user, logout, setModule, setEditingId, setForm, setContentDraft, publicContent }: any) {
  return (
    <aside className="sidebar no-print">
      <div className="sidebar-title">MENU INTERNAL</div>
      <button className={screen === 'dashboard' ? 'side-link active' : 'side-link'} onClick={() => setScreen('dashboard')}><LayoutDashboard size={17} /> Dashboard</button>
      {visibleModules.length > 0 && <div className="sidebar-title">DATA & PENGELOLAAN</div>}
      {visibleModules.map((m: any) => { const Icon = m.icon; return <button className="side-link" key={m.id} onClick={() => { setModule(m.id); setEditingId(''); setForm(blankRecordForm2(user)); setScreen('records'); }}><Icon size={17} />{m.label}</button>; })}
      {can('kasir') && <button className={screen === 'kasir' ? 'side-link active' : 'side-link'} onClick={() => setScreen('kasir')}><Receipt size={17} /> Kasir & Tagihan</button>}
      {can('content') && <button className="side-link" onClick={() => { setContentDraft(publicContent); setScreen('content'); }}><SettingsIconAlias /> Editor Website</button>}
      {isMaster && <button className="side-link" onClick={() => setScreen('users')}><Users size={17} /> Master Pengguna</button>}
      {can('partners') && <button className="side-link" onClick={() => setScreen('partners')}><Mail size={17} /> Kemitraan</button>}
      <div className="sidebar-title">AKUN</div>
      <button className={screen === 'settings' ? 'side-link active' : 'side-link'} onClick={() => setScreen('settings')}><SettingsIconAlias /> Pengaturan</button>
      <div className="sidebar-bottom"><button className="side-link" onClick={() => setScreen('public')}><Globe size={17} /> Lihat Website Publik</button><button className="side-link danger" onClick={logout}><LogOut size={17} /> Keluar</button></div>
    </aside>
  );
}
function blankRecordForm2(user: any) { const b = blankRecordForm(); b.unit = user?.unit || UNIT_OPTIONS[0]; return b; }
function SettingsIconAlias() { return <SettingsIcon size={17} />; }

function Stat({ label, value, note, icon }: { label: string; value: string; note: string; icon: React.ReactNode }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><i>{icon}</i></div><b>{value}</b><small>{note}</small></div>;
}
function RequestCard({ item, onApprove }: { item: any; onApprove: (decision: string, role: string) => void }) {
  const [role, setRole] = useState(item.roleDiminta);
  return <div className="request-card"><div><b>{item.nama}</b><p>{item.email} · {item.unit || 'Unit belum ditentukan'}</p><small>Peran diminta: {ROLES[item.roleDiminta] || item.roleDiminta} · {item.alasan}</small></div><div className="request-actions"><select value={role} onChange={e => setRole(e.target.value)}>{ROLE_CHOICES.map(([v, l]) => <option value={v} key={v}>{l}</option>)}</select><button className="btn btn-primary" onClick={() => onApprove('SETUJUI', role)}>Setujui</button><button className="btn btn-outline" onClick={() => onApprove('TOLAK', role)}>Tolak</button></div></div>;
}

function LockOverlay({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (checkQuickPin(pin)) onUnlock(); else { setErr('PIN salah.'); setPin(''); }
  }
  return (
    <div className="lock-overlay">
      <form onSubmit={submit} className="panel lock-box">
        <Lock size={28} />
        <h2>Layar Terkunci</h2>
        <p className="muted">Masukkan PIN perangkat ini untuk melanjutkan. Sesi login Anda tetap aktif.</p>
        <input autoFocus inputMode="numeric" maxLength={6} value={pin} onChange={e => { setPin(e.target.value.replace(/\D/g, '')); setErr(''); }} placeholder="PIN" />
        {err && <small className="upload-error">{err}</small>}
        <button className="btn btn-primary full">Buka Kunci</button>
      </form>
    </div>
  );
}
