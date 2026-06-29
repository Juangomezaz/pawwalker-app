
'use client';

import { useState, useEffect, useTransition, useMemo } from 'react';
import { addDays, format, startOfWeek, isSameDay, isBefore, parseISO, setHours, setMinutes, setSeconds, setMilliseconds } from 'date-fns';
import { es } from 'date-fns/locale';
import { Clock, ChevronLeft, ChevronRight, AlertCircle, Dog, CreditCard as CreditCardIcon, CalendarOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { getOwnerProfile, getWalkerBookings, addBooking } from '@/lib/data';
import type { Walker, Booking, Pet, Owner } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { supabase } from '@/lib/supabase';
import { Skeleton } from '../ui/skeleton';


export function WalkerBookingCalendar({ walker }: { walker: Walker }) {
  const { toast } = useToast();
  const [owner, setOwner] = useState<Owner | null>(null);
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedPet, setSelectedPet] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('Efectivo');
  const [existingBookings, setExistingBookings] = useState<Booking[]>([]);
  const [isSubmitting, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const workHours = useMemo(() => Array.from({ length: 13 }, (_, i) => `${String(6 + i).padStart(2, '0')}:00`), []); // 06:00 to 18:00

  const fetchInitialData = async () => {
      setLoading(true);
      try {
        const [bookings, ownerData] = await Promise.all([
            getWalkerBookings(walker.idpaseador),
            getOwnerProfile()
        ]);
        
        setExistingBookings(bookings.filter(b => ['Programado', 'Pendiente'].includes(b.estado)));
        setOwner(ownerData);
        
        if (ownerData?.pets && ownerData.pets.length > 0 && !selectedPet) {
            setSelectedPet(ownerData.pets[0].nombremascota);
        }
      } catch (error) {
        console.error("Error fetching initial data", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "No se pudieron cargar los datos de la agenda. Intenta de nuevo."
        })
      } finally {
        setLoading(false);
      }
  };


  useEffect(() => {
    fetchInitialData();

     const channel = supabase.channel(`realtime-walker-bookings-${walker.idpaseador}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'paseo', filter: `idpaseador=eq.${walker.idpaseador}` }, (payload) => {
             getWalkerBookings(walker.idpaseador).then(bookings => {
                setExistingBookings(bookings.filter(b => ['Programado', 'Pendiente'].includes(b.estado)));
            });
        })
        .subscribe();

    return () => {
        supabase.removeChannel(channel);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walker.idpaseador]);
  
  const bookedSlots = useMemo(() => {
    const slots = new Set<string>();
    existingBookings.forEach(booking => {
        // The DB `fechahorainicio` is a naive timestamp string.
        // We parse it into a Date object, which will be in the browser's local timezone.
        const bookingDate = parseISO(booking.fechahorainicio);
        // We format it into a consistent key for easy lookup.
        slots.add(format(bookingDate, "yyyy-MM-dd'T'HH:mm"));
    });
    return slots;
  }, [existingBookings]);
  
  const availableSlots = useMemo(() => {
    if (!selectedDate) return [];

    return workHours.filter(hour => {
      const now = new Date();
      const [hourPart, minutePart] = hour.split(':').map(Number);
      
      // Create a date object for the current slot in the user's local timezone
      const slotDateTime = setMilliseconds(setSeconds(setMinutes(setHours(selectedDate, hourPart), minutePart), 0), 0);

      // Create the key to check against booked slots
      const slotKey = format(slotDateTime, "yyyy-MM-dd'T'HH:mm");
      const isBooked = bookedSlots.has(slotKey);
      
      // Check if the slot is in the past
      const isInPast = isBefore(slotDateTime, now);

      // A slot is available if it's not booked and not in the past.
      return !isBooked && !isInPast;
    });
  }, [selectedDate, workHours, bookedSlots]);
  
  const handleBookWalk = async () => {
    if (!selectedDate || !selectedTime || !selectedPet || !selectedPaymentMethod || !owner) {
        toast({
            variant: 'destructive',
            title: 'Error de Reserva',
            description: 'Por favor inicia sesión, selecciona una fecha, hora, mascota y método de pago.',
        });
        return;
    }

    if (!owner.iddueno) {
        toast({ variant: 'destructive', title: 'Error de Perfil', description: 'No se pudo encontrar tu perfil de dueño. Asegúrate de haber guardado tu información en "Mi Perfil".' });
        return;
    }

    startTransition(async () => {
      const [hour, minute] = selectedTime.split(':').map(Number);
      const localDate = setMilliseconds(setSeconds(setMinutes(setHours(selectedDate, hour), minute), 0), 0);
      
      // Format as a "naive" timestamp string for the DB, matching what `data.ts` expects
      const naiveDateTimeString = format(localDate, "yyyy-MM-dd HH:mm:ss");

      const petData = owner.pets?.find(p => p.nombremascota === selectedPet);
      if (!petData) {
          toast({ variant: 'destructive', title: 'Error', description: 'Mascota no encontrada.' });
          return;
      }

      const newBooking = {
          iddueno: owner.iddueno,
          idpaseador: walker.idpaseador,
          idmascota: petData.idmascota,
          fechahorainicio: naiveDateTimeString, 
          metodopago: selectedPaymentMethod,
      };

      try {
        await addBooking(newBooking);
    
        toast({
            title: '¡Solicitud Enviada!',
            description: `Tu solicitud de paseo con ${walker.nombre} ha sido enviada. Recibirás una notificación cuando sea confirmada.`,
        });
        
        setSelectedDate(null);
        setSelectedTime(null);
      } catch (error: any) {
          toast({
              variant: 'destructive',
              title: 'Error al Solicitar',
              description: error.message || 'Este horario ya no está disponible. Por favor, selecciona otro.',
          });
          // Refetch bookings to ensure UI is up-to-date
          const bookings = await getWalkerBookings(walker.idpaseador);
          setExistingBookings(bookings.filter(b => ['Programado', 'Pendiente'].includes(b.estado)));
      }
    });
  };

  const handleSelectDate = (day: Date) => {
    setSelectedDate(day);
    setSelectedTime(null);
  };

  const days = Array.from({ length: 5 }, (_, i) => addDays(currentWeek, i));

  const goToPreviousWeek = () => {
    setCurrentWeek(addDays(currentWeek, -7));
  };

  const goToNextWeek = () => {
    setCurrentWeek(addDays(currentWeek, 7));
  };

  if (loading) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-1/4" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-64 w-full" />
            </CardContent>
        </Card>
    );
  }

  return (
    <div className="space-y-6">
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div className="space-y-1">
                <CardTitle>1. Elige un día</CardTitle>
                <CardDescription>
                Semana de {format(currentWeek, "MMMM yyyy", { locale: es })}
                </CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={goToPreviousWeek} disabled={isBefore(currentWeek, startOfWeek(new Date(), { weekStartsOn: 1 }))}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={goToNextWeek}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-5 gap-2 text-center">
          {days.map(day => (
            <Button
              key={day.toString()}
              variant={selectedDate && isSameDay(day, selectedDate) ? 'default' : 'outline'}
              className={cn(
                "flex flex-col h-auto p-2",
                isSameDay(day, new Date()) && "border-primary",
                isBefore(day, new Date()) && !isSameDay(day, new Date()) && "opacity-50"
              )}
              onClick={() => handleSelectDate(day)}
              disabled={isBefore(day, new Date()) && !isSameDay(day, new Date())}
            >
              <span className="text-xs capitalize">{format(day, 'eee', { locale: es })}</span>
              <span className="text-lg font-bold">{format(day, 'd')}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>

    {selectedDate && (
        <Card>
            <CardHeader>
                <CardTitle>2. Elige una hora</CardTitle>
                <CardDescription>
                Horarios disponibles para el {format(selectedDate, "eeee, d 'de' MMMM", { locale: es })}
                </CardDescription>
            </CardHeader>
            <CardContent>
              {availableSlots.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {availableSlots.map(hour => (
                      <Button
                          key={hour}
                          variant={selectedTime === hour ? 'default' : 'outline'}
                          onClick={() => setSelectedTime(hour)}
                          className="w-full flex items-center gap-2"
                      >
                          <Clock className="w-4 h-4" />
                          {hour}
                      </Button>
                    ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
                  <CalendarOff className="w-10 h-10 mb-2"/>
                  <p className="font-semibold">No hay horarios disponibles</p>
                  <p className="text-sm">Este paseador no tiene horas libres para el día seleccionado. Por favor, elige otro día.</p>
                </div>
              )}
            </CardContent>
        </Card>
    )}

    {selectedDate && selectedTime && owner && (
        <Card>
            <CardHeader>
                <CardTitle>3. Confirma los detalles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <h4 className="font-semibold">Resumen de la Solicitud</h4>
                    <p className="text-muted-foreground text-sm">
                        Paseo con <span className="font-bold text-foreground">{walker.nombre}</span> el <span className="font-bold text-foreground">{format(selectedDate, "eeee d 'de' LLL", { locale: es })}</span> a las <span className="font-bold text-foreground">{selectedTime}</span>.
                    </p>
                </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2"><Dog className="w-4 h-4"/> ¿Para qué mascota?</label>
                        <Select value={selectedPet || ''} onValueChange={setSelectedPet}>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecciona una mascota" />
                            </SelectTrigger>
                            <SelectContent>
                                {owner.pets && owner.pets.length > 0 ? owner.pets.map(pet => (
                                    <SelectItem key={pet.idmascota} value={pet.nombremascota}>{pet.nombremascota} ({pet.raza})</SelectItem>
                                )) : <SelectItem value="none" disabled>No tienes mascotas</SelectItem>}
                            </SelectContent>
                        </Select>
                    </div>
                        <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2"><CreditCardIcon className="w-4 h-4"/> Método de Pago</label>
                        <Select value={selectedPaymentMethod} onValueChange={setSelectedPaymentMethod}>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecciona método de pago" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Efectivo">Efectivo</SelectItem>
                                <SelectItem value="Transferencia">Transferencia</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Solicitud Pendiente de Confirmación</AlertTitle>
                    <AlertDescription>
                        Tu solicitud será enviada al paseador para su confirmación.
                    </AlertDescription>
                </Alert>

                <Button size="lg" className="w-full bg-accent hover:bg-accent/90" onClick={handleBookWalk} disabled={!selectedPet || isSubmitting}>
                    {isSubmitting ? 'Enviando Solicitud...' : 'Enviar Solicitud de Paseo'}
                </Button>
            </CardContent>
        </Card>
    )}
    
    {selectedDate && selectedTime && !owner && (
            <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Inicia Sesión</AlertTitle>
            <AlertDescription>
                Por favor, <a href="/login" className="font-bold underline">inicia sesión</a> para completar tu reserva.
            </AlertDescription>
            </Alert>
    )}
    </div>
  );
}

    