import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

// Dipisah agar library chart (recharts) hanya dimuat saat dashboard benar-benar
// dibuka, bukan ikut di bundle awal (login/website publik jadi lebih ringan & cepat).
export default function FinanceChart({ data, money }: { data: { name: string; jumlah: number }[]; money: (v: number) => string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis tickFormatter={(v) => `${Math.round(Number(v) / 1000000)} jt`} />
        <Tooltip formatter={(v: any) => money(Number(v))} />
        <Bar dataKey="jumlah" radius={[8, 8, 0, 0]} fill="#0c8290" />
      </BarChart>
    </ResponsiveContainer>
  );
}
