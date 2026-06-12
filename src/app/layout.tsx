import type { Metadata } from 'next';
import { Providers } from '@/providers';
import { Sidebar } from '@/components/Sidebar';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'ExampleHR Time-Off Platform',
  description:
    'A time-off management platform for employees and managers with real-time synchronization and reconciliation',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="flex">
            <Sidebar />
            <main className="flex-1 lg:ml-0 ml-0 w-full">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
