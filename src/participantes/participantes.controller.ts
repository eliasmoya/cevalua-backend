import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  SetMetadata,
} from '@nestjs/common';
import { ParticipantesService } from './participantes.service';
import {
  CreateCertificacioneDto,
  CreateCertificadoPagoDto,
  CreateExamenDto,
  CreateExamenPagoDto,
  CreateExamenPanelDto,
  CreateInscripcionDto,
  CreatePagoDto,
  CreateParticipanteDto,
  CreateParticipantesDto,
} from './dto/create-participante.dto';
import { UpdateParticipanteDto } from './dto/update-participante.dto';
import { PaginationDto } from '../common/dtos/pagination.dto';

@Controller('participantes')
export class ParticipantesController {
  constructor(private readonly participantesService: ParticipantesService) {}

  @Post()
  create(@Body() createParticipanteDto: CreateParticipanteDto) {
    return this.participantesService.create(createParticipanteDto);
  }

  @Post('participante')
  createParticipante(@Body() createParticipanteDto: CreateParticipantesDto) {
    return this.participantesService.createParticipante(createParticipanteDto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.participantesService.findAll(paginationDto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateParticipanteDto: UpdateParticipanteDto,
  ) {
    return this.participantesService.update(+id, updateParticipanteDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.participantesService.remove(+id);
  }

  // Inscripciones Curso
  @Post('inscripciones')
  inscripciones(@Body() createInscripcionDto: CreateInscripcionDto) {
    return this.participantesService.CreateInscripcion(createInscripcionDto);
  }

  @Get(':id/inscripciones')
  allInscripciones(
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.participantesService.allInscripciones(+id, paginationDto);
  }

  @Post('pagos')
  pagosCursos(@Body() body: CreatePagoDto) {
    return this.participantesService.pagosCursos(body);
  }

  @Get('pagos/:id')
  allPagos(@Param('id') id: string) {
    return this.participantesService.allPagos(+id);
  }

  @Delete('pagos/:id')
  deletePago(@Param('id') id: string) {
    return this.participantesService.deletePago(+id);
  }


  // Examen Participante
  @Post('examenes')
  examenes(@Body() createExamenDto: CreateExamenDto) {
    return this.participantesService.CreateExamen(createExamenDto);
  }

  @Post('inscribir-panel')
  examenesPanel(@Body() createExamenDto: CreateExamenPanelDto) {
    return this.participantesService.CreateExamenPanel(createExamenDto);
  }

  @Get(':id/examenes')
  allExamenes(@Param('id') id: string, @Query() paginationDto: PaginationDto) {
    return this.participantesService.allExamenes(+id, paginationDto);
  }

  @Post('examenes/pagos')
  pagosExamenes(@Body() body: CreateExamenPagoDto) {
    return this.participantesService.pagosExamenes(body);
  }

  @Delete('examenes/pagos/:id')
  deleteExamenPago(@Param('id') id: string) {
    return this.participantesService.deleteExamenPago(+id);
  }

  @Get('examenes/pagos/:id')
  allPagosExamenes(@Param('id') id: string) {
    return this.participantesService.allPagosExamenes(+id);
  }

  @Patch(':id/examenes')
  updateExamen(@Param('id') id: string, @Body() body: any) {
    return this.participantesService.updateExamen(+id, body);
  }

  @Patch(':id/update')
  upadateExamenAgenda(@Param('id') id: string, @Body() body: any) {
    return this.participantesService.upadateExamenAgenda(+id, body);
  }

  @Patch(':id/guia')
  updateGuia(@Param('id') id: string, @Body() body: any) {
    return this.participantesService.updateGuia(+id, body);
  }

  @Delete(':id/examen-participante')
  deleteExamen(@Param('id') id: string) {
    return this.participantesService.deleteExamen(+id);
  }

  // Certificaciones Participante
  @Post('certificaciones')
  certificaciones(@Body() body: CreateCertificacioneDto) {
    return this.participantesService.certificaciones(body);
  }

  @Patch('certificaciones/:id')
  updateCertificacion(@Param('id') id: string, @Body() body: CreateCertificacioneDto) {
    return this.participantesService.updateCertificacion(+id, body);
  }

  @Get(':id/certificaciones')
  allCertificaciones(
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.participantesService.allCertificaciones(+id, paginationDto);
  }

  @Post('certificaciones/pagos')
  pagosCertificaciones(@Body() body: CreateCertificadoPagoDto) {
    return this.participantesService.pagosCertificaciones(body);
  }

  @Delete('certificaciones/pagos/:id')
  deleteCertificacionPago(@Param('id') id: string) {
    return this.participantesService.deleteCertificacionPago(+id);
  }

  @Get('certificaciones/pagos/:id')
  allPagosCertificaciones(@Param('id') id: string) {
    return this.participantesService.allPagosCertificaciones(+id);
  }

  @SetMetadata('isPublic', true)
  @Get('availableHours')
  availableHours(@Query() query: any) {
    const { date } = query;
    return this.participantesService.availableHours(date);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.participantesService.findOne(+id);
  }
}
