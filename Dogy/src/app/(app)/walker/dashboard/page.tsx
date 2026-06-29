
import { WalkerAgenda } from '@/components/walker/WalkerAgenda';
import { WalkerScheduleManager } from '@/components/walker/WalkerScheduleManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function WalkerDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Panel del Paseador</h1>
        <p className="text-muted-foreground">
          Gestiona tus paseos y tu disponibilidad.
        </p>
      </div>
      
      <Tabs defaultValue="agenda" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="agenda">Mis Paseos</TabsTrigger>
          <TabsTrigger value="manage-schedule">Gestionar Mi Agenda</TabsTrigger>
        </TabsList>
        <TabsContent value="agenda">
             <p className="text-sm text-muted-foreground pt-2 pb-4">Aquí están tus próximos paseos programados y tu historial.</p>
            <WalkerAgenda />
        </TabsContent>
        <TabsContent value="manage-schedule">
            <p className="text-sm text-muted-foreground pt-2 pb-4">Bloquea los horarios en los que no estás disponible para recibir reservas.</p>
            <WalkerScheduleManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}
