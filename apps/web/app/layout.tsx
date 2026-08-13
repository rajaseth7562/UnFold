import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mingle — Meaningful connections',
  description: 'A thoughtful place to meet people.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
