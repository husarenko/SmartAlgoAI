import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { Inter, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import { AuthProvider } from '@/context/AuthContext';
import NavLinks from '@/components/NavLinks';

const inter = Inter({ 
  subsets: ['latin', 'cyrillic'], 
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({ 
  subsets: ['latin'], 
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: 'SmartAlgo AI - Платформа для навчання алгоритмів',
  description: 'Інтелектуальна система з AST-аналізом та розумними підказками',
};

export default function RootLayout({ children }) {
  return (
    <html lang="uk" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', minHeight: '100vh' }}>
        <AuthProvider>
          <nav className="top-navbar d-flex align-items-center px-4 justify-content-between sticky-top">
            <Link href="/" className="text-decoration-none d-flex align-items-center gap-2">
              <div style={{ 
                width: '32px', 
                height: '32px', 
                borderRadius: '8px', 
                background: 'var(--accent-primary)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                color: '#1a1a1a', 
                fontWeight: 'bold' 
              }}>
                SA
              </div>
              <span style={{ color: 'var(--text-bright)', fontWeight: 600, fontSize: '1.2rem', letterSpacing: '0.5px' }}>
                SmartAlgo <span style={{ color: 'var(--accent-primary)' }}>AI</span>
              </span>
            </Link>
            <NavLinks />
          </nav>
          <main>
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
