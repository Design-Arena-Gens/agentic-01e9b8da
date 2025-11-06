export const metadata = {
  title: 'T?o video ch? kh? trong v??n chu?i',
  description: 'Sinh video ng?n ch? kh? ?ang ch?i trong v??n chu?i (t?o tr?n tr?nh duy?t)'
};

import './globals.css';
import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
