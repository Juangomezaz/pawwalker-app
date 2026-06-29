import { RegisterForm } from '@/components/auth/RegisterForm';
import { Logo } from '@/components/icons/Logo';
import Link from 'next/link';

export default function RegisterPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b sticky top-0 bg-background/80 backdrop-blur z-10">
        <Link href="/Home" className="flex items-center gap-2" prefetch={false}>
          <Logo className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold font-headline text-primary">DoGy</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
            <Link href="/login" className="text-sm font-medium hover:underline underline-offset-4">
                ¿Ya tienes cuenta? Inicia Sesión
            </Link>
        </nav>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <RegisterForm />
      </main>
    </div>
  );
}
