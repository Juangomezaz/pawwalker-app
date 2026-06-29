
import { OwnerConfirmationEmail } from '@/components/emails/owner-confirmation';
import { WalkerConfirmationEmail } from '@/components/emails/walker-confirmation';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Las variables de entorno se obtienen del archivo .env
const resendApiKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.FROM_EMAIL;
const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

if (!resendApiKey || !fromEmail) {
  console.error("Error: Las variables de entorno RESEND_API_KEY y FROM_EMAIL son obligatorias.");
}

const resend = new Resend(resendApiKey);

export async function POST(request: Request) {
  if (!resendApiKey || !fromEmail) {
    return NextResponse.json({ error: 'La configuración del servidor de correo está incompleta. Revisa las variables de entorno.' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { ownerName, ownerEmail, walkerName, walkerEmail, petName, walkDate } = body;

    if (!ownerName || !ownerEmail || !walkerName || !walkerEmail || !petName || !walkDate) {
        return NextResponse.json({ error: 'Faltan campos obligatorios para el correo.' }, { status: 400 });
    }

    const sendOwnerEmail = resend.emails.send({
      from: `DoGy <${fromEmail}>`,
      to: [ownerEmail],
      subject: 'Tu reserva ha sido confirmada',
      react: OwnerConfirmationEmail({ ownerName, walkerName, petName, walkDate, appUrl })
    });

    const sendWalkerEmail = resend.emails.send({
      from: `DoGy <${fromEmail}>`,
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
        console.error("Error sending walker email:", walkerEmailResponse.error);
        // We can still consider it a success if the owner email was sent, but we log the error.
        return NextResponse.json({ error: `Fallo al enviar el correo al paseador: ${walkerEmailResponse.error.message}` }, { status: 500 });
    }

    return NextResponse.json({ message: '¡Correos enviados exitosamente!' });

  } catch (error: any) {
    console.error("Error in /api/send:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
