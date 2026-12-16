import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ExamenesService } from './examenes.service';
import { CreateExameneDto } from './dto/create-examene.dto';
import { UpdateExameneDto } from './dto/update-examene.dto';
import { PaginationDto } from 'src/common/dtos/pagination.dto';

@Controller('examenes')
export class ExamenesController {
  constructor(private readonly examenesService: ExamenesService) {}

  @Post()
  create(@Body() createExameneDto: CreateExameneDto) {
    return this.examenesService.create(createExameneDto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.examenesService.findAll(paginationDto);
  }

  @Get('users')
  findAllUsersByExamenes(@Query() examen: any){
    const {examen: examenId} = examen;
    return this.examenesService.findAllUsersByExamenes(+examenId);
  }

  @Get('participantes/:id')
  findParticipantes(@Param('id') id: string, @Query() paginationDto: PaginationDto){
    return this.examenesService.findParticipantes(+id, paginationDto);
  }

  @Delete('participantes/:id')
  deleteParticipante(@Param('id') id: string){
    return this.examenesService.deleteParticipante(+id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.examenesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateExameneDto: UpdateExameneDto) {
    return this.examenesService.update(+id, updateExameneDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.examenesService.remove(+id);
  }
}
