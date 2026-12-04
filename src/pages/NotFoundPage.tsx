import { ArrowLeft } from 'lucide-react';
import { Link } from '../lib/router';

export function NotFoundPage() {
  return <div className="page empty-page"><span className="error-code">404</span><h1>Такой комнаты нет</h1><p>Похоже, за кулисами что-то перепутали.</p><Link to="/" className="button button--primary"><ArrowLeft /> К выбору героя</Link></div>;
}
