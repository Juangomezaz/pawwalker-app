
'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from '@/components/ui/input';
import { Filter, Search } from "lucide-react";

interface WalkerFiltersProps {
  onSortChange: (value: string) => void;
  onSearchChange: (value: string) => void;
}

export function WalkerFilters({ onSortChange, onSearchChange }: WalkerFiltersProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4">
       <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Buscar por nombre o zona..."
          className="pl-10"
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <label className="text-sm font-medium text-muted-foreground whitespace-nowrap">Ordenar por:</label>
           <Select defaultValue="rating_desc" onValueChange={onSortChange}>
            <SelectTrigger className="w-full md:w-[240px]">
              <SelectValue placeholder="Ordenar paseadores" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating_desc">Mejor Calificación</SelectItem>
              <SelectItem value="price_asc">Precio: más bajo a más alto</SelectItem>
              <SelectItem value="price_desc">Precio: más alto a más bajo</SelectItem>
            </SelectContent>
          </Select>
       </div>
    </div>
  );
}
