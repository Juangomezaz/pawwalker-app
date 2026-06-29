
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useEffect, useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Footprints, Dog, PlusCircle, Trash2, ChevronDown } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import { getOwnerProfile, updateOwnerProfile, addPet, deletePet } from '@/lib/data';
import { supabase } from '@/lib/supabase';
import type { Owner, Pet } from '@/lib/types';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

const ownerProfileSchema = z.object({
  nombre: z.string().optional(),
  apellido: z.string().optional(),
  email: z.string().email(),
  telefono: z.string().optional().or(z.literal('')),
  direccion: z.string().min(5, { message: "La dirección es obligatoria." }).optional().or(z.literal('')),
});

type OwnerProfileFormValues = z.infer<typeof ownerProfileSchema>;

const petSchema = z.object({
  nombremascota: z.string().min(1, { message: "Se requiere el nombre de la mascota." }),
  raza: z.string().min(2, { message: 'La raza debe tener al menos 2 caracteres.' }),
  tamano: z.enum(['Pequeño', 'Mediano', 'Grande'], { required_error: "Debes seleccionar un tamaño." }),
  edad: z.coerce.number().positive("La edad debe ser un número positivo.").optional().or(z.literal('')),
  comportamiento: z.enum(['Amistoso', 'Ansioso', 'Energético', 'Tranquilo']),
  cuidados_especiales: z.string().optional(),
});

type PetFormValues = z.infer<typeof petSchema>;


