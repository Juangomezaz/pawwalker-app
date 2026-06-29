
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '../ui/alert';
import { supabase } from '@/lib/supabase';
import { CheckCircle, AlertCircle } from 'lucide-react';

export function ResetPasswordForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [tokenFound, setTokenFound] = useState(true);

  useEffect(() => {
    // Supabase appends the access token and other details as a hash to the URL.
    // We can't read it directly on the server, so we check on the client.
    const hash = window.location.hash;
    if (!hash.includes('access_token')) {
        setTokenFound(false);
    }

    // This listener handles the password recovery event from Supabase
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        // If we get this event, it means the user has successfully arrived
        // from a password recovery link. We don't need to do anything here,
        // as the form will handle the update.
        // We set the tokenFound to true just in case.
        setTokenFound(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);


  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setError(null);
    setLoading(true);

    // This function updates the user's password.
    // Supabase automatically knows who the user is because they arrived
    // at this page from a special link containing a valid token.
    const { error: updateError } = await supabase.auth.updateUser({ password });

    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      toast({
        variant: 'destructive',
        title: 'Error al actualizar',
        description: 'No se pudo actualizar tu contraseña. El enlace puede haber expirado. Por favor, solicita uno nuevo.',
      });
      return;
    }
    
    setSuccess(true);
  };

  if (success) {
    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                 <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                <CardTitle className="font-headline mt-4">¡Contraseña Actualizada!</CardTitle>
                <CardDescription>
                    Tu contraseña ha sido cambiada exitosamente. Ahora puedes iniciar sesión con tus nuevas credenciales.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={() => router.push('/login')} className="w-full">
                    Ir a Iniciar Sesión
                </Button>
            </CardContent>
        </Card>
    )
  }

  if (!tokenFound) {
      return (
         <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                 <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
                <CardTitle className="font-headline mt-4">Enlace Inválido o Expirado</CardTitle>
                <CardDescription>
                    No hemos podido verificar tu solicitud. Por favor, solicita un nuevo enlace para restablecer tu contraseña.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={() => router.push('/forgot-password')} className="w-full">
                    Solicitar Nuevo Enlace
                </Button>
            </CardContent>
        </Card>
      )
  }


  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="font-headline">Crea tu Nueva Contraseña</CardTitle>
        <CardDescription>
            Elige una contraseña segura que no hayas usado antes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handlePasswordUpdate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Nueva Contraseña</Label>
            <Input 
              id="password" 
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirmar Nueva Contraseña</Label>
            <Input 
              id="confirm-password" 
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
         
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Actualizando...' : 'Actualizar Contraseña'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
