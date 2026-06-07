import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DOCX → PDF Generator',
  description: 'Upload a DOCX template, map fields, and generate high-fidelity PDFs',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
