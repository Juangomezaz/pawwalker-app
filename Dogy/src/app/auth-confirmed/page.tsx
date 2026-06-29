import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function AuthConfirmedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center p-4">
      <div className="max-w-md w-full">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-6" />
        <h1 className="text-3xl font-bold font-headline mb-2">¡Cuenta Verificada!</h1>
        <p className="text-muted-foreground mb-8">
          Gracias por confirmar tu dirección de correo electrónico. Tu cuenta ha sido activada correctamente.
        </p>
        <p className="text-muted-foreground text-sm">
          Puedes cerrar esta pestaña o <Link href="/login" className="underline text-primary">iniciar sesión ahora</Link>.
        </p>
      </div>
    </div>
  );
}
