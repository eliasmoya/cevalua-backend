import { Controller, Get, Query } from '@nestjs/common';
import { AgendaService } from './agenda.service';

@Controller('agenda')
export class AgendaController {
  constructor(private readonly agendaService: AgendaService) {}

  @Get()
  findAll(@Query('startDate') startDate: string, @Query('endDate') endDate: string) {
    return this.agendaService.findAll(startDate, endDate);
  }
}
