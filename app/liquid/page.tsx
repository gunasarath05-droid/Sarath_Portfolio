import type { Metadata, Viewport } from 'next';
import { Bodoni_Moda } from 'next/font/google';
import LiquidPage from '@/components/liquid/LiquidPage';
import './liquid.css';

const bodoni = Bodoni_Moda({ subsets: ['latin'], style: 'italic', variable: '--f-bodoni' });

export const metadata: Metadata = {
  title: 'Sarath G, Liquid',
  description: 'Sarath G, full stack web developer in Chennai: client work, skills and experience, written in ink that is still wet.',
};
export const viewport: Viewport = { themeColor: '#cfdae8' };

export default function Page() {
  return <div className={bodoni.variable}><LiquidPage /></div>;
}
