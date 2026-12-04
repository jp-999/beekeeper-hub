import Link from 'next/link';
import { m } from '@/lib/messages';

export default function NotFound() {
  return (
    <div className="nf">
      <span className="nf-ic" aria-hidden="true">🍯</span>
      <h1 className="page-title">{m.notFound.title}</h1>
      <p className="page-lead">{m.notFound.text}</p>
      <p><Link className="cta pri" href="/">{m.notFound.home}</Link></p>
    </div>
  );
}
