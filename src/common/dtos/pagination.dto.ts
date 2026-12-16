import { Type } from 'class-transformer';
import {
  IsOptional,
  IsPositive,
} from 'class-validator';

export class PaginationDto {
  @IsOptional()
  @IsPositive()
  @Type(() => Number)
  size?: number;
  @IsOptional()
  @IsPositive()
  page?: number;
  @IsOptional()
  filter?: filterDto[];
  @IsOptional()
  sort?: sortDto[];
}

export class filterDto {
  field: string;
  type: string;
  value: string;
}

export class sortDto {
  field: string;
  dir: "asc" | "desc";
}
