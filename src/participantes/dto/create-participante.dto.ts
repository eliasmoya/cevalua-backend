import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsPositive,
  IsDecimal,
  IsNumber,
  IsDate,
} from 'class-validator';
import {
  CertificacionParticipante,
  ExamenParticipante,
  Participante,
  cursoParticipante,
} from '../entities/participante.entity';
import { Certificaciones } from '../../certificaciones/entities/certificacione.entity';
import { Examenes } from '../../examenes/entities/examene.entity';
import { Curso } from '../../cursos/entities/curso.entity';

export class CreateParticipanteDto {
  @IsString()
  @IsOptional()
  matricula: string;

  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  email: string;

  @IsString()
  @IsNotEmpty()
  telefono: string;

  @IsNotEmpty()
  @Type(() => Curso)
  curso: Curso;

  @IsNumber()
  @IsNotEmpty()
  montoCurso: number;

  @IsNumber()
  @IsNotEmpty()
  monto: number;

  @IsString()
  @IsOptional()
  concepto: string;
  
  @IsDate()
  @IsOptional()
  fecha: Date;
}

export class CreateParticipantesDto {
  @IsString()
  @IsOptional()
  matricula: string;

  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsOptional()
  email: string;

  @IsString()
  @IsNotEmpty()
  telefono: string;
}
export class CreateInscripcionDto {
  @IsNotEmpty()
  @Type(() => Curso)
  curso: Curso;
  @IsNumber()
  @IsOptional()
  precio: number;
  @IsOptional()
  @Type(() => Participante)
  participante: Participante;
  @IsString()
  @IsOptional()
  observaciones: string;
}

export class CreatePagoDto {
  @IsNotEmpty()
  @Type(() => cursoParticipante)
  curso: cursoParticipante;
  @IsNumber()
  @IsNotEmpty()
  monto: number;
  @IsString()
  @IsOptional()
  concepto: string;
  @IsDate()
  @IsOptional()
  fecha: Date;
}

export class CreateExamenDto {
  @IsOptional()
  @Type(() => Participante)
  participante: Examenes;
  @IsNotEmpty()
  @Type(() => Examenes)
  examen: Examenes;
  @IsNumber()
  @IsOptional()
  precio: number;
  @IsDate()
  @IsNotEmpty()
  fecha: Date;
  @IsString()
  @IsNotEmpty()
  time: string;
}
export class CreateExamenPanelDto {
  @IsNotEmpty()
  @Type(() => Participante)
  participante: Examenes;
  @IsNotEmpty()
  @Type(() => Examenes)
  examen: Examenes;
  @IsNumber()
  @IsOptional()
  precio: number;
  @IsDate()
  @IsNotEmpty()
  fecha: Date;
  @IsNumber()
  @IsNotEmpty()
  monto: number;
  @IsString()
  @IsOptional()
  concepto: string;
}

export class CreateExamenPagoDto {
  @IsNotEmpty()
  @Type(() => ExamenParticipante)
  examen: ExamenParticipante;
  @IsNumber()
  @IsNotEmpty()
  monto: number;
  @IsString()
  @IsOptional()
  concepto: string;
  @IsDate()
  @IsOptional()
  fecha: Date;
}

export class CreateCertificacioneDto {
  @IsString()
  @IsOptional()
  folio: string;
  @IsOptional()
  @Type(() => Participante)
  participante: Participante;
  @IsNotEmpty()
  @Type(() => Certificaciones)
  certificacion: Certificaciones;
  @IsNumber()
  @IsOptional()
  precio: number;
  @IsString()
  @IsOptional()
  deliveredStatus: string;
  @IsDate()
  @IsOptional()
  fecha: Date;
  @IsDate()
  @IsOptional()
  uploadDate: Date;
  @IsDate()
  @IsOptional()
  passed: Date;
  @IsString()
  @IsOptional()
  observaciones: string;
  @IsString()
  @IsOptional()
  type: string;
}

export class CreateCertificadoPagoDto {
  @IsNotEmpty()
  @Type(() => CertificacionParticipante)
  certificacion: CertificacionParticipante;
  @IsNumber()
  @IsNotEmpty()
  monto: number;
  @IsString()
  @IsOptional()
  concepto: string;
  @IsDate()
  @IsOptional()
  fecha: Date;
}
