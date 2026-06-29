
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OwnerBookingsList } from '@/components/owner/OwnerBookingsList';
import { OwnerBookingsHistory } from "@/components/owner/OwnerBookingsHistory";

export default function OwnerBookingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Mis Paseos</h1>
        <p className="text-muted-foreground">
          Revisa los paseos que has agendado y tu historial.
        </p>
      </div>

       <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upcoming">Próximas Reservas</TabsTrigger>
          <TabsTrigger value="history">Historial de Paseos</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming">
            <p className="text-sm text-muted-foreground pt-2 pb-4">Aquí puedes ver y gestionar tus próximos paseos.</p>
            <OwnerBookingsList />
        </TabsContent>
        <TabsContent value="history">
            <p className="text-sm text-muted-foreground pt-2 pb-4">Aquí puedes ver tus paseos pasados y calificar a tus paseadores.</p>
            <OwnerBookingsHistory />
        </TabsContent>
      </Tabs>
    </div>
  );
}
