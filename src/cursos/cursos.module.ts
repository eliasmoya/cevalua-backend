import { Module, forwardRef } from '@nestjs/common';
import { CursosService } from './cursos.service';
import { CursosController } from './cursos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Curso } from './entities/curso.entity';
import { ExamenesModule } from '../examenes/examenes.module';
import { CertificacionesModule } from '../certificaciones/certificaciones.module';
import { ParticipantesModule } from '../participantes/participantes.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Curso]),
    ExamenesModule,
    CertificacionesModule,
    forwardRef(() => ParticipantesModule),
  ],
  controllers: [CursosController],
  providers: [CursosService],
  exports: [TypeOrmModule, CursosService],
})
export class CursosModule {}
