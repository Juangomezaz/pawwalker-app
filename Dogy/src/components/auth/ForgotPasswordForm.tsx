
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '../ui/alert';
import { supabase } from '@/lib/supabase';
import { CheckCircle } from 'lucide-react';

export function ForgotPasswordForm() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo enviar el correo de restablecimiento. Verifica que el correo sea correcto.',
      });
      return;
    }
    
    setSubmitted(true);
    toast({
      title: '¡Correo Enviado!',
      description: 'Si existe una cuenta con ese correo, recibirás un enlace para restablecer tu contraseña.',
    });
  };

  if (submitted) {
    return (
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                 <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                <CardTitle className="font-headline mt-4">Revisa tu Correo</CardTitle>
                <CardDescription>
                    Hemos enviado un enlace a <strong>{email}</strong> para que puedas restablecer tu contraseña.
                </CardDescription>
            </CardHeader>
        </Card>
    )
  }


  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="font-headline">Restablecer Contraseña</CardTitle>
        <CardDescription>
            Ingresa tu correo electrónico y te enviaremos un enlace para crear una nueva contraseña.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handlePasswordReset} className="space-y-4">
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
         
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Enviando...' : 'Enviar Enlace de Restablecimiento'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
