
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
import { format, isPast, parseISO, differenceInHours } from 'date-fns';
import { es } from 'date-fns/locale';
import { Card } from '../ui/card';
import { Clock, Dog, User, Calendar, CheckCircle, XCircle, Star, Edit, Trash2 } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import type { Booking, Walker } from '@/lib/types';
import { getOwnerBookings, getWalkerById, updateBookingRating, deleteBookingRating } from '@/lib/data';
import { Skeleton } from '../ui/skeleton';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '../ui/dialog';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';

const StarRatingInput = ({ rating, setRating, disabled = false }: { rating: number, setRating: (r: number) => void, disabled?: boolean }) => {
    const [hoverRating, setHoverRating] = useState(0);

    return (
        <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    className={cn(
                        "h-8 w-8 transition-colors",
                        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                        (hoverRating || rating) >= star ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
                    )}
                    onMouseEnter={() => !disabled && setHoverRating(star)}
                    onMouseLeave={() => !disabled && setHoverRating(0)}
                    onClick={() => !disabled && setRating(star)}
                />
            ))}
        </div>
    );
};

const RatingForm = ({ booking, onSave, onCancel }: { booking: Booking, onSave: () => void, onCancel: () => void }) => {
    const { toast } = useToast();
    const [rating, setRating] = useState(booking.calificacion || 0);
    const [comment, setComment] = useState(booking.comentario_dueno || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const charLimit = 500;

    const handleSubmit = async () => {
        if (rating === 0) {
            toast({ variant: 'destructive', title: 'Error', description: 'La calificación con estrellas es obligatoria.' });
            return;
        }

        setIsSubmitting(true);
        try {
            await updateBookingRating(booking.idpaseo, rating, comment);
            toast({ title: "¡Calificación Guardada!", description: "Tu reseña ha sido guardada exitosamente." });
            onSave(); // This will refetch data and close the dialog
        } catch (error: any) {
            toast({ variant: "destructive", title: "Error al Guardar", description: error.message || "No se pudo guardar la calificación." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <div className="grid gap-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="rating">Calificación (obligatorio)</Label>
                    <StarRatingInput rating={rating} setRating={setRating} disabled={isSubmitting} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="comment">Comentario (opcional)</Label>
                    <Textarea
                        id="comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Describe tu experiencia con el paseador..."
                        maxLength={charLimit}
                        className="min-h-[100px]"
                        disabled={isSubmitting}
                    />
                    <p className="text-sm text-muted-foreground text-right">{comment.length} / {charLimit}</p>
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                    {isSubmitting ? 'Guardando...' : 'Guardar Calificación'}
                </Button>
            </DialogFooter>
        </>
    );
};


export function OwnerBookingsHistory() {
    const { toast } = useToast();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [walkers, setWalkers] = useState<Map<string, Walker>>(new Map());
    const [loading, setLoading] = useState(true);
    const [openDialogs, setOpenDialogs] = useState<Record<string, boolean>>({});
     const [isDeleting, startDeleteTransition] = useTransition();

    const fetchBookings = async () => {
        // We don't set loading to true here to avoid flickering during optimistic updates
        const myBookings = await getOwnerBookings();
        const pastBookings = myBookings.filter(b => b.estado === 'Finalizado' || b.estado === 'Cancelado');
        pastBookings.sort((a,b) => parseISO(b.fechahorainicio).getTime() - parseISO(a.fechahorainicio).getTime());
        setBookings(pastBookings);

        const walkerIds = [...new Set(pastBookings.map(b => b.idpaseador))];
        const walkersMap = new Map<string, Walker>();
        for (const id of walkerIds) {
            if (!walkers.has(id)) { // Only fetch new walkers
                const walker = await getWalkerById(id);
                if (walker) {
                    walkersMap.set(id, walker);
                }
            }
        }
        if (walkersMap.size > 0) {
           setWalkers(prev => new Map([...prev, ...walkersMap]));
        }
    };
    
    useEffect(() => {
        setLoading(true);
        fetchBookings().finally(() => setLoading(false));
    }, []);

    const handleDialogChange = (bookingId: string, open: boolean) => {
        setOpenDialogs(prev => ({ ...prev, [bookingId]: open }));
    };
    
    const handleSave = () => {
        fetchBookings();
        setOpenDialogs({}); // Close all dialogs after saving
    };

    const handleDeleteRating = (bookingId: string) => {
        startDeleteTransition(async () => {
            try {
                await deleteBookingRating(bookingId);
                toast({ title: "Calificación Eliminada", description: "Tu reseña ha sido eliminada." });
                fetchBookings();
            } catch(error: any) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudo eliminar la calificación.' });
            }
        });
    }

    const getStatusInfo = (booking: Booking) => {
        if (booking.estado === 'Cancelado') {
            return { text: 'Cancelado', icon: <XCircle className="h-4 w-4 text-red-500" /> };
        }
        return { text: 'Finalizado', icon: <CheckCircle className="h-4 w-4 text-blue-500" /> };
    }
    
    if (loading) {
        return (
            <Card>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Mascota</TableHead>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Paseador</TableHead>
                             <TableHead>Calificación</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(2)].map((_, i) => (
                         <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-36" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-28" /></TableCell>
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
            <TableHead>Fecha</TableHead>
            <TableHead>Paseador</TableHead>
            <TableHead className="w-[300px]">Calificación</TableHead>
             <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.length > 0 ? bookings.map((booking) => {
            const walker = walkers.get(booking.idpaseador);
            const statusInfo = getStatusInfo(booking);
            const fullName = walker ? `${walker.nombre} ${walker.apellido || ''}`.trim() : 'Cargando...';
            const canEditOrDelete = booking.calificacion && booking.fecha_calificacion && differenceInHours(new Date(), parseISO(booking.fecha_calificacion)) < 24;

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
                           {format(parseISO(booking.fechahorainicio), "d 'de' LLL, yyyy", { locale: es })}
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
                        {booking.estado !== 'Cancelado' ? (
                            <Dialog open={openDialogs[booking.idpaseo] || false} onOpenChange={(open) => handleDialogChange(booking.idpaseo, open)}>
                                {booking.calificacion ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={cn("h-5 w-5", i < booking.calificacion! ? 'text-amber-400 fill-amber-400' : 'text-gray-300')} />
                                            ))}
                                        </div>
                                        {booking.comentario_dueno && <p className="text-xs text-muted-foreground italic">"{booking.comentario_dueno}"</p>}
                                        {canEditOrDelete && (
                                            <div className="flex items-center gap-2 pt-1">
                                                <DialogTrigger asChild>
                                                    <Button variant="outline" size="sm" className="h-7 px-2">
                                                        <Edit className="h-3 w-3 mr-1" /> Editar
                                                    </Button>
                                                </DialogTrigger>
                                                <Button variant="outline" size="sm" className="h-7 px-2 text-red-600" onClick={() => handleDeleteRating(booking.idpaseo)} disabled={isDeleting}>
                                                    <Trash2 className="h-3 w-3 mr-1" /> {isDeleting ? 'Borrando...' : 'Eliminar'}
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <DialogTrigger asChild>
                                        <Button variant="accent">Calificar Paseo</Button>
                                    </DialogTrigger>
                                )}
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Califica tu experiencia</DialogTitle>
                                        <DialogDescription>Tu opinión ayuda a otros dueños de mascotas.</DialogDescription>
                                    </DialogHeader>
                                    <RatingForm booking={booking} onSave={handleSave} onCancel={() => handleDialogChange(booking.idpaseo, false)} />
                                </DialogContent>
                            </Dialog>
                        ) : (
                            <span className="text-sm text-muted-foreground">-</span>
                        )}
                    </TableCell>
                    <TableCell>
                         <Badge variant="outline" className="flex items-center gap-1.5 capitalize">
                            {statusInfo.icon}
                            {statusInfo.text}
                        </Badge>
                    </TableCell>
                </TableRow>
            )
          }) : (
             <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    {"No tienes paseos en tu historial."}
                </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}

