import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { AdministracionService } from './administracion.service';
import { CreateAdministracionDto } from './dto/create-administracion.dto';
import { UpdateAdministracionDto } from './dto/update-administracion.dto';
import { PaginationDto } from '../common/dtos/pagination.dto';

@Controller('administracion')
export class AdministracionController {
  constructor(private readonly administracionService: AdministracionService) {}

  @Post()
  create(@Body() createAdministracionDto: CreateAdministracionDto) {
    return this.administracionService.create(createAdministracionDto);
  }

  @Get('detalle')
  getIngresovsEgreso(@Query('anio') anio: number) {
    return this.administracionService.getIngresovsEgreso(anio);
  }

  @Get('ingresos')
  getIngresos(@Query('anio') anio: number) {
    return this.administracionService.getIngresos(anio);
  }

  @Get('export-db')
  exportDatabase() {
    return this.administracionService.exportFullDatabase();
  }

  @Get()
  findAll(@Query('anio') anio: number) {
    return this.administracionService.findAll(anio);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.administracionService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateAdministracionDto: UpdateAdministracionDto,
  ) {
    return this.administracionService.update(+id, updateAdministracionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.administracionService.remove(+id);
  }
}