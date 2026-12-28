import type { Metadata, Viewport } from 'next';
import { Anybody } from 'next/font/google';
import SignalPage from '@/components/signal/SignalPage';
import './signal.css';

const anybody = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--f-any' });

export const metadata: Metadata = {
  title: 'Sarath G, Signal',
  description: 'Sarath G, full stack web developer in Chennai: client work, skills and experience on a dark stage lit by one screen.',
};
export const viewport: Viewport = { themeColor: '#0d0a14' };

export default function Page() {
  return <div className={anybody.variable}><SignalPage /></div>;
}
