import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Campusly — Meet people from your campus',
  description: 'A campus-first social connection platform for students in India.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
