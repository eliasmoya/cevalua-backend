import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsPositive, IsString } from 'class-validator';
import { Curso } from 'src/cursos/entities/curso.entity';

export class CreateExameneDto {
  @IsString()
  @IsOptional()
  nombre: string;

  @IsPositive()
  precio: number;

  @IsNotEmpty()
  @Type(() => Curso)
  curso: Curso;
}
