import { Type } from 'class-transformer';
import {
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { Curso } from '../entities/curso.entity';
import { Participante } from 'src/participantes/entities/participante.entity';

export class CreateCursoDto {
  @IsString()
  nombre: string;

  @IsString()
  @IsOptional()
  descripcion: string;

  @IsDate()
  fechaInicio: Date;

  @IsDate()
  fechaFin: Date;

  @IsString()
  @IsOptional()
  horario: string;

  @IsPositive()
  precio: number;

  @IsString()
  sede: string;

  @IsString()
  status: 'activo' | 'inactivo';

  @IsString()
  @IsOptional()
  estado: string;
}

export class InscripcionesCursoDto {
  @IsNotEmpty()
  @Type(() => Curso)
  curso: number;

  @IsOptional()
  @Type(() => Participante)
  participante: number;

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
