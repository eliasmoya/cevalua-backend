import { Module } from '@nestjs/common';
import { ParticipantesService } from './participantes.service';
import { ParticipantesController } from './participantes.controller';
import {
  CertificacionParticipante,
  ExamenParticipante,
  PagoCertificacion,
  PagoCurso,
  PagoExamen,
  Participante,
  cursoParticipante,
} from './entities/participante.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CursosModule } from '../cursos/cursos.module';
import { CertificacionesModule } from '../certificaciones/certificaciones.module';
import { ExamenesModule } from '../examenes/examenes.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Participante,
      cursoParticipante,
      PagoCurso,
      ExamenParticipante,
      PagoExamen,
      CertificacionParticipante,
      PagoCertificacion,
    ]),
    CursosModule,
    CertificacionesModule,
    ExamenesModule
  ],
  controllers: [ParticipantesController],
  providers: [ParticipantesService, TypeOrmModule],
  exports: [ParticipantesService, TypeOrmModule],
})
export class ParticipantesModule {}
