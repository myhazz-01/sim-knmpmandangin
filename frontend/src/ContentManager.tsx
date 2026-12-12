import React, { useCallback, useEffect, useState } from 'react';
import { Save, Plus, Trash2, RefreshCw, FileText, Fish, Images, Settings2 } from 'lucide-react';
import { api } from './api';
import UploadField from './UploadField';
import { dateNow } from './utils';

const TABS = [
  { id: 'info', label: 'Info Umum', icon: Settings2 },
  { id: 'unit', label: 'Unit Usaha', icon: Settings2 },
  { id: 'katalog', label: 'Katalog Ikan', icon: Fish },
  { id: 'galeri', label: 'Galeri Kegiatan', icon: Images },
  { id: 'artikel', label: 'Wawasan / Artikel', icon: FileText }
];

const blankCatalog = { nama: '', namaLatin: '', grade: 'Grade A', imageUrl: '', ukuran: '', musim: '', tanggalDatang: dateNow(), catatan: '', urutan: 0 };
const blankGallery = { judul: '', kategori: '', imageUrl: '', lokasi: '', tanggal: dateNow(), deskripsi: '' };
const blankArticle = { kategori: 'Standar Mutu', judul: '', ringkasan: '', isi: '', waktuBaca: '3 menit baca' };

export default function ContentManager({ contentDraft, setContentDraft, saveContent, notify, setError }: any) {
  const [tab, setTab] = useState('info');
  return (
    <main className="page">
      <div className="workspace-head"><div><div className="section-kicker">CMS WEBSITE PUBLIK</div><h1>Editor Informasi KNMP</h1><p className="muted">Perubahan ditampilkan di website publik. Pengunjung hanya dapat membaca.</p></div></div>
      <div className="tab-row">{TABS.map(t => { const Icon = t.icon; return <button key={t.id} className={tab === t.id ? 'tab active' : 'tab'} onClick={() => setTab(t.id)}><Icon size={15} /> {t.label}</button>; })}</div>
      {tab === 'info' && <InfoTab contentDraft={contentDraft} setContentDraft={setContentDraft} saveContent={saveContent} />}
      {tab === 'unit' && <UnitTab contentDraft={contentDraft} setContentDraft={setContentDraft} saveContent={saveContent} />}
      {tab === 'katalog' && <CatalogTab notify={notify} setError={setError} />}
      {tab === 'galeri' && <GalleryTab notify={notify} setError={setError} />}
      {tab === 'artikel' && <ArticleTab notify={notify} setError={setError} />}
    </main>
  );
}

function InfoTab({ contentDraft, setContentDraft, saveContent }: any) {
  const keys = ['brandName', 'tagline', 'heroTitle', 'heroSubtitle', 'aboutText', 'contactEmail', 'contactPhone', 'contactAddress', 'stageBadge'];
  const labels: any = { brandName: 'Nama kawasan', tagline: 'Tagline', heroTitle: 'Judul utama (hero)', heroSubtitle: 'Subjudul (hero)', aboutText: 'Tentang KNMP', contactEmail: 'Email publik', contactPhone: 'Nomor kontak', contactAddress: 'Alamat', stageBadge: 'Label status (badge hero)' };
  const full = ['heroTitle', 'heroSubtitle', 'aboutText', 'contactAddress'];
  return (
    <section className="panel"><form onSubmit={saveContent} className="form-grid">
      {keys.map(k => <label className={full.includes(k) ? 'full' : ''} key={k}>{labels[k]}
        {['heroSubtitle', 'aboutText'].includes(k)
          ? <textarea value={contentDraft[k] || ''} onChange={(e: any) => setContentDraft({ ...contentDraft, [k]: e.target.value })} />
          : <input value={contentDraft[k] || ''} onChange={(e: any) => setContentDraft({ ...contentDraft, [k]: e.target.value })} />}
      </label>)}
      <button className="btn btn-primary full"><Save size={16} /> Simpan Konten Website</button>
    </form></section>
  );
}

function UnitTab({ contentDraft, setContentDraft, saveContent }: any) {
  const units = contentDraft.units || [];
  function update(i: number, patch: any) { const next = units.slice(); next[i] = { ...next[i], ...patch }; setContentDraft({ ...contentDraft, units: next }); }
  function add() { setContentDraft({ ...contentDraft, units: [...units, { id: 'u' + Date.now(), name: '', summary: '', status: 'Tahap Persiapan', points: [] }] }); }
  function remove(i: number) { setContentDraft({ ...contentDraft, units: units.filter((_: any, j: number) => j !== i) }); }
  return (
    <section className="panel">
      <div className="panel-heading"><h2>Unit Usaha Utama</h2><button type="button" className="btn btn-outline" onClick={add}><Plus size={15} /> Tambah Unit</button></div>
      {units.map((u: any, i: number) => (
        <div className="unit-edit-row" key={u.id || i}>
          <div className="form-grid">
            <label>Nama unit<input value={u.name || ''} onChange={e => update(i, { name: e.target.value })} /></label>
            <label>Status / badge<input value={u.status || ''} onChange={e => update(i, { status: e.target.value })} /></label>
            <label className="full">Ringkasan<textarea value={u.summary || ''} onChange={e => update(i, { summary: e.target.value })} /></label>
            <label className="full">Poin layanan (pisahkan dengan baris baru)<textarea value={(u.points || []).join('\n')} onChange={e => update(i, { points: e.target.value.split('\n').filter(Boolean) })} /></label>
          </div>
          <button type="button" className="icon-btn danger-text" onClick={() => remove(i)}><Trash2 size={14} /> Hapus unit ini</button>
        </div>
      ))}
      <button className="btn btn-primary full" onClick={saveContent}><Save size={16} /> Simpan Unit Usaha</button>
    </section>
  );
}

