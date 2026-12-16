import { Type } from 'class-transformer';
import { IsDate, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';
import { Curso } from '../../cursos/entities/curso.entity';
import { Participante } from 'src/participantes/entities/participante.entity';
import { Certificaciones } from '../entities/certificacione.entity';

export class CreateCertificacioneDto {
  @IsString()
  @IsOptional()
  nombre: string;

  @IsPositive()
  precio: number;

  @IsOptional()
  @Type(() => Curso)
  curso: Curso;

  @IsString()
  @IsOptional()
  cursoPasado: string;
}

export class InscripcionesCertificacionDto {
  @IsNotEmpty()
  @Type(() => Certificaciones)
  certificado: number;

  @IsOptional()
  @Type(() => Participante)
  participante: number;

  @IsNumber()
  @IsNotEmpty()
  precio: number;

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