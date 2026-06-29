import { redirect } from 'next/navigation';

// This is the base authenticated route.
// We redirect to the owner's starting page by default.
// In a real app, you'd check the user's role and redirect accordingly.
export default function AppPage() {
  redirect('/owner/profile');
}
