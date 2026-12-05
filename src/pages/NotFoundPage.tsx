import { ArrowLeft } from 'lucide-react';
import { Link } from '../lib/router';
import { useLanguage } from '../lib/language';

export function NotFoundPage() {
  const { t } = useLanguage();
  return <div className="page empty-page"><span className="error-code">404</span><h1>{t('Такой комнаты нет', 'This room does not exist')}</h1><p>{t('Похоже, за кулисами что-то перепутали.', 'Looks like something went wrong backstage.')}</p><Link to="/" className="button button--primary"><ArrowLeft /> {t('К выбору героя', 'Choose a hero')}</Link></div>;
}
