import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExamenesService } from './examenes.service';
import { ExamenesController } from './examenes.controller';
import { Examenes } from './entities/examene.entity';
import { ParticipantesModule } from '../participantes/participantes.module';
import { CursosModule } from '../cursos/cursos.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Examenes]),
    forwardRef(() => ParticipantesModule)
  ],
  controllers: [ExamenesController],
  providers: [ExamenesService],
  exports: [TypeOrmModule, ExamenesService],
})
export class ExamenesModule {}
