import { Controller, Get, Post, Body, Patch, Param, Delete, SetMetadata, Query } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { Permission } from './entities/permission.entity';
import { PaginationDto } from 'src/common/dtos/pagination.dto';

@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @SetMetadata('isPublic', true)
  create(@Body() createPermissionDto: CreatePermissionDto): Promise<Permission> {
    return this.permissionsService.createPermission(createPermissionDto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.permissionsService.findAllPermissions(paginationDto);
  }

  @Get(':id')
  findOnePermission(@Param('id') id: string): Promise<Permission> {
    return this.permissionsService.findOnePermission(id);
  }

  @Patch(':id')
  updatePermission(
    @Param('id') id: string,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ): Promise<Permission> {
    return this.permissionsService.updatePermission(id, updatePermissionDto);
  }

  @Delete(':id')
  removePermission(@Param('id') id: string): Promise<void> {
    return this.permissionsService.removePermission(id);
  }
}
