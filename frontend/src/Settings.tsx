import React, { useState } from 'react';
import { Sun, Moon, Lock, Users, ShieldCheck } from 'lucide-react';

const PIN_KEY = 'knmp_quick_pin';

export default function SettingsPage({ user, theme, setTheme, isMaster, goUsers }: any) {
  const [pin, setPin] = useState('');
  const [pinSaved, setPinSaved] = useState(!!localStorage.getItem(PIN_KEY));
  const [msg, setMsg] = useState('');

  function savePin(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[0-9]{4,6}$/.test(pin)) { setMsg('PIN harus 4-6 digit angka.'); return; }
    localStorage.setItem(PIN_KEY, pin);
    setPinSaved(true); setPin(''); setMsg('PIN perangkat ini berhasil disimpan.');
  }
  function clearPin() { localStorage.removeItem(PIN_KEY); setPinSaved(false); setMsg('PIN perangkat ini dihapus.'); }

  return (
    <main className="page narrow">
      <div className="workspace-head"><div><div className="section-kicker">PENGATURAN</div><h1>Pengaturan Akun & Tampilan</h1><p className="muted">Pengaturan ini tersimpan per perangkat/browser, tidak memengaruhi akun lain.</p></div></div>

      <section className="panel"><div className="panel-heading"><h2>Profil Akun</h2></div>
        <p><b>{user?.nama}</b><br /><span className="muted">{user?.email} · {user?.unit || '-'}</span></p>
      </section>

      <section className="panel"><div className="panel-heading"><h2>Tampilan</h2></div>
        <p className="muted">Pilih mode tampilan dashboard sesuai kenyamanan Anda.</p>
        <div className="theme-toggle">
          <button type="button" className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')}><Sun size={16} /> Mode Terang</button>
          <button type="button" className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}><Moon size={16} /> Mode Gelap</button>
        </div>
      </section>

      <section className="panel"><div className="panel-heading"><h2><Lock size={16} /> Kunci Cepat (PIN Perangkat)</h2></div>
        <p className="muted">PIN ini hanya untuk mengunci layar sementara di perangkat ini (misal saat meninggalkan meja kerja). Login tetap menggunakan akun Google seperti biasa; PIN tidak menggantikan sistem login.</p>
        {pinSaved ? (
          <div className="button-row"><span className="status-active">PIN aktif di perangkat ini</span><button className="btn btn-outline" onClick={clearPin}>Hapus PIN</button></div>
        ) : (
          <form onSubmit={savePin} className="form-grid">
            <label>PIN baru (4-6 digit)<input inputMode="numeric" maxLength={6} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ''))} /></label>
            <button className="btn btn-primary full">Simpan PIN</button>
          </form>
        )}
        {msg && <small className="muted">{msg}</small>}
      </section>

      {isMaster && (
        <section className="panel"><div className="panel-heading"><h2><ShieldCheck size={16} /> Persetujuan Anggota</h2></div>
          <p className="muted">Menyetujui anggota baru atau mengubah peran dilakukan di menu Master Pengguna.</p>
          <button className="btn btn-outline" onClick={goUsers}><Users size={15} /> Buka Master Pengguna</button>
        </section>
      )}
    </main>
  );
}

export function quickPinActive() { return !!localStorage.getItem(PIN_KEY); }
export function checkQuickPin(v: string) { return localStorage.getItem(PIN_KEY) === v; }
