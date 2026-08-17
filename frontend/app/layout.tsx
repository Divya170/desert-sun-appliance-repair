import type { Metadata } from 'next';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileActionBar from '../components/MobileActionBar';
import RevealProvider from '../components/RevealProvider';
import { getAppliances, getSettings } from '../lib/server-api';
import './globals.css';

export const metadata: Metadata = {
  title: 'Desert Sun Appliance Repair — Phoenix, AZ',
  description:
    'Refrigerator, washer, dryer, oven and dishwasher repair in Phoenix, Arizona. Send the details and a photo, and choose the appointment window that works for you.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, appliances] = await Promise.all([getSettings(), getAppliances()]);

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&family=Public+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <RevealProvider />
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <a href="#main" className="skip-link">Skip to content</a>
          <Header settings={settings} />
          <main id="main" style={{ flex: 1 }}>{children}</main>
          <Footer settings={settings} appliances={appliances} />
          <MobileActionBar settings={settings} />
        </div>
        <style>{`
          .skip-link { position: absolute; left: -9999px; top: 8px; background: #221F1C; color: #fff;
            padding: 10px 16px; border-radius: 4px; text-decoration: none; z-index: 200; }
          .skip-link:focus { left: 16px; }
        `}</style>
      </body>
    </html>
  );
}
