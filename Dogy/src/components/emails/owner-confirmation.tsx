
import * as React from 'react';
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Section,
  Text,
  Column,
  Row,
  Hr,
  Preview,
} from '@react-email/components';

interface OwnerConfirmationEmailProps {
  ownerName: string;
  walkerName: string;
  petName: string;
  walkDate: string;
  appUrl: string;
}

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

export const OwnerConfirmationEmail = ({
  ownerName,
  walkerName,
  petName,
  walkDate,
  appUrl
}: OwnerConfirmationEmailProps) => (
  <Html>
    <Head />
    <Preview>¡Tu reserva en DoGy ha sido confirmada!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={logoContainer}>
            <Img src={`${baseUrl}/static/logo.png`} width="120" height="30" alt="DoGy" />
        </Section>
        <Heading style={h1}>¡Reserva Confirmada!</Heading>
        <Text style={text}>
          Hola {ownerName},
        </Text>
        <Text style={text}>
          ¡Buenas noticias! Tu reserva para un paseo ha sido confirmada por <strong>{walkerName}</strong>. ¡{petName} está un paso más cerca de una gran aventura!
        </Text>
        <Section style={detailsSection}>
           <Heading as="h2" style={detailsHeading}>Detalles del Servicio</Heading>
          <Row style={detailRow}>
            <Column style={detailTitle}>Paseador</Column>
            <Column style={detailText}>{walkerName}</Column>
          </Row>
           <Row style={detailRow}>
            <Column style={detailTitle}>Mascota</Column>
            <Column style={detailText}>{petName}</Column>
          </Row>
          <Row style={detailRow}>
            <Column style={detailTitle}>Fecha y Hora</Column>
            <Column style={detailText}>{walkDate}</Column>
          </Row>
           <Row style={detailRow}>
            <Column style={detailTitle}>Duración</Column>
            <Column style={detailText}>60 minutos</Column>
          </Row>
        </Section>
        <Text style={text}>
          Puedes ver y gestionar todas tus reservas en cualquier momento desde tu panel de control.
        </Text>
        <Section style={{ textAlign: 'center', marginTop: '32px', marginBottom: '32px' }}>
          <Button
            style={button}
            href={`${appUrl}/owner/requests`}
          >
            Ver Mis Reservas
          </Button>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>
          DoGy - El paseo perfecto para tu mejor amigo.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default OwnerConfirmationEmail;

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
  borderRadius: '8px',
  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
};

const logoContainer = {
    padding: '20px',
    textAlign: 'center' as const,
};

const h1 = {
  color: '#1d3557',
  fontSize: '28px',
  fontWeight: 'bold',
  textAlign: 'center' as const,
  margin: '30px 0',
};

const text = {
  color: '#457b9d',
  fontSize: '16px',
  lineHeight: '26px',
  padding: '0 20px',
};

const detailsSection = {
    padding: '20px',
    margin: '20px 20px 0 20px',
    backgroundColor: '#f1faee',
    border: '1px solid #a8dadc',
    borderRadius: '8px',
};

const detailsHeading = {
    color: '#1d3557',
    fontSize: '18px',
    fontWeight: 'bold',
    margin: '0 0 15px 0',
};


const detailRow = {
    marginBottom: '10px',
};

const detailTitle = {
    color: '#1d3557',
    fontSize: '14px',
    fontWeight: 'bold',
    width: '120px',
};

const detailText = {
    color: '#457b9d',
    fontSize: '14px',
};


const button = {
  backgroundColor: '#e63946',
  borderRadius: '6px',
  color: '#fff',
  fontSize: '16px',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 20px',
};

const hr = {
  borderColor: '#e6ebf1',
  margin: '20px 0',
};

const footer = {
  color: '#8898aa',
  fontSize: '12px',
  lineHeight: '16px',
  textAlign: 'center' as const,
};
