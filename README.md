# 🐾 PawWalker — App de paseo de mascotas

Aplicación web fullstack para conectar dueños de mascotas con paseadores · Next.js · Supabase · Tailwind

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)

---

## Descripción

Plataforma web que conecta dueños de mascotas con paseadores profesionales. Desarrollada en equipo como proyecto académico, implementa autenticación completa, sistema de reservas, gestión de perfiles y notificaciones por email.

---

## Funcionalidades

- 🔐 **Autenticación completa** — Registro, login y recuperación de contraseña con Supabase Auth
- 📅 **Sistema de reservas** — Agenda, estados de paseo (Pendiente, En curso, Finalizado, Cancelado) e historial
- 👤 **Dos roles de usuario** — Flujos independientes para dueños y paseadores
- 📧 **Notificaciones por email** — Confirmaciones automáticas para dueño y paseador al reservar
- ⭐ **Calificaciones** — Rating y comentarios al finalizar el paseo
- 🔍 **Búsqueda y filtros** — Filtrado de paseadores por zona, tarifa y disponibilidad

---

## Stack técnico

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| Backend / DB | Supabase (PostgreSQL + Auth) |
| Emails | Resend |
| Formularios | React Hook Form |

---

## Variables de entorno

Crea un archivo `.env.local` con tus claves:

```env
NEXT_PUBLIC_SUPABASE_URL=tu_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key
RESEND_API_KEY=tu_key
```

---

## Instalación

```bash
npm install
npm run dev
```

---

*Proyecto académico en equipo · Ingeniería de Sistemas · Universidad Católica Luis Amigó · 2025*
