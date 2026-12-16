import { Type } from 'class-transformer';
import { IsBoolean, IsString, ValidateNested } from 'class-validator';

export class CreatePermissionDto {
    @IsString()
    name: string; 
  
    @ValidateNested({ each: true })
    @Type(() => CreateModuleDto)
    permissionModules: CreateModuleDto[]; // Array de permisos CRUD para los módulos
  }

export class CreateModuleDto {
  @IsString()
  name: string; // Debe coincidir con el nombre de un ModulePermission existente

  @IsBoolean()
  read: boolean;

  @IsBoolean()
  write: boolean;

  @IsBoolean()
  update: boolean;

  @IsBoolean()
  delete: boolean;
}
