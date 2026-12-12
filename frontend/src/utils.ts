export const money = (v: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(v || 0));
// Tanggal lokal perangkat (bukan UTC), supaya default "hari ini" benar untuk WIB pagi hari.
export const toLocalDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dateNow = () => toLocalDate(new Date());
export const fmtDate = (v: string) => v ? new Date(v + 'T00:00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-';
export const fmtDateTime = (v: string) => v ? new Date(v).toLocaleString('id-ID') : '-';

// Dipakai saat server belum mengirim hariTersimpan (mis. draf lokal sebelum disimpan).
export function hariTersimpan(tanggalDatang?: string): number | null {
  if (!tanggalDatang) return null;
  const mulai = new Date(tanggalDatang + 'T00:00:00');
  if (isNaN(mulai.getTime())) return null;
  const sekarang = new Date(dateNow() + 'T00:00:00');
  const selisih = Math.round((sekarang.getTime() - mulai.getTime()) / 86400000);
  return selisih < 0 ? 0 : selisih;
}

export type Periode = 'semua' | 'mingguan' | 'bulanan' | 'tahunan' | 'kustom';

export function rentangPeriode(periode: Periode, from: string, to: string): { from: string; to: string } {
  const hariIni = dateNow();
  if (periode === 'semua') return { from: '', to: '' }; // kosong = tanpa filter tanggal
  if (periode === 'kustom') return { from: from || hariIni, to: to || hariIni };
  if (periode === 'mingguan') {
    const dt = new Date(); dt.setDate(dt.getDate() - 6);
    return { from: toLocalDate(dt), to: hariIni };
  }
  if (periode === 'tahunan') return { from: hariIni.slice(0, 4) + '-01-01', to: hariIni };
  return { from: hariIni.slice(0, 7) + '-01', to: hariIni };
}

// Kompres & ubah file gambar menjadi base64 (dataURL) di sisi klien, supaya unggahan
// ke Drive tetap ringan dan cepat walau foto asli besar.
export function fileToCompressedBase64(file: File, maxDim = 1600, quality = 0.82): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Berkas bukan gambar yang valid.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio); height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('Kanvas tidak didukung di perangkat ini.')); return; }
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = 'image/jpeg';
        resolve({ base64: canvas.toDataURL(mimeType, quality), mimeType });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function csvEscape(v: any) {
  const s = String(v ?? '');
  return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
