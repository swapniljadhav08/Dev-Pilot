import './globals.css';
import type { Metadata } from 'next';
import { AuthBootstrap } from './providers';

export const metadata: Metadata = {
  title: 'DevPilot AI',
  description: 'AI-first developer operating system scaffold',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthBootstrap>{children}</AuthBootstrap>
      </body>
    </html>
  );
}
