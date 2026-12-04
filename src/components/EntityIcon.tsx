import { assetUrl } from '../lib/assets';

export function EntityIcon({ src, alt = '', size = 'medium', className = '' }: {
  src?: string;
  alt?: string;
  size?: 'small' | 'medium' | 'large' | 'hero';
  className?: string;
}) {
  if (!src) return <span className={`entity-icon entity-icon--${size} entity-icon--empty ${className}`}><img src={assetUrl('assets/upgrades/cog.svg')} alt={alt} /></span>;
  return (
    <span className={`entity-icon entity-icon--${size} ${className}`}>
      <img src={assetUrl(src)} alt={alt} loading={size === 'hero' ? 'lazy' : 'eager'} />
    </span>
  );
}
