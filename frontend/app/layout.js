import './globals.css';
import { Bricolage_Grotesque, DM_Sans } from 'next/font/google';
import Providers from '../components/Providers';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', weight: ['600', '800'] });
const body = DM_Sans({ subsets: ['latin'], variable: '--font-body' });

export const metadata = { title: 'shopsphere – desk gear and gadgets', description: 'Full-stack e-commerce store' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
