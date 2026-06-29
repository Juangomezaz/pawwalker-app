

'use client';

import Link from 'next/link';
import { Star, MapPin, DollarSign, ArrowRight, MessageSquare, User, Dog } from 'lucide-react';
import type { Walker, Booking, Owner, Pet } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useState } from 'react';
import { getWalkerReviews } from '@/lib/data';
import { Skeleton } from '../ui/skeleton';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface Review extends Booking {
    dueno_nombre: string;
    mascota_nombre: string;
}

const ReviewItem = ({ review }: { review: Review }) => (
    <div className="py-4 border-b last:border-b-0">
        <div className="flex items-start gap-4">
            <Avatar className="w-10 h-10 border">
                <AvatarFallback>{review.dueno_nombre ? review.dueno_nombre.charAt(0) : 'D'}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
                 <div className="flex justify-between items-center">
                    <div>
                        <p className="font-semibold text-sm">{review.dueno_nombre}</p>
                         <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <Dog className="w-3 h-3" /> Paseo para {review.mascota_nombre}
                        </p>
                    </div>
                     <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className={cn("h-4 w-4", i < review.calificacion! ? 'text-amber-400 fill-amber-400' : 'text-gray-300')} />
                        ))}
                    </div>
                </div>

                {review.comentario_dueno && (
                     <p className="text-sm text-foreground/80 mt-2 italic">"{review.comentario_dueno}"</p>
                )}
                 {review.fecha_calificacion && (
                    <p className="text-xs text-muted-foreground mt-2">{format(parseISO(review.fecha_calificacion), "d 'de' LLL, yyyy", { locale: es })}</p>
                )}
            </div>
        </div>
    </div>
)

const WalkerReviewsDialog = ({ walkerId, walkerName }: { walkerId: string; walkerName: string }) => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasFetched, setHasFetched] = useState(false);

    const handleOpen = async (open: boolean) => {
        if (open && !hasFetched) {
            setLoading(true);
            const fetchedReviews = await getWalkerReviews(walkerId);
            setReviews(fetchedReviews);
            setLoading(false);
            setHasFetched(true);
        }
    };

    return (
        <Dialog onOpenChange={handleOpen}>
            <DialogTrigger asChild>
                <button className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <MessageSquare className="w-4 h-4" />
                    <span className="text-xs">Ver reseñas</span>
                </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] md:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Reseñas para {walkerName}</DialogTitle>
                </DialogHeader>
                <div className="max-h-[60vh] overflow-y-auto pr-4 -mr-4">
                    {loading && (
                        <div className="space-y-4">
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-20 w-full" />
                        </div>
                    )}
                    {!loading && reviews.length > 0 && (
                        <div>
                            {reviews.map(review => <ReviewItem key={review.idpaseo} review={review} />)}
                        </div>
                    )}
                     {!loading && reviews.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground">
                            <p>Este paseador aún no tiene reseñas.</p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};


const DayAvailability = ({ day, percentage }: { day: string; percentage: number }) => (
  <div className="flex items-center gap-2">
    <span className="w-8 text-xs font-medium">{day}</span>
    <Progress value={percentage} className="w-full h-2" />
    <span className="w-10 text-xs text-right text-muted-foreground">{percentage}%</span>
  </div>
);


export function WalkerCard({ walker }: { walker: Walker }) {
  const fullName = `${walker.nombre || ''} ${walker.apellido || ''}`.trim();
  const displayRating = walker.rating ? walker.rating.toFixed(1) : 'N/A';

  return (
    <Card className="flex flex-col h-full transition-shadow duration-300 hover:shadow-xl">
      <CardHeader className="flex flex-row items-start gap-4">
        <Avatar className="w-16 h-16 border-2 border-primary/50">
          <AvatarImage src={walker.imageUrl} alt={fullName} />
          <AvatarFallback>{walker.nombre ? walker.nombre.charAt(0) : 'P'}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <CardTitle className="font-headline">{fullName}</CardTitle>
          <div className="flex items-center gap-4 mt-1">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{displayRating}</span>
            </div>
            <WalkerReviewsDialog walkerId={walker.idpaseador} walkerName={fullName} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">{walker.bio || 'Un paseador apasionado listo para cuidar a tu mascota.'}</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {walker.zona}
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <DollarSign className="w-3 h-3" />
            {(walker.tarifa || 0).toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 })} / paseo
          </Badge>
        </div>
         <div className="space-y-2 pt-2">
          <h4 className="text-sm font-semibold text-foreground">Ocupación Semanal</h4>
           <div className="space-y-1">
            <DayAvailability day="Lun" percentage={walker.availability?.monday || 0} />
            <DayAvailability day="Mar" percentage={walker.availability?.tuesday || 0} />
            <DayAvailability day="Mié" percentage={walker.availability?.wednesday || 0} />
            <DayAvailability day="Jue" percentage={walker.availability?.thursday || 0} />
            <DayAvailability day="Vie" percentage={walker.availability?.friday || 0} />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full" variant="accent">
            <Link href={`/owner/book/${walker.idpaseador}`}>Reservar Ahora <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
