import React from 'react';
import { Periode } from './utils';

const OPTIONS: { id: Periode; label: string }[] = [
  { id: 'semua', label: 'Semua' }, { id: 'mingguan', label: 'Mingguan' }, { id: 'bulanan', label: 'Bulanan' },
  { id: 'tahunan', label: 'Tahunan' }, { id: 'kustom', label: 'Rentang Tanggal' }
];

export default function PeriodFilter({ periode, setPeriode, custom, setCustom }: { periode: Periode; setPeriode: (p: Periode) => void; custom: { from: string; to: string }; setCustom: (c: { from: string; to: string }) => void; }) {
  return (
    <div className="period-filter">
      <div className="period-tabs">{OPTIONS.map(o => <button key={o.id} type="button" className={periode === o.id ? 'active' : ''} onClick={() => setPeriode(o.id)}>{o.label}</button>)}</div>
      {periode === 'kustom' && (
        <div className="period-range">
          <input type="date" value={custom.from} onChange={e => setCustom({ ...custom, from: e.target.value })} />
          <span>s/d</span>
          <input type="date" value={custom.to} onChange={e => setCustom({ ...custom, to: e.target.value })} />
        </div>
      )}
    </div>
  );
}