function CatalogTab({ notify, setError }: any) {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState<any>(blankCatalog);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(false);
  const refresh = useCallback(async () => { try { const d: any = await api('catalog.list'); setItems(d.items || []); } catch (e: any) { setError(e.message); } }, [setError]);
  useEffect(() => { refresh(); }, [refresh]);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setLoading(true);
    try { await api('catalog.save', { id: editingId || undefined, values: form }); notify('Item katalog ikan disimpan.'); setForm(blankCatalog); setEditingId(''); await refresh(); }
    catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }
  async function remove(id: string) { if (!confirm('Hapus item katalog ini?')) return; try { await api('catalog.delete', { id }); notify('Item dihapus.'); await refresh(); } catch (e: any) { setError(e.message); } }
  return (
    <div className="two-col">
      <section className="panel"><div className="panel-heading"><h2>{editingId ? 'Ubah Item Katalog' : 'Tambah Item Katalog Ikan'}</h2></div>
        <form onSubmit={save} className="form-grid">
          <label>Nama ikan *<input required value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} placeholder="Contoh: Ikan Tongkol" /></label>
          <label>Nama latin<input value={form.namaLatin} onChange={e => setForm({ ...form, namaLatin: e.target.value })} placeholder="Euthynnus affinis" /></label>
          <label>Grade / kondisi<input value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })} placeholder="Grade A / ABF Frozen" /></label>
          <label>Spesifikasi ukuran<input value={form.ukuran} onChange={e => setForm({ ...form, ukuran: e.target.value })} placeholder="500g - 1.5kg / ekor" /></label>
          <label>Musim panen (umum jenis ikan ini)<input value={form.musim} onChange={e => setForm({ ...form, musim: e.target.value })} placeholder="April - Oktober" /></label>
          <label>Tanggal datang<input type="date" value={form.tanggalDatang} onChange={e => setForm({ ...form, tanggalDatang: e.target.value })} /></label>
          <label className="full">Catatan / deskripsi<textarea value={form.catatan} onChange={e => setForm({ ...form, catatan: e.target.value })} /></label>
          <label className="full">Foto<UploadField value={form.imageUrl} onChange={(url: string) => setForm({ ...form, imageUrl: url })} scope="katalog" /></label>
          <div className="button-row full"><button className="btn btn-primary" disabled={loading}><Save size={16} /> Simpan</button>{editingId && <button type="button" className="btn btn-outline" onClick={() => { setEditingId(''); setForm(blankCatalog); }}>Batal</button>}</div>
        </form>
      </section>
      <section className="panel"><div className="panel-heading"><h2>Daftar Katalog ({items.length})</h2><button className="btn btn-outline" onClick={refresh}><RefreshCw size={15} /></button></div>
        <div className="table-wrap"><table><thead><tr><th>Nama</th><th>Grade</th><th>Tgl Datang</th><th>Tersimpan</th><th>Musim Saat Masuk</th><th>Aksi</th></tr></thead>
          <tbody>{items.map(it => <tr key={it.id}><td><b>{it.nama}</b><small>{it.namaLatin}</small></td><td>{it.grade}</td><td>{it.tanggalDatang}</td><td>{it.hariTersimpan ?? '-'} hari</td><td>{it.musimSaatDatang || '-'}</td>
            <td><div className="button-row"><button className="icon-btn" onClick={() => { setEditingId(it.id); setForm({ ...blankCatalog, ...it }); }}>Ubah</button><button className="icon-btn danger-text" onClick={() => remove(it.id)}><Trash2 size={14} /></button></div></td></tr>)}</tbody>
        </table></div>
      </section>
    </div>
  );
}

