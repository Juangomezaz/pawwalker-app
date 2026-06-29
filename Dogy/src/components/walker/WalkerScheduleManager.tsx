

'use client';

import { useState, useEffect, useMemo } from 'react';
import { addDays, format, startOfWeek, isSameDay, isBefore, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { Clock, ChevronLeft, ChevronRight, AlertCircle, Lock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { getWalkerBookings, getWalkerProfile } from '@/lib/data';
import type { Booking, Walker } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { supabase } from '@/lib/supabase';
import { Skeleton } from '../ui/skeleton';


export function WalkerScheduleManager() {
  const { toast } = useToast();
  const [walker, setWalker] = useState<Walker | null>(null);
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [existingBookings, setExistingBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const workHours = Array.from({ length: 13 }, (_, i) => `${String(6 + i).padStart(2, '0')}:00`); // 06:00 to 18:00

  const fetchWalkerData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
        const walkerProfile = await getWalkerProfile(session.user.id);
        if (walkerProfile) {
            setWalker(walkerProfile);
            const bookings = await getWalkerBookings(walkerProfile.idpaseador);
            setExistingBookings(bookings.filter(b => ['Programado'].includes(b.estado)));
        }
    }
    setLoading(false);
  };

  useEffect(() => {
    setLoading(true);
    fetchWalkerData();
  }, []);

  useEffect(() => {
    if (!walker) return;
    const channel = supabase.channel(`realtime-walker-schedule-${walker.idpaseador}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'paseo', filter: `idpaseador=eq.${walker.idpaseador}` }, (payload) => {
             getWalkerBookings(walker.idpaseador).then(bookings => {
               setExistingBookings(bookings.filter(b => ['Programado'].includes(b.estado)));
             });
        })
        .subscribe();
    return () => {
        supabase.removeChannel(channel);
    }
  }, [walker]);

  const days = Array.from({ length: 5 }, (_, i) => addDays(currentWeek, i));
  
  const bookedSlots = useMemo(() => {
    const slots = new Set<string>();
    existingBookings.forEach(booking => {
      // The naive timestamp from DB is parsed as local time by default with parseISO
      const bookingDate = parseISO(booking.fechahorainicio);
      slots.add(format(bookingDate, "yyyy-MM-dd'T'HH:mm"));
    });
    return slots;
  }, [existingBookings]);
  

 const isSlotInPast = (date: Date, time: string) => {
    const now = new Date();
    const [hour] = time.split(':').map(Number);
    const slotDate = new Date(date);
    slotDate.setHours(hour, 0, 0, 0);

    return isBefore(slotDate, now);
  };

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

  if (!walker) {
    return (
         <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Perfil no Encontrado</AlertTitle>
            <AlertDescription>
                No pudimos encontrar tu perfil de paseador. Por favor, asegúrate de haberlo configurado en la sección "Mi Perfil".
            </AlertDescription>
        </Alert>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div className="space-y-1">
                <CardTitle>Tu Agenda Semanal</CardTitle>
                <CardDescription>
                {format(currentWeek, "MMMM yyyy", { locale: es })}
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
      <CardContent className="space-y-6">
        <div className="grid grid-cols-5 gap-2 text-center">
          {days.map(day => (
            <div
              key={day.toString()}
              className={cn(
                "flex flex-col h-auto p-2 border rounded-lg",
                isSameDay(day, new Date()) && "border-primary",
                isBefore(day, new Date()) && !isSameDay(day, new Date()) && "opacity-50"
              )}
            >
              <span className="text-xs capitalize">{format(day, 'eee', { locale: es })}</span>
              <span className="text-lg font-bold">{format(day, 'd')}</span>
            </div>
          ))}
        </div>

        <div className="space-y-4 pt-4 border-t">
            <h3 className="font-semibold text-center text-lg">
                Vista de tu Disponibilidad
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {days.map(day => (
                    <div key={day.toISOString()} className="space-y-2">
                         <h4 className="text-center font-medium text-sm">{format(day, "eee d", { locale: es })}</h4>
                         <div className="space-y-1">
                            {workHours.map(hour => {
                                const [hourPart] = hour.split(':').map(Number);
                                const slotDateTime = new Date(day);
                                slotDateTime.setHours(hourPart, 0, 0, 0);

                                const slotToCheck = format(slotDateTime, "yyyy-MM-dd'T'HH:mm");
                                const isBooked = bookedSlots.has(slotToCheck);
                                const isInPast = isSlotInPast(day, hour);

                                return (
                                    <div
                                        key={hour}
                                        className={cn("text-xs text-center p-1.5 rounded-md", {
                                            "bg-red-100 text-red-800 border border-red-200": isBooked && !isInPast,
                                            "bg-gray-100 text-gray-400": isInPast,
                                            "bg-green-100 text-green-800 border border-green-200": !isBooked && !isInPast
                                        })}
                                    >
                                        {hour}
                                    </div>
                                )
                            })}
                         </div>
                    </div>
                ))}
            </div>
        </div>
        
        <Alert>
            <Lock className="h-4 w-4" />
            <AlertTitle>Gestión de Agenda</AlertTitle>
            <AlertDescription>
                Tu agenda se llena automáticamente cuando los dueños de mascotas te reservan. No es necesario bloquear horarios manualmente.
            </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
