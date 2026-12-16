import { Module, forwardRef } from '@nestjs/common';
import { CertificacionesService } from './certificaciones.service';
import { CertificacionesController } from './certificaciones.controller';
import { Certificaciones } from './entities/certificacione.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ParticipantesModule } from '../participantes/participantes.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Certificaciones]),
    forwardRef(() => ParticipantesModule),
  ],
  controllers: [CertificacionesController],
  providers: [CertificacionesService],
  exports: [TypeOrmModule, CertificacionesService],
})
export class CertificacionesModule {}
