import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Raw, Repository } from 'typeorm';
import {
  ExamenParticipante,
  CertificacionParticipante,
} from '../participantes/entities/participante.entity';
import { Curso } from '../cursos/entities/curso.entity';

@Injectable()
export class AgendaService {
  private readonly logger = new Logger('ParticipanteService');

  constructor(
    @InjectRepository(Curso)
    private readonly cursosRepository: Repository<Curso>,
    @InjectRepository(ExamenParticipante)
    private readonly examenParticipanteRepository: Repository<ExamenParticipante>,
    @InjectRepository(CertificacionParticipante)
    private readonly certificacionParticipanteRepository: Repository<CertificacionParticipante>,
  ) {}

  async findAll(startDate: string, endDate: string) {
    try {
      const queryOptions = {
        where: [
          {
            fechaInicio: Raw((alias) => `${alias} >= '${startDate}'`),
          },
          {
            fechaInicio: Raw((alias) => `${alias} <= '${endDate}'`),
          },
        ],
      };

      const queryOptions2 = {
        where: [
          {
            fecha: Raw((alias) => `${alias} >= '${startDate}'`),
          },
          {
            fecha: Raw((alias) => `${alias} <= '${endDate}'`),
          },
        ],
        relations: ['participante', 'examen', 'examen.curso'],
      };
      const queryOptions3 = {
        where: [
          {
            fecha: Raw((alias) => `${alias} >= '${startDate}'`),
          },
          {
            fecha: Raw((alias) => `${alias} <= '${endDate}'`),
          },
        ],
        relations: ['participante'],
      };

      const cursos = await this.cursosRepository.find(queryOptions);
      const examenes = await this.examenParticipanteRepository.find(
        queryOptions2,
      );
      const certificaciones =
        await this.certificacionParticipanteRepository.find(queryOptions3);

      const formattedAgenda = [
        ...cursos.map((curso) => ({
          id: curso.id,
          title: `Curso: ${curso.nombre}`,
          start: curso.fechaInicio,
          end: curso.fechaFin,
          color: '#ff5b00',
          privateId: curso.id,
          name: curso.nombre,
          type: 'curso',
        })),
        ...examenes.map((examen: any) => ({
          id: examen.participante.id,
          title: `Examen - ${examen.participante.nombre}`,
          start: new Date(`${examen.fecha}T${examen.time}:00:00.000-06:00`),
          color: '#0c87a1',
          privateId: examen.id,
          name: `${examen.examen.nombre} - ${examen.examen.curso.fechaInicio?.slice(0, 10)}`,
          type: 'examen',
        })),
        ...certificaciones.map((certificacion) => ({
          title: `Certificacion: ${certificacion.participante.nombre}`,
          start: certificacion.fecha,
          color: '#008000',
          id: certificacion.participante.id,
          privateId: certificacion.id,
          certificacionName: certificacion.certificacion.nombre,
          type: 'certificacion',
        })),
      ];
      return formattedAgenda;
    } catch (error) {
      this.handleException(error);
    }
  }

  private handleException(error: any) {
    if (
      (error?.response &&
        error?.response?.statusCode >= 400 &&
        error?.response?.statusCode < 500) ||
      error.code === '23505'
    ) {
      this.logger.error(error?.response?.message || error.detail);
      throw new BadRequestException(error?.response?.message || error.detail);
    }
    this.logger.error(error.detail || error.message);
    throw new InternalServerErrorException(`${error.detail}`);
  }
}
