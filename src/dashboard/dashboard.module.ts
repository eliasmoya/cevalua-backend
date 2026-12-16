import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { ParticipantesModule } from '../participantes/participantes.module';

@Module({
  imports: [ParticipantesModule],
  controllers: [DashboardController],
  providers: [DashboardService]
})
export class DashboardModule {}
