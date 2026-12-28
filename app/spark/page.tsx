import type { Metadata, Viewport } from 'next';
import { Baloo_Thambi_2 } from 'next/font/google';
import SparkPage from '@/components/spark/SparkPage';
import './spark.css';

const baloo = Baloo_Thambi_2({ subsets: ['latin'], variable: '--f-baloo' });

export const metadata: Metadata = {
  title: 'Sarath G, Spark',
  description: 'Sarath G, full stack web developer in Chennai: client work, skills and experience, told by one bouncing globe.',
};
export const viewport: Viewport = { themeColor: '#f2492a' };

export default function Page() {
  return <div className={baloo.variable}><SparkPage /></div>;
}
