

'use client';

import { WalkerBookingCalendar } from '@/components/owner/WalkerBookingCalendar';
import { getWalkerById } from '@/lib/data';
import type { Walker } from '@/lib/types';
import { notFound, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function BookWalkerPage() {
  const params = useParams();
  const walkerId = params.walkerId as string;
  const [walker, setWalker] = useState<Walker | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!walkerId) return;

    const fetchWalker = async () => {
      const fetchedWalker = await getWalkerById(walkerId);
      if (!fetchedWalker) {
        notFound();
      } else {
        setWalker(fetchedWalker);
      }
      setLoading(false);
    };
    fetchWalker();
  }, [walkerId]);

  if (loading) {
    return (
        <div className="space-y-6">
            <Skeleton className="h-12 w-1/2" />
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-96 w-full" />
        </div>
    )
  }
  
  if (!walker) {
    // This case is mostly for type-safety, as notFound() would have been called.
    return null;
  }

  const fullName = `${walker.nombre} ${walker.apellido || ''}`.trim();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Reserva a {fullName}</h1>
        <p className="text-muted-foreground">
          Selecciona un día y una hora para el paseo de tu mascota.
        </p>
      </div>
      <WalkerBookingCalendar walker={walker} />
    </div>
  );
}