function GalleryTab({ notify, setError }: any) {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState<any>(blankGallery);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(false);
  const refresh = useCallback(async () => { try { const d: any = await api('gallery.list'); setItems(d.items || []); } catch (e: any) { setError(e.message); } }, [setError]);
  useEffect(() => { refresh(); }, [refresh]);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setLoading(true);
    try { await api('gallery.save', { id: editingId || undefined, values: form }); notify('Dokumentasi galeri disimpan.'); setForm(blankGallery); setEditingId(''); await refresh(); }
    catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }
  async function remove(id: string) { if (!confirm('Hapus dokumentasi ini?')) return; try { await api('gallery.delete', { id }); notify('Item dihapus.'); await refresh(); } catch (e: any) { setError(e.message); } }
  return (
    <div className="two-col">
      <section className="panel"><div className="panel-heading"><h2>{editingId ? 'Ubah Dokumentasi' : 'Tambah Dokumentasi Kegiatan'}</h2></div>
        <form onSubmit={save} className="form-grid">
          <label>Judul *<input required value={form.judul} onChange={e => setForm({ ...form, judul: e.target.value })} /></label>
          <label>Kategori<input value={form.kategori} onChange={e => setForm({ ...form, kategori: e.target.value })} placeholder="Persiapan Fasilitas / Kegiatan & Kemitraan" /></label>
          <label>Lokasi<input value={form.lokasi} onChange={e => setForm({ ...form, lokasi: e.target.value })} /></label>
          <label>Tanggal<input type="date" value={form.tanggal} onChange={e => setForm({ ...form, tanggal: e.target.value })} /></label>
          <label className="full">Deskripsi<textarea value={form.deskripsi} onChange={e => setForm({ ...form, deskripsi: e.target.value })} /></label>
          <label className="full">Foto<UploadField value={form.imageUrl} onChange={(url: string) => setForm({ ...form, imageUrl: url })} scope="galeri" /></label>
          <div className="button-row full"><button className="btn btn-primary" disabled={loading}><Save size={16} /> Simpan</button>{editingId && <button type="button" className="btn btn-outline" onClick={() => { setEditingId(''); setForm(blankGallery); }}>Batal</button>}</div>
        </form>
      </section>
      <section className="panel"><div className="panel-heading"><h2>Daftar Galeri ({items.length})</h2><button className="btn btn-outline" onClick={refresh}><RefreshCw size={15} /></button></div>
        <div className="table-wrap"><table><thead><tr><th>Judul</th><th>Kategori</th><th>Tanggal</th><th>Aksi</th></tr></thead>
          <tbody>{items.map(it => <tr key={it.id}><td><b>{it.judul}</b></td><td>{it.kategori}</td><td>{it.tanggal}</td>
            <td><div className="button-row"><button className="icon-btn" onClick={() => { setEditingId(it.id); setForm({ ...blankGallery, ...it }); }}>Ubah</button><button className="icon-btn danger-text" onClick={() => remove(it.id)}><Trash2 size={14} /></button></div></td></tr>)}</tbody>
        </table></div>
      </section>
    </div>
  );
}

function ArticleTab({ notify, setError }: any) {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState<any>(blankArticle);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(false);
  const refresh = useCallback(async () => { try { const d: any = await api('articles.list'); setItems(d.items || []); } catch (e: any) { setError(e.message); } }, [setError]);
  useEffect(() => { refresh(); }, [refresh]);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setLoading(true);
    try { await api('articles.save', { id: editingId || undefined, values: form }); notify('Artikel disimpan.'); setForm(blankArticle); setEditingId(''); await refresh(); }
    catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }
  async function remove(id: string) { if (!confirm('Hapus artikel ini?')) return; try { await api('articles.delete', { id }); notify('Artikel dihapus.'); await refresh(); } catch (e: any) { setError(e.message); } }
  return (
    <div className="two-col">
      <section className="panel"><div className="panel-heading"><h2>{editingId ? 'Ubah Artikel' : 'Tulis Artikel Wawasan'}</h2></div>
        <form onSubmit={save} className="form-grid">
          <label>Kategori<input value={form.kategori} onChange={e => setForm({ ...form, kategori: e.target.value })} placeholder="Standar Mutu & Rantai Dingin" /></label>
          <label>Estimasi waktu baca<input value={form.waktuBaca} onChange={e => setForm({ ...form, waktuBaca: e.target.value })} /></label>
          <label className="full">Judul *<input required value={form.judul} onChange={e => setForm({ ...form, judul: e.target.value })} /></label>
          <label className="full">Ringkasan (tampil di kartu)<textarea value={form.ringkasan} onChange={e => setForm({ ...form, ringkasan: e.target.value })} /></label>
          <label className="full">Isi lengkap artikel *<textarea className="tall" required value={form.isi} onChange={e => setForm({ ...form, isi: e.target.value })} /></label>
          <div className="button-row full"><button className="btn btn-primary" disabled={loading}><Save size={16} /> Simpan</button>{editingId && <button type="button" className="btn btn-outline" onClick={() => { setEditingId(''); setForm(blankArticle); }}>Batal</button>}</div>
        </form>
      </section>
      <section className="panel"><div className="panel-heading"><h2>Daftar Artikel ({items.length})</h2><button className="btn btn-outline" onClick={refresh}><RefreshCw size={15} /></button></div>
        {items.map(it => <div className="partner-row" key={it.id}><b>{it.judul}</b><p className="muted">{it.kategori} · {it.waktuBaca}</p><div className="button-row"><button className="icon-btn" onClick={() => { setEditingId(it.id); setForm({ ...blankArticle, ...it }); }}>Ubah</button><button className="icon-btn danger-text" onClick={() => remove(it.id)}><Trash2 size={14} /> Hapus</button></div></div>)}
      </section>
    </div>
  );
}
