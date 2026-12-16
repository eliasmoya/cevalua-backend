import { Certificaciones } from '../../certificaciones/entities/certificacione.entity';
import { Curso } from '../../cursos/entities/curso.entity';
import { Examenes } from '../../examenes/entities/examene.entity';
import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('participantes')
export class Participante {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('text', { unique: true })
  matricula: string;

  @Column('text')
  nombre: string;

  @Column('text', { nullable: true })
  email: string;

  @Column('text')
  telefono: string;
}

@Entity('Cursoparticipante')
export class cursoParticipante {
  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(() => Participante, (participante) => participante.id, {
    onDelete: 'CASCADE',
  })
  participante: Participante;
  @ManyToOne(() => Curso, (curso) => curso.id, {
    eager: true,
    onDelete: 'CASCADE',
  })
  curso: Curso;
  @Column('float')
  precio: number;
  @Column('text', { default: 'pendiente' })
  status?: string;
  @Column('text', { nullable: true })
  observaciones: string;
}

@Entity('PagoCurso')
export class PagoCurso {
  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(() => cursoParticipante, (curso) => curso.id, {
    eager: true,
    onDelete: 'CASCADE',
  })
  curso: cursoParticipante;
  @Column('float', { default: 0 })
  monto: number;
  @Column('text', { nullable: true })
  concepto: string;
  @Column('date', { default: new Date() })
  fecha: Date;
}

@Entity('ExamenParticipante')
export class ExamenParticipante {
  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(() => Participante, (participante) => participante.id, {
    eager: true,
    onDelete: 'CASCADE',
  })
  participante: Participante;
  @ManyToOne(() => Examenes, (examen) => examen.id, {
    eager: true,
    onDelete: 'CASCADE',
  })
  examen: Examenes;
  @Column('float')
  precio: number;
  @Column('text', { default: 'pendiente' })
  status?: string;
  @Column('text', { default: 'Sin Presentar' })
  statusApprove: string;
  @Column('date', { nullable: true })
  fecha?: Date;
  @Column('text', { nullable: true })
  time?: string;
  @Column('bool', { default: false })
  guia?: boolean;
}

@Entity('PagoExamen')
export class PagoExamen {
  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(() => ExamenParticipante, (examen) => examen.id, { eager: true, onDelete: 'CASCADE'})
  examen: ExamenParticipante;
  @Column('float', { default: 0 })
  monto: number;
  @Column('text', { nullable: true })
  concepto: string;
  @Column('date', { default: new Date() })
  fecha: Date;
}

@Entity('CertificacionParticipante')
export class CertificacionParticipante {
  @PrimaryGeneratedColumn()
  id: number;
  @Column('text', { nullable: true })
  folio: string;
  @ManyToOne(() => Participante, (participante) => participante.id, {
    eager: true,
    onDelete: 'CASCADE',
  })
  participante: Participante;
  @ManyToOne(() => Certificaciones, (curso) => curso.id, {
    eager: true,
    onDelete: 'CASCADE',
  })
  certificacion: Certificaciones;
  @Column('float')
  precio: number;
  @Column('text', { default: 'pendiente' })
  status?: string;
  @Column('text', { default: 'pendiente' })
  deliveredStatus?: string;
  @Column('date', { nullable: true })
  fecha: Date;
  @Column('date', { nullable: true })
  uploadDate: Date;
  @Column('date', { nullable: true })
  passed: Date;
  @Column('text', { nullable: true })
  observaciones: string;
  @Column('text', { nullable: true })
  type: string;
}

@Entity('PagoCertificacion')
export class PagoCertificacion {
  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(
    () => CertificacionParticipante,
    (certificacion) => certificacion.id,
    { eager: true, onDelete: 'CASCADE' },
  )
  certificacion: CertificacionParticipante;
  @Column('float', { default: 0 })
  monto: number;
  @Column('text', { nullable: true })
  concepto: string;
  @Column('date', { default: new Date() })
  fecha: Date;
}
