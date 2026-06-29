

'use client';

import type { Booking, Owner, Pet } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { format, parseISO, isPast } from 'date-fns';
import { es } from 'date-fns/locale';
import { Clock, User, Dog, MapPin, Phone, CreditCard, CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import { Badge } from '../ui/badge';
import { useEffect, useState, useTransition } from 'react';
import { getWalkerBookings, getOwnerById, finishBooking, updateBookingStatus } from '@/lib/data';
import { Skeleton } from '../ui/skeleton';
import { supabase } from '@/lib/supabase';
import { Button } from '../ui/button';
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
import { cn } from '@/lib/utils';


interface AgendaOwner extends Owner {
    pets: Pet[]
}

const getStatusInfo = (status: Booking['estado']) => {
    switch (status) {
        case 'Pendiente':
            return { text: 'Pendiente', icon: <HelpCircle className="w-4 h-4 text-amber-500" />, variant: 'outline' as const, className: 'bg-amber-500/10 text-amber-600 border-amber-500/20' };
        case 'Programado':
            return { text: 'Programado', icon: <Clock className="w-4 h-4 text-primary" />, variant: 'default' as const, className: 'bg-primary/10 text-primary border-primary/20' };
        case 'Finalizado':
            return { text: 'Finalizado', icon: <CheckCircle className="w-4 h-4 text-green-500" />, variant: 'secondary' as const, className: 'text-green-600 border-green-500/20 bg-green-500/10' };
        case 'Cancelado':
            return { text: status, icon: <XCircle className="w-4 h-4 text-red-500" />, variant: 'destructive' as const, className: 'text-red-600 border-red-500/20 bg-red-500/10' };
        default:
            return { text: 'Desconocido', icon: <Clock className="w-4 h-4" />, variant: 'outline' as const, className: '' };
    }
}


const AgendaCard = ({ booking, owner, onBookingUpdate }: { booking: Booking, owner: AgendaOwner | undefined, onBookingUpdate: () => void }) => {
    const { toast } = useToast();
    const [isFinishing, startFinishTransition] = useTransition();
    const [isUpdating, startUpdateTransition] = useTransition();

    if (!owner) return (
        <Card className="shadow-md bg-card">
             <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
             <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
             </CardContent>
        </Card>
    );
    
    const handleUpdateStatus = (newStatus: 'Programado' | 'Cancelado') => {
        startUpdateTransition(async () => {
            try {
                await updateBookingStatus(booking.idpaseo, newStatus);
                 toast({
                    title: `¡Solicitud ${newStatus === 'Programado' ? 'Confirmada' : 'Rechazada'}!`,
                    description: `El paseo de ${booking.petName} ha sido actualizado. Se han enviado las notificaciones por correo.`,
                });
                onBookingUpdate();
            } catch (error: any) {
                toast({
                    variant: 'destructive',
                    title: 'Error al actualizar',
                    description: `No se pudo actualizar la solicitud. ${error.message}`,
                });
            }
        });
    }

    const handleFinishWalk = () => {
        startFinishTransition(async () => {
            try {
                await finishBooking(booking.idpaseo);
                toast({
                    title: '¡Paseo Finalizado!',
                    description: `El paseo de ${booking.petName} ha sido marcado como completado.`,
                });
                onBookingUpdate();
            } catch (error: any) {
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'No se pudo finalizar el paseo. Inténtalo de nuevo.',
                });
            }
        });
    };

    const pet = owner?.pets?.find(p => p.idmascota === booking.idmascota);
    const ownerFullName = owner ? `${owner.nombre} ${owner.apellido || ''}`.trim() : '';
    const statusInfo = getStatusInfo(booking.estado);
    const cardTitle = `Paseo para ${booking.petName || 'Mascota'}`;
    const bookingDate = parseISO(booking.fechahorainicio);
    

    return (
        <Card className={cn("shadow-md hover:shadow-lg transition-shadow flex flex-col", {
            "bg-card": true,
            "border-amber-500/50": booking.estado === 'Pendiente'
        })}>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="font-headline text-xl">{cardTitle}</CardTitle>
                        <CardDescription>{format(bookingDate, "EEEE, d 'de' LLLL, yyyy", { locale: es })}</CardDescription>
                    </div>
                    <Badge variant="outline" className={cn("flex items-center gap-1.5 capitalize", statusInfo.className)}>
                        {statusInfo.icon}
                        {statusInfo.text}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm flex-1">
                <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>{format(bookingDate, "HH:mm", { locale: es })} (60 min)</span>
                </div>
                <>
                    <div className="font-semibold pt-2 border-t">Información del Cliente</div>
                    <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span>Dueño: {ownerFullName}</span>
                    </div>
                    {owner?.telefono && (
                        <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <span>Contacto: {owner.telefono}</span>
                        </div>
                    )}
                    {owner?.direccion && (
                        <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <span>Dirección: {owner.direccion}</span>
                        </div>
                    )}
                    {pet && (
                        <div className="flex items-center gap-2">
                            <Dog className="w-4 h-4 text-muted-foreground" />
                            <span>Mascota: {pet.raza} ({pet.tamano})</span>
                        </div>
                    )}
                </>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
                 <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <>
                     <CreditCard className="w-4 h-4" />
                     <span>Pago: {booking.metodopago}</span>
                    </>
                </div>
                 {booking.estado === 'Programado' && !isPast(bookingDate) && (
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button size="sm" variant="accent" disabled={isFinishing}>
                                {isFinishing ? 'Finalizando...' : 'Finalizar Paseo'}
                           </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>¿Confirmas que has finalizado este paseo?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción marcará el paseo como completado. No se puede deshacer.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Volver</AlertDialogCancel>
                            <AlertDialogAction onClick={handleFinishWalk}>
                                Sí, Finalizar
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
                 {booking.estado === 'Pendiente' && (
                    <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700" onClick={() => handleUpdateStatus('Cancelado')} disabled={isUpdating}>
                            {isUpdating ? '...' : 'Rechazar'}
                        </Button>
                        <Button size="sm" variant="default" onClick={() => handleUpdateStatus('Programado')} disabled={isUpdating}>
                            {isUpdating ? '...' : 'Confirmar'}
                        </Button>
                    </div>
                 )}
            </CardFooter>
        </Card>
    )
}


export function WalkerAgenda() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [owners, setOwners] = useState<Map<string, AgendaOwner>>(new Map());
    const [loading, setLoading] = useState(true);

    const sortBookings = (bookingsToSort: Booking[]) => {
        return bookingsToSort.sort((a,b) => {
            const dateA = a.fechahorainicio ? parseISO(a.fechahorainicio).getTime() : 0;
            const dateB = b.fechahorainicio ? parseISO(b.fechahorainicio).getTime() : 0;
            return dateA - dateB;
        });
    }

    const fetchAgenda = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
            const myBookings = await getWalkerBookings(session.user.id);
            setBookings(myBookings);

            const ownerIds = [...new Set(myBookings.filter(b => b.iddueno).map(b => b.iddueno))];
            const newOwnerIds = ownerIds.filter(id => !owners.has(id));

            if (newOwnerIds.length > 0) {
                const ownersMap = new Map<string, AgendaOwner>();
                for (const id of newOwnerIds) {
                    const owner = await getOwnerById(id);
                    if (owner) {
                        ownersMap.set(id, owner as AgendaOwner);
                    }
                }
                setOwners(prev => new Map([...prev, ...ownersMap]));
            }
        }
        setLoading(false);
    }

    useEffect(() => {
        setLoading(true);
        fetchAgenda();

        const channel = supabase.channel('realtime-paseos')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'paseo' }, (payload) => {
                fetchAgenda();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        }
    }, []);
    
    if (loading) {
         return (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Skeleton className="h-72 w-full" />
                <Skeleton className="h-72 w-full" />
                <Skeleton className="h-72 w-full" />
            </div>
         )
    }

    const pendingBookings = sortBookings(bookings.filter(b => b.estado === 'Pendiente'));
    const upcomingBookings = sortBookings(bookings.filter(b => b.estado === 'Programado' && !isPast(parseISO(b.fechahorainicio))));
    const pastBookings = bookings.filter(b => b.estado === 'Finalizado' || b.estado === 'Cancelado' || (b.estado === 'Programado' && isPast(parseISO(b.fechahorainicio))))
        .sort((a, b) => parseISO(b.fechahorainicio).getTime() - parseISO(a.fechahorainicio).getTime());

    return (
        <div className="space-y-8">
            {pendingBookings.length > 0 && (
                 <div>
                    <h2 className="text-2xl font-semibold font-headline mb-4">Solicitudes Pendientes</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {pendingBookings.map(booking => (
                            <AgendaCard key={booking.idpaseo} booking={booking} owner={owners.get(booking.iddueno)} onBookingUpdate={fetchAgenda} />
                        ))}
                    </div>
                </div>
            )}
            <div>
                 <h2 className="text-2xl font-semibold font-headline mb-4">Próximos Paseos</h2>
                 {upcomingBookings.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {upcomingBookings.map(booking => (
                            <AgendaCard key={booking.idpaseo} booking={booking} owner={owners.get(booking.iddueno)} onBookingUpdate={fetchAgenda} />
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-center py-8">
                        No tienes paseos programados.
                    </p>
                )}
            </div>

            {pastBookings.length > 0 && (
                <div>
                    <h2 className="text-2xl font-semibold font-headline mb-4">Historial de Paseos</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {pastBookings.map(booking => (
                            <AgendaCard key={booking.idpaseo} booking={booking} owner={owners.get(booking.iddueno)} onBookingUpdate={fetchAgenda}/>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
