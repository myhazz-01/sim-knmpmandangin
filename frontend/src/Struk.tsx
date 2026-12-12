import React, { useRef, useState } from 'react';
import { X, Printer, FileDown } from 'lucide-react';
import { money, fmtDate } from './utils';

export default function Struk({ invoice, onClose }: { invoice: any; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const items: any[] = invoice.items || [];
  const total = items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.harga) || 0), 0);

  async function savePdf() {
    if (!ref.current) return;
    setExporting(true);
    try {
      const mod: any = await import('html2pdf.js');
      const html2pdf = mod.default || mod;
      await html2pdf()
        .set({ margin: 6, filename: `Struk_${invoice.nomor}.pdf`, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: [80, 200], orientation: 'portrait' } })
        .from(ref.current)
        .save();
    } catch (e) { alert('Gagal membuat PDF. Coba gunakan tombol Cetak sebagai alternatif.'); }
    finally { setExporting(false); }
  }

  return (
    <div className="lightbox-backdrop no-print-bg" onClick={onClose}>
      <div className="struk-wrap" onClick={e => e.stopPropagation()}>
        <div className="struk-actions no-print">
          <button className="btn btn-outline" onClick={() => window.print()}><Printer size={15} /> Cetak</button>
          <button className="btn btn-primary" onClick={savePdf} disabled={exporting}><FileDown size={15} /> {exporting ? 'Menyimpan...' : 'Simpan PDF'}</button>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="struk-print" ref={ref}>
          <div className="struk-head">
            <b>KNMP PULAU MANDANGIN</b>
            <small>Kampung Nelayan Merah Putih · Kab. Sampang</small>
            <small>Struk Tagihan / Kasir</small>
          </div>
          <div className="struk-divider" />
          <div className="struk-meta">
            <div><span>No. Transaksi</span><b>{invoice.nomor}</b></div>
            <div><span>Tanggal</span><b>{fmtDate(invoice.tanggal)}</b></div>
            <div><span>Pembeli / Mitra</span><b>{invoice.namaPembeli}</b></div>
            {invoice.kontak && <div><span>Kontak</span><b>{invoice.kontak}</b></div>}
          </div>
          <div className="struk-divider" />
          <table className="struk-table">
            <thead><tr><th>Item</th><th>Qty</th><th>Harga</th><th>Subtotal</th></tr></thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}><td>{it.nama}</td><td>{it.qty} {it.satuan || ''}</td><td>{money(it.harga)}</td><td>{money((Number(it.qty) || 0) * (Number(it.harga) || 0))}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="struk-divider" />
          <div className="struk-total"><span>TOTAL</span><b>{money(total)}</b></div>
          <div className="struk-meta">
            <div><span>Metode Bayar</span><b>{invoice.metode}</b></div>
            <div><span>Status</span><b className={invoice.statusBayar === 'Lunas' ? 'status-active' : 'status-inactive'}>{invoice.statusBayar}</b></div>
          </div>
          {invoice.catatan && <p className="struk-note">Catatan: {invoice.catatan}</p>}
          <div className="struk-divider" />
          <p className="struk-footer">Terima kasih atas kerja sama Anda bersama KNMP Pulau Mandangin.</p>
        </div>
      </div>
    </div>
  );
}
