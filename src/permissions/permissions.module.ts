import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermissionsService } from './permissions.service';
import { PermissionsController } from './permissions.controller';
import { Permission, PermissionModules } from './entities/permission.entity';
import { AuthModule } from '../auth/auth.module';
import { ModulesModule } from '../modules/modules.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Permission, PermissionModules]),
    forwardRef(() => AuthModule),
    ModulesModule,
  ],
  providers: [PermissionsService],
  controllers: [PermissionsController],
  exports: [TypeOrmModule, PermissionsService],
})
export class PermissionsModule {}
