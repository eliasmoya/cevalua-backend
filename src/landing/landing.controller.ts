import { Controller, Get, Post, Body, SetMetadata } from '@nestjs/common';
import { LandingService } from './landing.service';
import { CreateExamenParticipanteDto, CreateLandingDto } from './dto/create-landing.dto';

@Controller('landing')
export class LandingController {
  constructor(private readonly landingService: LandingService) {}

  @Post('registro')
  @SetMetadata('isPublic', true)
  createParticipante(@Body() createLandingDto: CreateLandingDto) {
    return this.landingService.createParticipante(createLandingDto);
  }

  @Post('examen')
  @SetMetadata('isPublic', true)
  createExamenParticipante(@Body() createExamenParticipanteDto: CreateExamenParticipanteDto) {
    return this.landingService.createExamenParticipante(createExamenParticipanteDto);
  }

  @Get('cursos')
  @SetMetadata('isPublic', true)
  findAllSedes() {
    return this.landingService.findAllSedes();
  }

  @Get('examenes')
  @SetMetadata('isPublic', true)
  findAllExamenes() {
    return this.landingService.findAllExamenes();
  }

  @Post('user')
  @SetMetadata('isPublic', true)
  findUser(@Body('matricula') matricula: string){
    return this.landingService.findUser(matricula);
  }

}
