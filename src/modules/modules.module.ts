import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModulesService } from './modules.service';
import { ModulesController } from './modules.controller';
import { ModulePermission } from './entities/module.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ModulePermission])],
  providers: [ModulesService],
  controllers: [ModulesController],
  exports: [TypeOrmModule, ModulesService],
})
export class ModulesModule {}
