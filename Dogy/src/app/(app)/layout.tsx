import { Header } from '@/components/layout/Header';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-muted/20">
      <Header />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 container mx-auto">
        <div className="bg-card p-6 rounded-lg shadow-sm border">
          {children}
        </div>
      </main>
    </div>
  );
}
