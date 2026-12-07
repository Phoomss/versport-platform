import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง',
  description: 'Central Sports Competition Management System',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className="min-h-screen bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
