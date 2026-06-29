import { OwnerProfileForm } from '@/components/owner/OwnerProfileForm';

export default function OwnerProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">Perfil de Dueño y Mascota</h1>
        <p className="text-muted-foreground">Mantén tu información y la de tu mascota actualizada.</p>
      </div>
      <OwnerProfileForm />
    </div>
  );
}
