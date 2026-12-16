import { Module } from '@nestjs/common';
import { AgendaService } from './agenda.service';
import { AgendaController } from './agenda.controller';
import { CursosModule } from '../cursos/cursos.module';
import { ParticipantesModule } from '../participantes/participantes.module';

@Module({
  imports: [CursosModule, ParticipantesModule],
  controllers: [AgendaController],
  providers: [AgendaService],
})
export class AgendaModule {}
