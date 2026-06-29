
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '../ui/alert';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { getWalkerProfile } from '@/lib/data';

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError) {
      setError(loginError.message);
      toast({
        variant: 'destructive',
        title: 'Error de inicio de sesión',
        description: 'Tus credenciales son incorrectas. Por favor, verifica tus datos y asegúrate de haber confirmado tu cuenta de correo.',
      });
      setLoading(false);
      return;
    }

    if (!data.user) {
        toast({
            variant: 'destructive',
            title: 'Error inesperado',
            description: 'No se pudo obtener la información del usuario. Inténtalo de nuevo.',
        });
        setLoading(false);
        return;
    }


    toast({
      title: '¡Inicio de sesión exitoso!',
      description: 'Redirigiendo a tu panel...',
    });
    
    // Check user's role to redirect correctly
    const walkerProfile = await getWalkerProfile(data.user.id);
    if (walkerProfile) {
        router.push('/walker/dashboard');
    } else {
        router.push('/owner/request');
    }
    
    setLoading(false);
  };


  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="font-headline">¡Bienvenido de Nuevo!</CardTitle>
        <CardDescription>
            Inicia sesión para encontrar un paseador o gestionar tus paseos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Correo Electrónico</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="tu@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input 
              id="password" 
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
             <div className="text-right">
                <Link href="/forgot-password" className="text-sm text-muted-foreground hover:underline">
                    ¿Olvidaste tu contraseña?
                </Link>
             </div>
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </Button>
        </form>
         <div className="mt-4 text-center text-sm text-muted-foreground">
          ¿No tienes una cuenta?{' '}
          <Link href="/register" className="underline text-primary font-semibold">
            Regístrate
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
