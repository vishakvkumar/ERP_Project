import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { TenantProvider } from '@/lib/tenant-context';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NexusERP — Multi-Tenant Client & Project Management SaaS',
  description: 'Commercial-grade multi-tenant ERP platform for client management, project execution, GST invoicing, payments, documents, and reporting.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex overflow-hidden`}>
        <TenantProvider>
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
              {children}
            </main>
          </div>
        </TenantProvider>
      </body>
    </html>
  );
}
