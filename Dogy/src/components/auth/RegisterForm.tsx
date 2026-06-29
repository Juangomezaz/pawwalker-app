
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '../ui/alert';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export function RegisterForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('owner');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: name,
          role: role, // This is read by the DB trigger
        }
      }
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // This property is key to detect if the user exists but is unconfirmed.
    if (signUpData.user && signUpData.user.identities && signUpData.user.identities.length === 0) {
        const { data: resendData, error: resendError } = await supabase.auth.resend({
            type: 'signup',
            email: email,
        });

        if (resendError) {
            setError(resendError.message);
        } else {
             toast({
                title: 'Correo de Confirmación Reenviado',
                description: 'Ya existe una cuenta con este correo pendiente de confirmación. Te hemos enviado un nuevo enlace.',
            });
             router.push('/login');
        }
    } else if (signUpData.user) {
        toast({
            title: '¡Registro Exitoso!',
            description: 'Hemos enviado un correo de confirmación. Por favor, verifica tu bandeja de entrada para activar tu cuenta.',
        });
        router.push('/login');
    }

    setLoading(false);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="font-headline">Crea tu Cuenta en DoGy</CardTitle>
        <CardDescription>
          Únete a nuestra comunidad de amantes de los perros.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre Completo</Label>
            <Input 
              id="name" 
              type="text" 
              placeholder="Juan Pérez" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
            />
          </div>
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
          </div>
          
           <div className="space-y-2">
                <Label>¿Cómo quieres usar DoGy?</Label>
                <RadioGroup 
                    defaultValue="owner" 
                    className="flex gap-4 pt-2"
                    value={role}
                    onValueChange={setRole}
                    disabled={loading}
                >
                    <Label className="flex items-center gap-2 font-normal p-4 border rounded-lg cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary">
                        <RadioGroupItem value="owner" id="owner" />
                        Quiero encontrar un paseador para mi perro.
                    </Label>
                    <Label className="flex items-center gap-2 font-normal p-4 border rounded-lg cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary">
                        <RadioGroupItem value="walker" id="walker" />
                        Quiero ofrecer mis servicios como paseador.
                    </Label>
                </RadioGroup>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            Al registrarte, aceptas nuestros <Link href="#" className="underline">Términos de Servicio</Link>.
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
