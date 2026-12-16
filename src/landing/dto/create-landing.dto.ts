import { Type } from 'class-transformer';
import { IsString, IsNotEmpty, IsEmail, IsOptional, IsDate } from 'class-validator';
import { Curso } from '../../cursos/entities/curso.entity';

export class CreateLandingDto {
  @IsString()
  @IsOptional()
  matricula: string;

  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  telefono: string;

  @IsNotEmpty()
  @Type(() => Curso)
  curso: Curso;
}

export class CreateExamenParticipanteDto {
  @IsString()
  @IsNotEmpty()
  matricula: string;

  @IsString()
  @IsNotEmpty()
  examen: string;

  @IsDate()
  @IsNotEmpty()
  fecha: Date;

  @IsString()
  @IsNotEmpty()
  time: string;
}
