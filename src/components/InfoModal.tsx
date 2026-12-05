import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { EntityIcon } from './EntityIcon';
import { GameText } from './GameText';
import { useLanguage } from '../lib/language';

export interface ModalData {
  name: string;
  eyebrow: string;
  icon: string;
  description?: string;
  content?: ReactNode;
}

export function InfoModal({ data, onClose }: { data: ModalData | null; onClose: () => void }) {
  const { t } = useLanguage();
  useEffect(() => {
    if (!data) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
    };
  }, [data, onClose]);
  if (!data) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="info-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="icon-button modal-close" onClick={onClose} aria-label={t('Закрыть', 'Close')} autoFocus><X /></button>
        <div className="modal-heading"><EntityIcon src={data.icon} size="large" /><div><span className="eyebrow">{data.eyebrow}</span><h2 id="modal-title">{data.name}</h2></div></div>
        {data.description && <p><GameText text={data.description} /></p>}
        {data.content}
      </section>
    </div>
  );
}
