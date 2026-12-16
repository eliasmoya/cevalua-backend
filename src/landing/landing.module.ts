import { Module } from '@nestjs/common';
import { LandingService } from './landing.service';
import { LandingController } from './landing.controller';
import { ParticipantesModule } from '../participantes/participantes.module';
import { SedesModule } from '../sedes/sedes.module';
import { ExamenesModule } from '../examenes/examenes.module';
import { CursosModule } from '../cursos/cursos.module';

@Module({
  imports: [ParticipantesModule, SedesModule, ExamenesModule, CursosModule],
  controllers: [LandingController],
  providers: [LandingService]
})
export class LandingModule {}
