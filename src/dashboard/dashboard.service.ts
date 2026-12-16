import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CertificacionParticipante,
  ExamenParticipante,
  Participante,
  cursoParticipante,
} from '../participantes/entities/participante.entity';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger('ParticipanteService');

  constructor(
    @InjectRepository(Participante)
    private readonly participanteRepository: Repository<Participante>,
    @InjectRepository(cursoParticipante)
    private readonly cursoParticipanteRepository: Repository<cursoParticipante>,
    @InjectRepository(ExamenParticipante)
    private readonly examenParticipanteRepository: Repository<ExamenParticipante>,
    @InjectRepository(CertificacionParticipante)
    private readonly certificacionParticipanteRepository: Repository<CertificacionParticipante>,
  ) {}

  async findAll() {
    try {
      const countParticipantes = await this.participanteRepository.count();
      const countCursoParticipante =
        await this.cursoParticipanteRepository.count({
          where: { status: 'pagado' },
        });
      const countExamenParticipante =
        await this.examenParticipanteRepository.count({
          where: { status: 'pagado' },
        });
      const countCertificacionParticipante =
        await this.certificacionParticipanteRepository.count({
          where: { status: 'pagado' },
        });

      return [
        {
          value: countParticipantes,
          name: 'Participantes',
          fill: '#8884d8',
        },
        {
          value: countCursoParticipante,
          name: 'Cursos pagados',
          fill: '#82ca9d',
        },
        {
          value: countExamenParticipante,
          name: 'Examen 903.02',
          fill: '#ffc658',
        },
        {
          value: countCertificacionParticipante,
          name: 'Certificación 110.02',
          fill: '#ff7300',
        },
      ];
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
