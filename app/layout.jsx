import './globals.css';
import { Analytics } from '@vercel/analytics/next';

export const metadata = {
  description: 'UM Animal Research Group, Universiti Malaya: human-animal interaction and animal-assisted therapy in counseling and psychology.'
};
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Lora:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/site.css" />
      </head>
      <body suppressHydrationWarning>{children}<Analytics /></body>
    </html>
  );
}
