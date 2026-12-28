import type { Metadata } from 'next';
import InkPage from '@/components/ink/InkPage';
import './ink.css';

export const metadata: Metadata = {
  title: 'Sarath G, Ink & Palm',
  description: 'Sarath G, full stack web developer in Chennai: client work, skills and experience, painted in ink.',
};

export default function Page() {
  return <InkPage />;
}
