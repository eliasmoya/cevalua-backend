import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsDate,
} from 'class-validator';

export class CreateAdministracionDto {
  @IsNumber()
  @IsNotEmpty()
  monto: number;
  @IsDate()
  @IsNotEmpty()
  fecha: Date;
  @IsString()
  @IsNotEmpty()
  concepto: string;
}
