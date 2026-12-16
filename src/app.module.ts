import { Module, OnModuleInit } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';

import { JwtAuthGuard } from './jwt-auht-guard/jwt-auht-guard.guard';

import { DataSource } from 'typeorm';

import { AuthModule } from './auth/auth.module';
import { PermissionsModule } from './permissions/permissions.module';
import { seedModules } from './modules/modules.seeder';
import { AppConfig, DatabaseConfig } from './config';
import { ModulesModule } from './modules/modules.module';
import { ParticipantesModule } from './participantes/participantes.module';
import { CursosModule } from './cursos/cursos.module';
import { ExamenesModule } from './examenes/examenes.module';
import { CertificacionesModule } from './certificaciones/certificaciones.module';
import { SedesModule } from './sedes/sedes.module';
import { AdministracionModule } from './administracion/administracion.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { LandingModule } from './landing/landing.module';
import { AgendaModule } from './agenda/agenda.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [AppConfig, DatabaseConfig],
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) =>
      config.get<TypeOrmModuleOptions>('database'),
      inject: [ConfigService],
    }),
    AuthModule,
    PermissionsModule,
    ModulesModule,
    ParticipantesModule,
    CursosModule,
    ExamenesModule,
    CertificacionesModule,
    SedesModule,
    AdministracionModule,
    DashboardModule,
    LandingModule,
    AgendaModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule implements OnModuleInit {
  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit(): Promise<void> {
    await seedModules(this.dataSource);
  }
}
