import React from 'react';
import { X } from 'lucide-react';

export default function Lightbox({ src, caption, onClose }: { src: string; caption?: string; onClose: () => void }) {
  return (
    <div className="lightbox-backdrop" onClick={onClose}>
      <button className="lightbox-close" onClick={onClose}><X size={22} /></button>
      <div className="lightbox-inner" onClick={e => e.stopPropagation()}>
        <img src={src} alt={caption || 'Foto'} />
        {caption && <p>{caption}</p>}
      </div>
    </div>
  );
}
