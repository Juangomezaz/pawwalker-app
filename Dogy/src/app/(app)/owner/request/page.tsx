
'use client';

import { WalkersList } from '@/components/owner/WalkersList';
import { WalkerFilters } from '@/components/owner/WalkerFilters';
import { useState } from 'react';

export default function OwnerRequestPage() {
  const [sortOption, setSortOption] = useState('rating_desc');
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Elige tu Paseador</h1>
        <p className="text-muted-foreground">
          Explora nuestros paseadores de confianza y encuentra el ideal para tu mascota.
        </p>
      </div>

      <WalkerFilters 
        onSortChange={setSortOption} 
        onSearchChange={setSearchTerm}
      />
      
      <WalkersList sortOption={sortOption} searchTerm={searchTerm} />
    </div>
  );
}
