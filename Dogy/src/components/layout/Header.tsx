
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, List, LayoutDashboard, Footprints } from 'lucide-react';

import { Logo } from '@/components/icons/Logo';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

const ownerNavItems = [
  { href: '/owner/profile', label: 'Mi Perfil', icon: <Footprints className="h-5 w-5" /> },
  { href: '/owner/request', label: 'Elegir Paseador', icon: <Search className="h-5 w-5" /> },
  { href: '/owner/requests', label: 'Mis Reservas', icon: <List className="h-5 w-5" /> },
];

const walkerNavItems = [
  { href: '/walker/dashboard', label: 'Mi Agenda', icon: <LayoutDashboard className="h-5 w-5" /> },
  { href: '/walker/profile', label: 'Mi Perfil', icon: <Footprints className="h-5 w-5" /> },
];

const getNavItems = (role: string) => {
    switch (role) {
        case 'owner':
            return ownerNavItems;
        case 'walker':
            return walkerNavItems;
        default:
            return ownerNavItems;
    }
}


export function Header() {
  const pathname = usePathname();
  // Simulate role based on URL prefix.
  const role = pathname ? pathname.split('/')[1] : 'owner'; 
  const navItems = getNavItems(role);

  const getRoleBasedHome = () => {
    switch (role) {
        case 'owner': return '/owner/profile';
        case 'walker': return '/walker/dashboard';
        default: return '/Home';
    }
  }

  return (
    <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur px-4 md:px-6 z-50">
      <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6 w-full">
        <Link href={getRoleBasedHome()} className="flex items-center gap-2 text-lg font-semibold md:text-base mr-4" prefetch={false}>
          <Logo className="h-8 w-8 text-primary" />
          <span className="font-headline text-xl text-primary">DoGy</span>
        </Link>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "transition-colors hover:text-foreground",
              pathname?.startsWith(item.href) ? "text-foreground font-semibold" : "text-muted-foreground"
            )}
            prefetch={false}
          >
            {item.label}
          </Link>
        ))}
         <div className="ml-auto flex items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm">
                  Cambiar Rol: <span className="capitalize ml-1 font-bold">{role}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Simular Rol de Usuario</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href="/owner/request">Dueño de Mascota</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/walker/dashboard">Paseador de Perros</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="outline" asChild>
                <Link href="/login">Cerrar Sesión</Link>
            </Button>
        </div>
      </nav>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Alternar menú de navegación</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left">
          <nav className="grid gap-6 text-lg font-medium">
            <Link href="/Home" className="flex items-center gap-2 text-lg font-semibold mb-4" prefetch={false}>
              <Logo className="h-8 w-8 text-primary" />
              <span className="font-headline text-xl">DoGy</span>
            </Link>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-4 px-2.5",
                  pathname?.startsWith(item.href) ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
                prefetch={false}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
             <div className="mt-auto">
                <Button variant="outline" className="w-full" asChild>
                     <Link href="/login">Cerrar Sesión</Link>
                </Button>
            </div>
          </nav>
        </SheetContent>
      </Sheet>
       <div className="flex items-center gap-2 md:hidden flex-1">
         <Link href={getRoleBasedHome()} className="flex items-center gap-2 text-lg font-semibold md:text-base" prefetch={false}>
            <Logo className="h-8 w-8 text-primary" />
            <span className="font-headline text-xl text-primary">DoGy</span>
        </Link>
      </div>
    </header>
  );
}
