import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CertificacionesService } from './certificaciones.service';
import { CreateCertificacioneDto, InscripcionesCertificacionDto } from './dto/create-certificacione.dto';
import { UpdateCertificacioneDto } from './dto/update-certificacione.dto';
import { PaginationDto } from 'src/common/dtos/pagination.dto';

@Controller('certificaciones')
export class CertificacionesController {
  constructor(private readonly certificacionesService: CertificacionesService) {}

  @Post()
  create(@Body() createCertificacioneDto: CreateCertificacioneDto) {
    return this.certificacionesService.create(createCertificacioneDto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto){
    return this.certificacionesService.findAll(paginationDto);
  }

  @Post('inscripciones')
  inscripciones(@Body() inscripcionescertificacionDto: InscripcionesCertificacionDto) {
    return this.certificacionesService.inscripciones(inscripcionescertificacionDto);
  }

  @Get('participantes/:id')
  findParticipantes(@Param('id') id: string, @Query() paginationDto: PaginationDto){
    return this.certificacionesService.findParticipantes(+id, paginationDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.certificacionesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCertificacioneDto: UpdateCertificacioneDto) {
    return this.certificacionesService.update(+id, updateCertificacioneDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.certificacionesService.remove(+id);
  }
}
