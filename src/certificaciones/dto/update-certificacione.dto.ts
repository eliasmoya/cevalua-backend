import { PartialType } from '@nestjs/swagger';
import { CreateCertificacioneDto } from './create-certificacione.dto';

export class UpdateCertificacioneDto extends PartialType(CreateCertificacioneDto) {}
