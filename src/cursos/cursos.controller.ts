import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CursosService } from './cursos.service';
import { CreateCursoDto, InscripcionesCursoDto } from './dto/create-curso.dto';
import { UpdateCursoDto } from './dto/update-curso.dto';
import { PaginationDto } from '../common/dtos/pagination.dto';

@Controller('cursos')
export class CursosController {
  constructor(private readonly cursosService: CursosService) {}

  @Post()
  create(@Body() createCursoDto: CreateCursoDto) {
    return this.cursosService.create(createCursoDto);
  }

  @Post('inscripciones')
  inscripciones(@Body() inscripcionesCursoDto: InscripcionesCursoDto) {
    return this.cursosService.inscripciones(inscripcionesCursoDto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.cursosService.findAll(paginationDto);
  }

  @Get('allcurso')
  findAllCursos() {
    return this.cursosService.findAllCursos();
  }

  @Get('participantes/:id')
  findParticipantes(@Param('id') id: string, @Query() paginationDto: PaginationDto){
    return this.cursosService.findParticipantes(+id, paginationDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.cursosService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCursoDto: UpdateCursoDto) {
    return this.cursosService.update(+id, updateCursoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cursosService.remove(+id);
  }
}
