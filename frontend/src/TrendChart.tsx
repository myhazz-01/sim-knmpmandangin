import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';

// Dipisah dari bundle awal (sama seperti FinanceChart) — hanya dimuat saat dashboard dibuka.
export default function TrendChart({ data, money }: { data: { bulan: string; pemasukan: number; pengeluaran: number; operasional: number }[]; money: (v: number) => string }) {
  const labelBulan = (b: string) => {
    const [y, m] = b.split('-');
    return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
  };
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data.map(d => ({ ...d, label: labelBulan(d.bulan) }))}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="label" />
        <YAxis tickFormatter={(v) => `${Math.round(Number(v) / 1000000)} jt`} />
        <Tooltip formatter={(v: any, n: any) => n === 'operasional' ? [v, 'Aktivitas Operasional'] : [money(Number(v)), n === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran']} />
        <Legend formatter={(v) => v === 'pemasukan' ? 'Pemasukan' : v === 'pengeluaran' ? 'Pengeluaran' : 'Aktivitas Operasional'} />
        <Line type="monotone" dataKey="pemasukan" stroke="#0c8290" strokeWidth={2.5} dot={false} />
        <Line type="monotone" dataKey="pengeluaran" stroke="#d9534f" strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