export function OwnerProfileForm() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [ownerData, setOwnerData] = useState<Owner | null>(null);
  const [isPetSubmitting, startPetTransition] = useTransition();


  const form = useForm<OwnerProfileFormValues>({
    resolver: zodResolver(ownerProfileSchema),
    defaultValues: {
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      direccion: '',
    },
    mode: 'onChange',
  });
  
  const petForm = useForm<PetFormValues>({
    resolver: zodResolver(petSchema),
    defaultValues: {
      nombremascota: '',
      raza: '',
      tamano: 'Mediano',
      edad: '',
      comportamiento: 'Amistoso',
      cuidados_especiales: '',
    }
  });

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        const profile = await getOwnerProfile(session.user.id);
        
        const sessionName = session.user.user_metadata?.full_name || '';
        const sessionEmail = session.user.email || '';

        form.reset({
          nombre: profile?.nombre || sessionName,
          email: sessionEmail,
          apellido: profile?.apellido || '',
          telefono: profile?.telefono || '',
          direccion: profile?.direccion || '',
        });

        if (profile) {
            setOwnerData(profile);
        } else {
            setOwnerData({
                user_id: session.user.id,
                email: sessionEmail,
                nombre: sessionName,
                iddueno: '' 
            });
        }
      }
      setLoading(false);
    };

    fetchProfile();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  async function onSubmit(data: OwnerProfileFormValues) {
    if (!ownerData?.user_id) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo verificar el usuario.'});
        return;
    }
    
    const submissionData: Partial<Owner> = {
        nombre: data.nombre,
        apellido: data.apellido,
        telefono: data.telefono,
        direccion: data.direccion,
    }

    try {
      await updateOwnerProfile(ownerData.user_id, submissionData);
      const updatedProfile = await getOwnerProfile(ownerData.user_id);
      setOwnerData(updatedProfile); 
      toast({
        title: '¡Perfil Actualizado!',
        description: 'Tus datos se han guardado correctamente.',
      });
    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Error al actualizar',
        description: error.message,
      });
    }
  }

  const handleAddPet = async (data: PetFormValues) => {
    let currentOwner = ownerData;

    if (!currentOwner?.iddueno) {
        toast({ title: 'Creando Perfil', description: 'Espera un momento, estamos guardando tu información principal primero.' });
        try {
            await form.handleSubmit(onSubmit)(); 
            const updatedProfile = await getOwnerProfile(currentOwner!.user_id!);
            if (!updatedProfile?.iddueno) {
                throw new Error("No se pudo crear el perfil de dueño. Intenta de nuevo.");
            }
            setOwnerData(updatedProfile);
            currentOwner = updatedProfile;
        } catch(e: any) {
            toast({ variant: 'destructive', title: 'Error', description: e.message });
            return;
        }
    }
    
    if (!currentOwner.iddueno) {
         toast({ variant: 'destructive', title: 'Error', description: 'No se ha cargado el perfil del dueño. Refresca la página.'});
         return;
    }

    startPetTransition(async () => {
      try {
        const newPetData: Omit<Pet, 'idmascota'> = {
            iddueno: currentOwner!.iddueno,
            nombremascota: data.nombremascota,
            raza: data.raza,
            tamano: data.tamano,
            edad: typeof data.edad === 'number' ? data.edad : undefined,
            comportamiento: data.comportamiento,
            cuidados_especiales: data.cuidados_especiales,
        };
        await addPet(newPetData);
        toast({
            title: '¡Mascota Añadida!',
            description: `${data.nombremascota} se ha añadido a tu perfil.`,
        });
        petForm.reset();
        
        if (ownerData?.user_id) {
            const profile = await getOwnerProfile(ownerData.user_id);
            setOwnerData(profile);
        }

      } catch (error: any) {
          toast({
              variant: 'destructive',
              title: 'Error al añadir mascota',
              description: `No se pudo guardar la mascota. ${error.message}`,
          });
      }
    });
  }

  const handlePetDeleted = async (petId: string) => {
    if (!ownerData?.user_id) return;
    try {
        await deletePet(petId);
        toast({
            title: 'Mascota Eliminada',
            description: 'La mascota ha sido eliminada de tu perfil.',
        });
        const profile = await getOwnerProfile(ownerData.user_id);
        setOwnerData(profile); 
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'No se pudo eliminar la mascota.',
        });
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-64" />
             <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Footprints className="h-6 w-6 text-primary" />
                <CardTitle>Tu Información</CardTitle>
              </div>
              <CardDescription>Gestiona tus detalles personales.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                      <FormItem>
                      <FormLabel>Tu Nombre</FormLabel>
                      <FormControl>
                          <Input placeholder="Juan" {...field} />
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
                      <FormLabel>Tu Apellido</FormLabel>
                      <FormControl>
                          <Input placeholder="Pérez" {...field} />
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
                name="telefono"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de Celular</FormLabel>
                    <FormControl>
                      <Input placeholder="300-123-4567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="direccion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tu Dirección de Recogida</FormLabel>
                    <FormControl>
                      <Input placeholder="Cra 43A # 1-50, Medellín" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          <div className="flex justify-end">
            <Button type="submit" disabled={form.formState.isSubmitting} className="bg-accent hover:bg-accent/90">
              {form.formState.isSubmitting ? 'Guardando...' : 'Actualizar Perfil'}
            </Button>
          </div>
        </form>
      </Form>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Dog className="h-6 w-6 text-primary" />
            <CardTitle>Mis Mascotas</CardTitle>
          </div>
          <CardDescription>Añade y gestiona los perfiles de tus amigos peludos.</CardDescription>
        </CardHeader>
        <CardContent>
           {ownerData?.pets && ownerData.pets.length > 0 ? (
                <div className="space-y-2">
                  {ownerData.pets.map((pet) => (
                    <Collapsible key={pet.idmascota} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                           <p className="font-semibold">{pet.nombremascota}</p>
                           <CollapsibleTrigger asChild>
                              <Button variant="ghost" size="sm" className="w-9 p-0">
                                <ChevronDown className="h-4 w-4" />
                                <span className="sr-only">Toggle</span>
                              </Button>
                            </CollapsibleTrigger>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handlePetDeleted(pet.idmascota)}
                        >
                            <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                      <CollapsibleContent className="space-y-3 pt-4 text-sm text-muted-foreground">
                        <p><strong>Raza:</strong> {pet.raza}</p>
                        <p><strong>Tamaño:</strong> {pet.tamano}</p>
                        {pet.edad && <p><strong>Edad:</strong> {pet.edad} años</p>}
                        {pet.comportamiento && <p><strong>Comportamiento:</strong> {pet.comportamiento}</p>}
                        {pet.cuidados_especiales && <p><strong>Cuidados:</strong> {pet.cuidados_especiales}</p>}
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                </div>
            ) : (
                <div className="text-center text-muted-foreground py-4">
                    Aún no has añadido ninguna mascota.
                </div>
            )}
            <Form {...petForm}>
                <form onSubmit={petForm.handleSubmit(handleAddPet)} className="space-y-4 mt-6 pt-6 border-t">
                    <h3 className="font-medium text-lg">Añadir Nueva Mascota</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={petForm.control}
                        name="nombremascota"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nombre de la Mascota</FormLabel>
                            <FormControl>
                              <Input placeholder="Firulais" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={petForm.control}
                        name="raza"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Raza</FormLabel>
                            <FormControl>
                              <Input placeholder="Chandoso Criollo" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={petForm.control}
                            name="edad"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Edad (años)</FormLabel>
                                <FormControl>
                                <Input type="number" placeholder="5" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                        control={petForm.control}
                        name="tamano"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Tamaño</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecciona el tamaño" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                <SelectItem value="Pequeño">Pequeño (0-9 kg)</SelectItem>
                                <SelectItem value="Mediano">Mediano (9.5-22 kg)</SelectItem>
                                <SelectItem value="Grande">Grande (23+ kg)</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                     </div>
                     <FormField
                        control={petForm.control}
                        name="comportamiento"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Comportamiento</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecciona el comportamiento" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Amistoso">Amistoso</SelectItem>
                                    <SelectItem value="Ansioso">Ansioso</SelectItem>
                                    <SelectItem value="Energético">Energético</SelectItem>
                                    <SelectItem value="Tranquilo">Tranquilo</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={petForm.control}
                        name="cuidados_especiales"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Cuidados Especiales</FormLabel>
                            <FormControl>
                            <Textarea
                                placeholder="ej., Alergias, medicamentos, no le gustan los gatos, etc."
                                {...field}
                            />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <Button type="submit" variant="outline" disabled={isPetSubmitting}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        {isPetSubmitting ? 'Añadiendo...' : 'Añadir Mascota'}
                    </Button>
                </form>
            </Form>
        </CardContent>
      </Card>
    </div>
  );
}
