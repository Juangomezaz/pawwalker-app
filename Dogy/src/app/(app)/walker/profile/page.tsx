import { WalkerProfileForm } from '@/components/walker/WalkerProfileForm';

export default function WalkerProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Perfil de Paseador</h1>
        <p className="text-muted-foreground">Configura tu perfil público, disponibilidad y tarifas.</p>
      </div>
      <WalkerProfileForm />
    </div>
  );
}
