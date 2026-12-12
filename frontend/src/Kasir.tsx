import React, { useCallback, useEffect, useState } from 'react';
import { Save, Plus, Trash2, RefreshCw, Receipt, Printer } from 'lucide-react';
import { api } from './api';
import { money, dateNow, fmtDate, rentangPeriode, Periode } from './utils';
import Struk from './Struk';
import PeriodFilter from './PeriodFilter';

const blankItem = { nama: '', qty: 1, satuan: 'kg', harga: 0 };
const blankForm = { namaPembeli: '', kontak: '', tanggal: dateNow(), metode: 'Tunai', statusBayar: 'Belum Lunas', catatan: '', items: [{ ...blankItem }] };

export default function Kasir({ notify, setError }: any) {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState<any>(blankForm);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [struk, setStruk] = useState<any>(null);
  const [periode, setPeriode] = useState<Periode>('semua');
  const [custom, setCustom] = useState({ from: '', to: '' });

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const range = rentangPeriode(periode, custom.from, custom.to);
      const d: any = await api('invoices.list', { from: range.from, to: range.to });
      setItems(d.items || []);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [periode, custom, setError]);
  useEffect(() => { refresh(); }, [refresh]);

  function updateItem(i: number, patch: any) { const next = form.items.slice(); next[i] = { ...next[i], ...patch }; setForm({ ...form, items: next }); }
  function addItem() { setForm({ ...form, items: [...form.items, { ...blankItem }] }); }
  function removeItem(i: number) { setForm({ ...form, items: form.items.filter((_: any, j: number) => j !== i) }); }
  const total = (form.items || []).reduce((s: number, it: any) => s + (Number(it.qty) || 0) * (Number(it.harga) || 0), 0);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setLoading(true);
    try {
      const saved: any = await api('invoices.save', { id: editingId || undefined, values: form });
      notify(editingId ? 'Tagihan diperbarui.' : `Tagihan ${saved.nomor} dibuat.`);
      setForm(blankForm); setEditingId(''); await refresh();
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }
  async function toggleStatus(it: any) {
    try { await api('invoices.setStatus', { id: it.id, statusBayar: it.statusBayar === 'Lunas' ? 'Belum Lunas' : 'Lunas' }); await refresh(); }
    catch (e: any) { setError(e.message); }
  }
  async function remove(id: string) { if (!confirm('Hapus tagihan ini?')) return; try { await api('invoices.delete', { id }); notify('Tagihan dihapus.'); await refresh(); } catch (e: any) { setError(e.message); } }

  return (
    <main className="page">
      <div className="workspace-head"><div><div className="section-kicker">KASIR & TAGIHAN</div><h1>Kasir, Struk & Riwayat Pembayaran</h1><p className="muted">Buat tagihan baru, cetak struk, dan kelola status pembayaran.</p></div>
        <PeriodFilter periode={periode} setPeriode={setPeriode} custom={custom} setCustom={setCustom} />
      </div>
      <div className="two-col">
        <section className="panel"><div className="panel-heading"><h2>{editingId ? 'Ubah Tagihan' : 'Buat Tagihan Baru'}</h2></div>
          <form onSubmit={save} className="form-grid">
            <label>Tanggal<input type="date" value={form.tanggal} onChange={e => setForm({ ...form, tanggal: e.target.value })} /></label>
            <label>Metode bayar<select value={form.metode} onChange={e => setForm({ ...form, metode: e.target.value })}><option>Tunai</option><option>Transfer Bank</option><option>QRIS</option></select></label>
            <label>Nama pembeli / nelayan / mitra *<input required value={form.namaPembeli} onChange={e => setForm({ ...form, namaPembeli: e.target.value })} /></label>
            <label>Kontak<input value={form.kontak} onChange={e => setForm({ ...form, kontak: e.target.value })} /></label>
            <label>Status bayar<select value={form.statusBayar} onChange={e => setForm({ ...form, statusBayar: e.target.value })}><option>Belum Lunas</option><option>Lunas</option></select></label>
            <label className="full"><div className="panel-heading"><span>Rincian Item</span><button type="button" className="btn btn-outline" onClick={addItem}><Plus size={14} /> Tambah Item</button></div>
              {form.items.map((it: any, i: number) => (
                <div className="invoice-item-row" key={i}>
                  <input placeholder="Nama item" value={it.nama} onChange={e => updateItem(i, { nama: e.target.value })} />
                  <input type="number" min="0" placeholder="Qty" value={it.qty} onChange={e => updateItem(i, { qty: e.target.value })} />
                  <input placeholder="Satuan" value={it.satuan} onChange={e => updateItem(i, { satuan: e.target.value })} />
                  <input type="number" min="0" placeholder="Harga satuan" value={it.harga} onChange={e => updateItem(i, { harga: e.target.value })} />
                  <button type="button" className="icon-btn danger-text" onClick={() => removeItem(i)}><Trash2 size={14} /></button>
                </div>
              ))}
            </label>
            <label className="full">Catatan<textarea value={form.catatan} onChange={e => setForm({ ...form, catatan: e.target.value })} /></label>
            <div className="invoice-total full"><span>Total Tagihan</span><b>{money(total)}</b></div>
            <div className="button-row full"><button className="btn btn-primary" disabled={loading}><Save size={16} /> Simpan Tagihan</button>{editingId && <button type="button" className="btn btn-outline" onClick={() => { setEditingId(''); setForm(blankForm); }}>Batal</button>}</div>
          </form>
        </section>
        <section className="panel"><div className="panel-heading"><h2>Riwayat Transaksi ({items.length})</h2><button className="btn btn-outline" onClick={refresh}><RefreshCw size={15} /></button></div>
          <div className="table-wrap"><table><thead><tr><th>No.</th><th>Tanggal</th><th>Pembeli</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>{items.map(it => <tr key={it.id}>
              <td>{it.nomor}</td><td>{fmtDate(it.tanggal)}</td><td>{it.namaPembeli}</td><td>{money(it.total)}</td>
              <td><button className={it.statusBayar === 'Lunas' ? 'status-active' : 'status-inactive'} onClick={() => toggleStatus(it)} style={{ border: 0, cursor: 'pointer' }}>{it.statusBayar}</button></td>
              <td><div className="button-row">
                <button className="icon-btn" onClick={() => setStruk(it)}><Receipt size={14} /> Struk</button>
                <button className="icon-btn" onClick={() => { setEditingId(it.id); setForm({ namaPembeli: it.namaPembeli, kontak: it.kontak, tanggal: it.tanggal, metode: it.metode, statusBayar: it.statusBayar, catatan: it.catatan, items: it.items?.length ? it.items : [{ ...blankItem }] }); }}>Ubah</button>
                <button className="icon-btn danger-text" onClick={() => remove(it.id)}><Trash2 size={14} /></button>
              </div></td>
            </tr>)}</tbody>
          </table></div>
        </section>
      </div>
      {struk && <Struk invoice={struk} onClose={() => setStruk(null)} />}
    </main>
  );
}
