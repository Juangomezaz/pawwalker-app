

export type UserRole = 'owner' | 'walker';

export type Pet = {
  idmascota: string; // uuid, primary key
  iddueno: string; // uuid, foreign key to dueno
  nombremascota: string;
  raza?: string;
  edad?: number;
  tamano: 'Pequeño' | 'Mediano' | 'Grande';
  activo?: boolean;
  comportamiento: 'Amistoso' | 'Ansioso' | 'Energético' | 'Tranquilo';
  cuidados_especiales?: string;
};

export type Owner = {
  iddueno: string; // uuid, primary key
  nombre?: string;
  apellido?: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  activo?: boolean;
  user_id?: string; // uuid, foreign key to auth.users
  pets?: Pet[]; // Populated separately
};

export type Walker = {
  idpaseador: string; // uuid, primary key
  nombre?: string;
  apellido?: string;
  telefono?: string;
  email?: string;
  zona?: string; // Corresponds to serviceArea
  activo?: boolean;
  user_id?: string; // uuid, foreign key to auth.users
  // These fields are not in the DB, so they become optional or derived
  bio?: string;
  tarifa?: number; 
  rating?: number;
  imageUrl?: string;
  availability?: {
    monday: number;
    tuesday: number;
    wednesday: number;
    thursday: number;
    friday: number;
  }
};

export type Booking = {
  idpaseo: string; // uuid, primary key
  iddueno: string; // uuid, foreign key to dueno
  idmascota: string; // uuid, foreign key to mascota
  idpaseador: string; // uuid, foreign key to paseador
  fechahorainicio: string; // timestamp without time zone
  fechahorafin?: string; // timestamp without time zone
  duracion?: string; // interval
  precio?: number; // numeric
  estado: 'Pendiente' | 'Programado' | 'En curso' | 'Finalizado' | 'Cancelado';
  activo?: boolean;
  metodopago: string; // This should align with your USER-DEFINED type 'metodo_pago'
  calificacion?: number; // integer
  comentario_dueno?: string;
  fecha_calificacion?: string; // timestamp
  // For UI purposes, we might need to join and get these names
  petName?: string;
};
