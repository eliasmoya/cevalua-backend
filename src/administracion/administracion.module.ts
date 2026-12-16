import { Module } from '@nestjs/common';
import { AdministracionService } from './administracion.service';
import { AdministracionController } from './administracion.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CertificacionesModule } from '../certificaciones/certificaciones.module';
import { CursosModule } from '../cursos/cursos.module';
import { ExamenesModule } from '../examenes/examenes.module';
import { AdministracionEgresos } from './entities/administracion.entity';
import { ParticipantesModule } from 'src/participantes/participantes.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AdministracionEgresos]),
    CursosModule,
    CertificacionesModule,
    ExamenesModule,
    ParticipantesModule,
  ],
  controllers: [AdministracionController],
  providers: [AdministracionService],
})
export class AdministracionModule {}
