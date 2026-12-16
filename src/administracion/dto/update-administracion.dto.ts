import { PartialType } from '@nestjs/swagger';
import { CreateAdministracionDto } from './create-administracion.dto';

export class UpdateAdministracionDto extends PartialType(CreateAdministracionDto) {}
