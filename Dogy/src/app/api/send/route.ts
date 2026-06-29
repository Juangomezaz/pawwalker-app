
import { OwnerConfirmationEmail } from '@/components/emails/owner-confirmation';
import { WalkerConfirmationEmail } from '@/components/emails/walker-confirmation';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import 'dotenv/config';

// Make sure you have RESEND_API_KEY in your .env file
const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev';
const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

export async function POST(request: Request) {
  if (!process.env.RESEND_API_KEY) {
    console.error("Error: La variable de entorno RESEND_API_KEY es obligatoria.");
    return NextResponse.json({ error: 'La configuración del servidor de correo está incompleta. Revisa las variables de entorno.' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { ownerName, ownerEmail, walkerName, walkerEmail, petName, walkDate } = body;

    if (!ownerName || !ownerEmail || !walkerName || !walkerEmail || !petName || !walkDate) {
        return NextResponse.json({ error: 'Faltan campos obligatorios para el correo.' }, { status: 400 });
    }

    // Use Resend's verified domain for sending emails during development/testing
    const fromAddress = `DoGy <onboarding@resend.dev>`;

    const sendOwnerEmail = resend.emails.send({
      from: fromAddress,
      to: [ownerEmail],
      subject: 'Tu reserva ha sido confirmada',
      react: OwnerConfirmationEmail({ ownerName, walkerName, petName, walkDate, appUrl })
    });

    const sendWalkerEmail = resend.emails.send({
      from: fromAddress,
      to: [walkerEmail],
      subject: `¡Nuevo paseo confirmado con ${ownerName}!`,
      react: WalkerConfirmationEmail({ walkerName, ownerName, petName, walkDate, appUrl })
    });
    
    const [ownerEmailResponse, walkerEmailResponse] = await Promise.all([sendOwnerEmail, sendWalkerEmail]);

    if (ownerEmailResponse.error) {
        console.error("Error sending owner email:", ownerEmailResponse.error);
        return NextResponse.json({ error: `Fallo al enviar el correo al dueño: ${ownerEmailResponse.error.message}` }, { status: 500 });
    }
     if (walkerEmailResponse.error) {
        console.warn("Warning sending walker email:", walkerEmailResponse.error.message);
        // Don't treat this as a critical error. The booking is confirmed.
        // Log it, but return success.
        return NextResponse.json({ message: '¡Correos enviados con advertencia! (El correo al paseador puede haber fallado en modo de prueba).' });
    }

    return NextResponse.json({ message: '¡Correos enviados exitosamente!' });

  } catch (error: any) {
    console.error("Error in /api/send:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
