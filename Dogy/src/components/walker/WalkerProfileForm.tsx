
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Footprints } from 'lucide-react';
import { getWalkerProfile, updateWalkerProfile } from '@/lib/data';
import { Skeleton } from '../ui/skeleton';
import { supabase } from '@/lib/supabase';

const walkerProfileSchema = z.object({
  nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  apellido: z.string().optional(),
  email: z.string().email(),
  bio: z.string().min(20, 'La biografía debe tener al menos 20 caracteres.').max(300, 'La biografía no puede exceder los 300 caracteres.').optional().or(z.literal('')),
  zona: z.string().min(3, 'El área de servicio es obligatoria.').optional().or(z.literal('')),
  tarifa: z.coerce.number().min(1, 'El precio debe ser un número positivo.').optional(),
});

type WalkerProfileFormValues = z.infer<typeof walkerProfileSchema>;


export function WalkerProfileForm() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  
  const form = useForm<WalkerProfileFormValues>({
    resolver: zodResolver(walkerProfileSchema),
    defaultValues: {
      nombre: '',
      apellido: '',
      email: '',
      bio: '',
      zona: '',
      tarifa: 20000,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUserId(session.user.id);
        const walkerData = await getWalkerProfile(session.user.id);
        if (walkerData) {
          form.reset({
              nombre: walkerData.nombre || '',
              apellido: walkerData.apellido || '',
              email: session.user.email || '',
              bio: walkerData.bio || '',
              zona: walkerData.zona || '',
              tarifa: walkerData.tarifa || 0,
          });
        } else {
             form.reset({
                email: session.user.email || '',
                nombre: session.user.user_metadata?.full_name || ''
             })
        }
      }
      setLoading(false);
    };
    fetchProfile();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(data: WalkerProfileFormValues) {
    if (!userId) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo verificar el usuario.'});
        return;
    }
    
    try {
        await updateWalkerProfile(userId, data);
        toast({
          title: '¡Perfil de Paseador Actualizado!',
          description: 'Tu perfil público se ha guardado exitosamente.',
        });
    } catch(error: any) {
         toast({
          variant: 'destructive',
          title: 'Error al actualizar',
          description: 'No se pudo guardar tu perfil. ' + error.message,
        });
    }
  }

  if (loading) {
     return (
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
     )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
             <div className="flex items-center gap-2">
              <Footprints className="h-6 w-6 text-primary" />
              <CardTitle>Tu Perfil de Paseador</CardTitle>
            </div>
            <CardDescription>Esta información será visible para los dueños de mascotas.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="Alejandro" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="apellido"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Apellido</FormLabel>
                    <FormControl>
                      <Input placeholder="Rodriguez" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correo Electrónico</FormLabel>
                    <FormControl>
                      <Input placeholder="tu@example.com" {...field} disabled />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Biografía</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Cuéntales a los dueños de mascotas un poco sobre ti, tu experiencia y por qué amas a los perros."
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="zona"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Área de Servicio</FormLabel>
                    <FormControl>
                      <Input placeholder="ej., El Poblado, Laureles" {...field} />
                    </FormControl>
                    <FormDescription>Los barrios o ciudad donde ofreces servicio.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tarifa"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio por paseo de 60 min (COP)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="25000" {...field} />
                    </FormControl>
                    <FormDescription>Establece tu tarifa para un paseo estándar.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-end">
          <Button type="submit" disabled={form.formState.isSubmitting} className="bg-accent hover:bg-accent/90">
             {form.formState.isSubmitting ? 'Guardando...' : 'Actualizar Perfil'}
          </Button>
        </div>
      </form>
    </Form>
  );
}

    
