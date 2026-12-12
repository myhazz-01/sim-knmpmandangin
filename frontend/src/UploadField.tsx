import React, { useState } from 'react';
import { UploadCloud, Link2, Image as ImageIcon } from 'lucide-react';
import { fileToCompressedBase64 } from './utils';
import { api } from './api';

// Dipakai di form Katalog Ikan & Galeri: upload file (dikonversi base64 lalu disimpan
// ke Drive oleh backend, hanya URL yang kembali) ATAU tempel link gambar langsung.
export default function UploadField({ value, onChange, scope }: { value: string; onChange: (url: string) => void; scope: string }) {
  const [mode, setMode] = useState<'upload' | 'link'>('upload');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function handleFile(file: File | null) {
    if (!file) return;
    setErr(''); setBusy(true);
    try {
      const { base64, mimeType } = await fileToCompressedBase64(file);
      const result: any = await api('media.upload', { base64, mimeType, filename: file.name, scope });
      onChange(result.url);
    } catch (e: any) { setErr(e.message || 'Gagal mengunggah foto.'); }
    finally { setBusy(false); }
  }

  return (
    <div className="upload-field">
      <div className="upload-tabs">
        <button type="button" className={mode === 'upload' ? 'active' : ''} onClick={() => setMode('upload')}><UploadCloud size={14} /> Unggah Foto</button>
        <button type="button" className={mode === 'link' ? 'active' : ''} onClick={() => setMode('link')}><Link2 size={14} /> Tempel Link</button>
      </div>
      {mode === 'upload' ? (
        <label className="upload-drop">
          <input type="file" accept="image/*" onChange={e => handleFile(e.target.files?.[0] || null)} disabled={busy} />
          <UploadCloud size={18} /> {busy ? 'Mengunggah ke Drive...' : 'Pilih gambar (otomatis tersimpan ke Google Drive)'}
        </label>
      ) : (
        <input type="url" placeholder="https://drive.google.com/... atau URL gambar lain" value={value} onChange={e => onChange(e.target.value)} />
      )}
      {err && <small className="upload-error">{err}</small>}
      {value && <div className="upload-preview"><ImageIcon size={14} /> <span>{value}</span></div>}
    </div>
  );
}
