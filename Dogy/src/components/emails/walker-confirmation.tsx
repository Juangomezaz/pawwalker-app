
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

interface WalkerConfirmationEmailProps {
  walkerName: string;
  ownerName: string;
  petName: string;
  walkDate: string;
  appUrl: string;
}

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';

export const WalkerConfirmationEmail = ({
  walkerName,
  ownerName,
  petName,
  walkDate,
  appUrl
}: WalkerConfirmationEmailProps) => (
  <Html>
    <Head />
    <Preview>¡Tienes un nuevo paseo agendado!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={logoContainer}>
            <Img src={`${baseUrl}/static/logo.png`} width="120" height="30" alt="DoGy" />
        </Section>
        <Heading style={h1}>¡Nuevo Paseo Agendado!</Heading>
        <Text style={text}>
          Hola {walkerName},
        </Text>
        <Text style={text}>
          ¡Excelente noticia! Tienes una nueva reserva para pasear a <strong>{petName}</strong>, la mascota de <strong>{ownerName}</strong>.
        </Text>
        <Section style={detailsSection}>
          <Row>
            <Column>
              <Text style={detailTitle}>Dueño</Text>
              <Text style={detailText}>{ownerName}</Text>
            </Column>
          </Row>
           <Row>
            <Column>
              <Text style={detailTitle}>Mascota</Text>
              <Text style={detailText}>{petName}</Text>
            </Column>
          </Row>
          <Row>
            <Column>
              <Text style={detailTitle}>Fecha y Hora</Text>
              <Text style={detailText}>{walkDate}</Text>
            </Column>
          </Row>
        </Section>
        <Text style={text}>
          Revisa tu agenda para ver todos los detalles de este y otros paseos programados.
        </Text>
        <Section style={{ textAlign: 'center', marginTop: '32px', marginBottom: '32px' }}>
          <Button
            style={button}
            href={`${appUrl}/walker/dashboard`}
          >
            Ir a Mi Agenda
          </Button>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>
          DoGy - Conectando paseadores y mascotas felices.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default WalkerConfirmationEmail;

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
    margin: '20px',
    backgroundColor: '#f1faee',
    border: '1px solid #a8dadc',
    borderRadius: '8px',
};

const detailTitle = {
    color: '#1d3557',
    fontSize: '14px',
    fontWeight: 'bold',
    margin: '0 0 5px 0',
};

const detailText = {
    color: '#457b9d',
    fontSize: '16px',
    margin: '0',
};


const button = {
  backgroundColor: '#1d3557',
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
