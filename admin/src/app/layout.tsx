import type { Metadata, Viewport } from 'next';
// Шрифты хостятся локально (из npm-пакетов @fontsource-variable),
// чтобы сборка не зависела от доступности Google Fonts.
import '@fontsource-variable/manrope/index.css';
import '@fontsource-variable/inter/index.css';
import '@fontsource-variable/jetbrains-mono/index.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Primary Oil — Консоль управления складом и сайтом',
  description:
    'Управление каталогом смазочных материалов, фильтров, автохимии, контентом сайта и заявками клиентов',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
