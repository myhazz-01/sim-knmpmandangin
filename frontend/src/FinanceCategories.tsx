import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from './api';

export default function FinanceCategories({ onChange, setError }: { onChange?: (items: any[]) => void; setError: (m: string) => void }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ nama: '', jenis: 'PEMASUKAN' });

  const refresh = useCallback(async () => {
    try { const d: any = await api('categories.list'); setItems(d.items || []); onChange?.(d.items || []); }
    catch (e: any) { setError(e.message); }
  }, [onChange, setError]);
  useEffect(() => { refresh(); }, [refresh]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nama.trim()) return;
    try { await api('categories.save', { values: form }); setForm({ nama: '', jenis: form.jenis }); await refresh(); }
    catch (e: any) { setError(e.message); }
  }
  async function remove(id: string) { if (!confirm('Hapus kategori ini?')) return; try { await api('categories.delete', { id }); await refresh(); } catch (e: any) { setError(e.message); } }

  return (
    <section className="panel category-manager">
      <button type="button" className="panel-heading toggle-row" onClick={() => setOpen(!open)}>
        <h2>Kategori Keuangan Fleksibel</h2>{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && (
        <>
          <form onSubmit={add} className="form-grid">
            <label>Nama kategori<input value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} placeholder="Contoh: Es Balok / Solar" /></label>
            <label>Jenis<select value={form.jenis} onChange={e => setForm({ ...form, jenis: e.target.value })}><option value="PEMASUKAN">Pemasukan</option><option value="PENGELUARAN">Pengeluaran</option></select></label>
            <button className="btn btn-outline full"><Plus size={15} /> Tambah Kategori</button>
          </form>
          <div className="category-list">
            {items.map(c => <span className={`category-chip ${c.jenis === 'PEMASUKAN' ? 'in' : 'out'}`} key={c.id}>{c.nama}<button type="button" onClick={() => remove(c.id)}><Trash2 size={11} /></button></span>)}
          </div>
        </>
      )}
    </section>
  );
}
