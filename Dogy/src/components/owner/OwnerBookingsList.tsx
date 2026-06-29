

'use client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format, parseISO, differenceInHours } from 'date-fns';
import { es } from 'date-fns/locale';
import { Card } from '../ui/card';
import { Clock, Dog, User, Calendar, CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { useEffect, useState, useTransition } from 'react';
import type { Booking, Walker } from '@/lib/types';
import { getOwnerBookings, getWalkerById, cancelBooking } from '@/lib/data';
import { Skeleton } from '../ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

const getStatusInfo = (status: Booking['estado']) => {
    switch (status) {
        case 'Programado':
            return { text: 'Programado', icon: <CheckCircle className="h-4 w-4 text-green-500" />, className: 'text-green-600 border-green-500/20 bg-green-500/10' };
        case 'Pendiente':
            return { text: 'Pendiente', icon: <HelpCircle className="h-4 w-4 text-amber-500" />, className: 'text-amber-600 border-amber-500/20 bg-amber-500/10' };
        case 'Cancelado':
             return { text: 'Cancelado', icon: <XCircle className="h-4 w-4 text-red-500" />, className: 'text-red-600 border-red-500/20 bg-red-500/10' };
        default:
            return { text: status, icon: <Clock className="h-4 w-4 text-primary" />, className: '' };
    }
}


export function OwnerBookingsList() {
    const { toast } = useToast();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [walkers, setWalkers] = useState<Map<string, Walker>>(new Map());
    const [loading, setLoading] = useState(true);
    const [isCanceling, startTransition] = useTransition();

    const fetchBookingsAndWalkers = async () => {
        // No setLoading(true) to avoid flicker on realtime updates
        const allMyBookings = await getOwnerBookings();
        
        const upcoming = allMyBookings
            .filter(b => ['Programado', 'Pendiente'].includes(b.estado))
            .sort((a, b) => new Date(a.fechahorainicio).getTime() - new Date(b.fechahorainicio).getTime());
        
        setBookings(upcoming);

        if (upcoming.length > 0) {
            const walkerIds = [...new Set(upcoming.map(b => b.idpaseador))];
             const newWalkerIds = walkerIds.filter(id => !walkers.has(id));

            if (newWalkerIds.length > 0) {
                const walkersMap = new Map<string, Walker>();
                const walkerPromises = newWalkerIds.map(id => getWalkerById(id));
                const resolvedWalkers = await Promise.all(walkerPromises);
                
                resolvedWalkers.forEach(walker => {
                    if(walker) {
                        walkersMap.set(walker.idpaseador, walker);
                    }
                });
                setWalkers(prev => new Map([...prev, ...walkersMap]));
            }
        }
        
        setLoading(false);
    };

    useEffect(() => {
        setLoading(true);
        fetchBookingsAndWalkers();

        const channel = supabase.channel('realtime-paseos-owner-list')
            .on('postgres_changes', 
                { event: '*', schema: 'public', table: 'paseo' }, 
                (payload) => {
                    fetchBookingsAndWalkers();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        }
    }, []);

    const handleCancelBooking = (bookingId: string) => {
        startTransition(async () => {
            try {
                await cancelBooking(bookingId);
                toast({
                    title: "Reserva Cancelada",
                    description: "La reserva ha sido cancelada exitosamente.",
                });
            } catch (error: any) {
                 toast({
                    variant: "destructive",
                    title: "Error al cancelar",
                    description: error.message,
                });
            }
        });
    }

    if (loading) {
        return (
            <Card>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Mascota</TableHead>
                            <TableHead>Fecha y Hora</TableHead>
                            <TableHead>Paseador</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="text-right">Acción</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(2)].map((_, i) => (
                         <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
        )
    }

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mascota</TableHead>
            <TableHead>Fecha y Hora</TableHead>
            <TableHead>Paseador</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.length > 0 ? bookings.map((booking) => {
            const walker = walkers.get(booking.idpaseador);
            const fullName = walker ? `${walker.nombre} ${walker.apellido || ''}`.trim() : 'Cargando...';
            const statusInfo = getStatusInfo(booking.estado);
             const canCancel = booking.estado === 'Programado' && differenceInHours(parseISO(booking.fechahorainicio), new Date()) >= 1;

            return (
                <TableRow key={booking.idpaseo}>
                    <TableCell>
                        <div className="flex items-center gap-2">
                            <Dog className="w-4 h-4 text-primary" />
                            <div className="font-medium">{booking.petName}</div>
                        </div>
                    </TableCell>
                    <TableCell>
                         <div className="flex items-center gap-2">
                           <Calendar className="w-4 h-4 text-muted-foreground" />
                           {format(parseISO(booking.fechahorainicio), "d 'de' LLL, yyyy 'a las' HH:mm", { locale: es })}
                        </div>
                    </TableCell>
                    <TableCell>
                        {walker ? (
                             <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-muted-foreground" />
                                {fullName}
                            </div>
                        ) : (
                            <Skeleton className="h-5 w-24" />
                        )}
                    </TableCell>
                    <TableCell>
                         <Badge variant="outline" className={cn("flex items-center gap-1.5 capitalize", statusInfo.className)}>
                            {statusInfo.icon}
                            {statusInfo.text}
                        </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        {(canCancel || booking.estado === 'Pendiente') && (
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="outline" size="sm" disabled={isCanceling}>
                                        {isCanceling ? 'Cancelando...' : 'Cancelar'}
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>¿Estás seguro de que quieres cancelar?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Esta acción no se puede deshacer. La reserva para el paseo de {booking.petName} será cancelada.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Volver</AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={() => handleCancelBooking(booking.idpaseo)}
                                        className="bg-destructive hover:bg-destructive/90"
                                        >
                                        Sí, Cancelar Reserva
                                    </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                    </TableCell>
                </TableRow>
            )
          }) : (
             <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    {"No tienes ninguna reserva próxima."}
                </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
