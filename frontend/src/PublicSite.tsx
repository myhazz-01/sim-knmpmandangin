import React, { useState } from 'react';
import {
  Anchor, ChevronRight, Snowflake, Layers, Package, Mail, Phone, MapPin,
  Eye, X, ArrowRight, Fish, Images, Sparkles, CloudSun
} from 'lucide-react';
import Lightbox from './Lightbox';
import { fmtDate } from './utils';

const GRADIENTS = ['cat-blue', 'cat-green', 'cat-red', 'cat-purple'];
const GALLERY_TINTS = ['gal-blue', 'gal-green', 'gal-purple', 'gal-red'];
const UNIT_ICONS: any = { 0: Snowflake, 1: Layers, 2: Package };

export default function PublicSite({ content, partnerForm, setPartnerForm, submitPartner, loading, onLogin }: any) {
  const [lightbox, setLightbox] = useState<{ src: string; caption?: string } | null>(null);
  const [article, setArticle] = useState<any>(null);
  const units = content.units || [];
  const catalog = content.fishCatalog || [];
  const gallery = content.gallery || [];
  const articles = content.articles || [];

  return (
    <main className="public-shell">
      {/* ===== HERO (gelap) ===== */}
      <section className="hero" id="beranda">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={14} /> {content.stageBadge || 'Tahap Pembangunan & Persiapan Operasional'}</span>
          <h1>{content.heroTitle}</h1>
          <p>{content.heroSubtitle}</p>
          <div className="hero-buttons">
            <a className="btn btn-light" href="#katalog">Lihat Jenis Ikan Unggulan <ChevronRight size={16} /></a>
            <a className="btn btn-ghost" href="#kemitraan">Ajukan Kerja Sama Mitra <ArrowRight size={15} /></a>
          </div>
        </div>
        <aside className="hero-summary">
          <div className="hero-summary-head"><span>RINGKASAN KAWASAN</span><b>Fokus Pengelolaan KNMP</b></div>
          <span className="badge-soft">{content.stageBadge ? 'Persiapan' : 'Persiapan'}</span>
          <div className="hero-unit-list">
            {units.slice(0, 2).map((u: any, i: number) => {
              const Icon = UNIT_ICONS[i] || Snowflake;
              return (
                <div className="hero-unit-item" key={u.id || i}>
                  <span className="hero-unit-icon"><Icon size={18} /></span>
                  <div><b>{u.name}</b><p>{u.summary}</p></div>
                </div>
              );
            })}
          </div>
          <div className="hero-summary-foot"><span>Lokasi: Pulau Mandangin, Sampang</span><b>Terbuka untuk Mitra</b></div>
        </aside>
      </section>

      {/* ===== PROFIL & VISI ===== */}
      <section className="public-section" id="profil">
        <div className="section-kicker">PROFIL KAWASAN</div>
        <h2>{content.brandName}</h2>
        <p className="lead">{content.aboutText}</p>
      </section>

      {/* ===== UNIT USAHA ===== */}
      <section className="public-section" id="unit-usaha">
        <div className="section-kicker">STRUKTUR LAYANAN & FASILITAS</div>
        <h2>Unit Usaha Utama KNMP</h2>
        <p className="lead">Dirancang saling terhubung untuk mendukung alur hulu-hilir perikanan di Pulau Mandangin.</p>
        <div className="unit-grid">
          {units.map((u: any, i: number) => {
            const Icon = UNIT_ICONS[i] || Snowflake;
            return (
              <article className="unit-card" key={u.id || i}>
                <div className="unit-card-top">
                  <div className="unit-icon"><Icon size={22} /></div>
                  <span className="status-badge">{u.status || 'Tahap Persiapan'}</span>
                </div>
                <h3>{u.name}</h3>
                <p>{u.summary}</p>
                {Array.isArray(u.points) && u.points.length > 0 && (
                  <ul className="unit-points">{u.points.map((p: string, j: number) => <li key={j}>{p}</li>)}</ul>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* ===== KATALOG IKAN (etalase dinamis) ===== */}
      <section className="public-section tinted" id="katalog">
        <div className="section-head-row">
          <div><div className="section-kicker">ETALASE KOMODITAS POTENSIAL</div><h2>Jenis Ikan Unggulan KNMP Pulau Mandangin</h2>
            <p className="lead">Daftar jenis ikan yang dipromosikan kepada calon mitra pembeli. Klik gambar ikan untuk memperbesar; data tanggal datang dan lama penyimpanan diperbarui otomatis oleh tim pengelola.</p>
          </div>
          <span className="pill-tag"><Fish size={13} /> Data Simulasi / Katalog Dinamis</span>
        </div>
        {catalog.length ? (
          <div className="catalog-grid">
            {catalog.map((f: any, i: number) => (
              <article className={`catalog-card ${GRADIENTS[i % GRADIENTS.length]}`} key={f.id || i}>
                <div className="catalog-media" onClick={() => f.imageUrl && setLightbox({ src: f.imageUrl, caption: f.nama })}>
                  <span className="catalog-badge">{f.grade || 'Grade -'}</span>
                  {f.imageUrl && <button className="catalog-zoom" type="button"><Eye size={13} /> Galeri</button>}
                  {!f.imageUrl && <div className="catalog-placeholder"><Fish size={34} /></div>}
                  {f.imageUrl && <img src={f.imageUrl} alt={f.nama} loading="lazy" />}
                </div>
                <div className="catalog-body">
                  <small>{f.namaLatin || 'Komoditas Perikanan'}</small>
                  <b>{f.nama}</b>
                  <p>{f.catatan || 'Informasi mutu dan penanganan akan diperbarui oleh tim pengelola.'}</p>
                  <div className="catalog-spec"><span>Spesifikasi:</span><b>{f.ukuran || '-'}</b></div>
                  <div className="catalog-spec"><span>Musim Panen:</span><b>{f.musim || '-'}</b></div>
                  {typeof f.hariTersimpan === 'number' && f.tanggalDatang && (
                    <div className="catalog-duration">
                      <span>Tanggal Datang: {fmtDate(f.tanggalDatang)}</span>
                      <b className={f.hariTersimpan > 3 ? 'warn' : ''}>Tersimpan {f.hariTersimpan} Hari</b>
                    </div>
                  )}
                  {f.musimSaatDatang && <div className="catalog-season"><CloudSun size={13} /> Disimpan saat <b>{f.musimSaatDatang}</b></div>}
                  <div className="catalog-foot">
                    <span className="dot-ok">● Persiapan Suplai</span>
                    {f.imageUrl ? <button className="link-btn" onClick={() => setLightbox({ src: f.imageUrl, caption: f.nama })}>Lihat Gambar →</button> : <span className="muted-xs">Foto belum tersedia</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : <div className="empty-card">Katalog komoditas akan ditampilkan setelah data dipublikasikan oleh tim pengelola.</div>}
      </section>

      {/* ===== GALERI & KEGIATAN ===== */}
      <section className="public-section" id="galeri">
        <div className="section-head-row">
          <div><div className="section-kicker"><Images size={13} /> DOKUMENTASI & AKTIVITAS KAWASAN</div>
            <h2>Foto & Kegiatan KNMP Pulau Mandangin</h2>
            <p className="lead">Dokumentasi persiapan fasilitas, koordinasi perikanan, dan aktivitas lapangan untuk memberikan gambaran transparan kepada calon mitra dan investor.</p>
          </div>
          <a className="link-btn" href="#kemitraan">Diskusi Kerja Sama →</a>
        </div>
        {gallery.length ? (
          <div className="gallery-grid">
            {gallery.map((g: any, i: number) => (
              <article className="gallery-card" key={g.id || i}>
                <div className={`gallery-media ${GALLERY_TINTS[i % GALLERY_TINTS.length]}`}>
                  <span className="catalog-badge">{g.kategori || 'Kegiatan'}</span>
                  <button className="catalog-zoom" type="button" onClick={() => g.imageUrl && setLightbox({ src: g.imageUrl, caption: g.judul })}><Eye size={13} /> Perbesar</button>
                  {g.imageUrl ? <img src={g.imageUrl} alt={g.judul} loading="lazy" /> : <div className="catalog-placeholder"><Images size={34} /><span>Foto kegiatan dapat diunggah di Editor</span></div>}
                  <div className="gallery-caption"><span>{g.lokasi || 'Pulau Mandangin'}</span><span>{g.tanggal ? fmtDate(g.tanggal) : ''}</span></div>
                </div>
                <div className="catalog-body">
                  <b>{g.judul}</b>
                  <p>{g.deskripsi}</p>
                  <div className="catalog-foot"><button className="link-btn" onClick={() => setLightbox({ src: g.imageUrl, caption: g.judul })}>Deskripsi & Detail Foto</button><span className="muted-xs">Buka →</span></div>
                </div>
              </article>
            ))}
          </div>
        ) : <div className="empty-card">Dokumentasi kegiatan akan diperbarui oleh pengelola.</div>}
      </section>

      {/* ===== WAWASAN & EKSPOR ===== */}
      <section className="public-section tinted" id="wawasan">
        <div className="section-kicker">EDUKASI & PROMOSI PASAR</div>
        <h2>Wawasan Mutu & Peluang Kerja Sama</h2>
        <p className="lead">Panduan dan informasi promosi untuk memperkenalkan kesiapan rantai dingin serta potensi hasil laut Mandangin kepada calon mitra.</p>
        {articles.length ? (
          <div className="article-grid">
            {articles.map((a: any) => (
              <article className="article-card" key={a.id}>
                <div className="article-top"><span className="pill-tag soft">{a.kategori || 'Wawasan'}</span><small>{a.waktuBaca || '3 menit baca'}</small></div>
                <h3>{a.judul}</h3>
                <p>{a.ringkasan}</p>
                <button className="link-btn" onClick={() => setArticle(a)}>Baca Selengkapnya →</button>
              </article>
            ))}
          </div>
        ) : <div className="empty-card">Artikel wawasan akan ditampilkan setelah dipublikasikan oleh tim pengelola.</div>}
      </section>

      {/* ===== KEMITRAAN / KONTAK (gelap) ===== */}
      <section className="public-section dark" id="kemitraan">
        <div className="two-col public-two">
          <div>
            <div className="section-kicker">HUBUNGI PENGELOLA</div>
            <h2>Peluang Kerja Sama & Kontak KNMP</h2>
            <p className="lead">Silakan kirimkan pesan penjajakan kerja sama, permintaan informasi komoditas ikan, atau koordinasi kelembagaan. Pesan akan tercatat ke sistem internal KNMP.</p>
            <p className="contact-line"><MapPin size={17} /><span><b>Lokasi Kawasan</b><br />{content.contactAddress}</span></p>
            <p className="contact-line"><Mail size={17} /><span><b>Email Resmi</b><br />{content.contactEmail || 'Belum diatur pengelola'}</span></p>
            <p className="contact-line"><Phone size={17} /><span><b>Kontak Pengelola</b><br />{content.contactPhone || 'Belum diatur pengelola'}</span></p>
          </div>
          <form className="panel form-grid kontak-form" onSubmit={submitPartner}>
            <h3 className="form-title">Formulir Penjajakan Mitra / Pertanyaan</h3>
            <label>Nama Perusahaan / Instansi / Mitra *<input required placeholder="Contoh: CV Bahari Nusantara" value={partnerForm.instansi} onChange={e => setPartnerForm({ ...partnerForm, instansi: e.target.value })} /></label>
            <label>Nama Narahubung<input placeholder="Nama Anda" value={partnerForm.nama} onChange={e => setPartnerForm({ ...partnerForm, nama: e.target.value })} /></label>
            <label>Email / No. WhatsApp *<input required placeholder="email@perusahaan.com / 0812..." value={partnerForm.email} onChange={e => setPartnerForm({ ...partnerForm, email: e.target.value })} /></label>
            <label>Topik Kerja Sama<select value={partnerForm.topik || 'Kemitraan Pasokan Ikan / Buyer'} onChange={e => setPartnerForm({ ...partnerForm, topik: e.target.value })}>
              <option>Kemitraan Pasokan Ikan / Buyer</option><option>Investasi / Pendanaan</option><option>Teknologi & Rantai Dingin</option><option>Kelembagaan / Pemerintahan</option><option>Lainnya</option>
            </select></label>
            <label className="full">Pesan / Rencana Kerja Sama<textarea required placeholder="Tuliskan jenis ikan yang diminati, estimasi kebutuhan, atau pertanyaan Anda..." value={partnerForm.pesan} onChange={e => setPartnerForm({ ...partnerForm, pesan: e.target.value })} /></label>
            <button className="btn btn-primary full" disabled={loading}>Kirim Pengajuan Kerja Sama</button>
          </form>
        </div>
      </section>

      <div className="public-login"><span>Pengelola dan staf internal?</span><button className="btn btn-outline" onClick={onLogin}>Masuk ke Portal Tim</button></div>

      {lightbox && <Lightbox src={lightbox.src} caption={lightbox.caption} onClose={() => setLightbox(null)} />}
      {article && (
        <div className="lightbox-backdrop" onClick={() => setArticle(null)}>
          <div className="article-drawer panel" onClick={e => e.stopPropagation()}>
            <button className="lightbox-close dark" onClick={() => setArticle(null)}><X size={20} /></button>
            <span className="pill-tag soft">{article.kategori || 'Wawasan'}</span>
            <h2>{article.judul}</h2>
            <small className="muted">{article.waktuBaca || '3 menit baca'}</small>
            <div className="article-body">{String(article.isi || '').split('\n').map((p: string, i: number) => <p key={i}>{p}</p>)}</div>
          </div>
        </div>
      )}
    </main>
  );
}
