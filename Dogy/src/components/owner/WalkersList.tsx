
'use client';

import { useEffect, useState, useMemo } from 'react';
import { WalkerCard } from '../walker/WalkerCard';
import { getWalkers } from '@/lib/data';
import type { Walker } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

const WalkerCardSkeleton = () => (
    <div className="flex flex-col space-y-3">
        <Skeleton className="h-[125px] w-full rounded-xl" />
        <div className="space-y-2">
            <Skeleton className="h-4 w-[200px]" />
            <Skeleton className="h-4 w-[150px]" />
        </div>
    </div>
)

interface WalkersListProps {
  sortOption: string;
  searchTerm: string;
}

export function WalkersList({ sortOption, searchTerm }: WalkersListProps) {
    const [walkers, setWalkers] = useState<Walker[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWalkers = async () => {
            setLoading(true);
            const fetchedWalkers = await getWalkers();
            setWalkers(fetchedWalkers);
            setLoading(false);
        };

        fetchWalkers();
    }, []);

    const filteredAndSortedWalkers = useMemo(() => {
        const filtered = walkers.filter(walker => {
            const searchTermLower = searchTerm.toLowerCase();
            const fullName = `${walker.nombre} ${walker.apellido || ''}`.toLowerCase();
            const zone = walker.zona?.toLowerCase() || '';

            return fullName.includes(searchTermLower) || zone.includes(searchTermLower);
        });

        const sorted = [...filtered];
        switch (sortOption) {
            case 'rating_desc':
                sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
            case 'price_asc':
                sorted.sort((a, b) => (a.tarifa || 0) - (b.tarifa || 0));
                break;
            case 'price_desc':
                sorted.sort((a, b) => (b.tarifa || 0) - (a.tarifa || 0));
                break;
            default:
                break;
        }
        return sorted;
    }, [walkers, sortOption, searchTerm]);

    if (loading) {
        return (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <WalkerCardSkeleton />
                <WalkerCardSkeleton />
                <WalkerCardSkeleton />
            </div>
        )
    }

    if (filteredAndSortedWalkers.length === 0) {
        return (
            <div className="text-center py-16 text-muted-foreground">
                <p className="text-lg">No se encontraron paseadores.</p>
                <p>Intenta ajustar tu búsqueda o filtros.</p>
            </div>
        )
    }

    return (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAndSortedWalkers.map(walker => (
            <WalkerCard key={walker.idpaseador} walker={walker} />
        ))}
        </div>
    );
}
