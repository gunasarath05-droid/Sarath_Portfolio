import type { Metadata, Viewport } from 'next';
import { Anek_Latin, Anek_Tamil, Arima } from 'next/font/google';
import TransitionProvider from '@/components/Transition';
import { me } from '@/lib/content';
import './globals.css';

const latin = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--f-latin' });
const tamil = Anek_Tamil({ subsets: ['tamil'], axes: ['wdth'], variable: '--f-tamil' });
const arima = Arima({ subsets: ['latin'], variable: '--f-arima' });

export const metadata: Metadata = {
  title: `${me.name}, ${me.role.toLowerCase()} in ${me.city}`,
  description: 'Portfolio of Sarath G, full stack web developer in Chennai. One portfolio, designed four ways.',
};
export const viewport: Viewport = { themeColor: '#dfe2d9' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${latin.variable} ${tamil.variable} ${arima.variable}`}>
      <body><TransitionProvider>{children}</TransitionProvider></body>
    </html>
  );
}
