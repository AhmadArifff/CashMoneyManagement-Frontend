import './globals.css';
import { ANTI_FOUC_SCRIPT } from './lib/themeRegistry';

export const metadata = {
  title: 'CashMoneyManagement - Kelola Uangmu',
  description: 'CashMoneyManagement - kelola keuangan harian, zakat, dan sedekah kamu dengan mudah',
  icons: [
    { rel: 'icon', url: '/icons/icon-192.svg' },
    { rel: 'apple-touch-icon', url: '/icons/icon-192.svg' },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      data-theme="emerald-vault"
      data-theme-mode="dark"
      data-shell="sidebar"
      suppressHydrationWarning
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0B1120" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="icon" href="/asset/image/logo.png" />
        <link rel="apple-touch-icon" href="/asset/image/logo.png" />
        <script dangerouslySetInnerHTML={{ __html: ANTI_FOUC_SCRIPT }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
