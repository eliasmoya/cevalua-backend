import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import {
  CreateExamenParticipanteDto,
  CreateLandingDto,
} from './dto/create-landing.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Sede } from '../sedes/entities/sede.entity';
import { Examenes } from '../examenes/entities/examene.entity';
import {
  ExamenParticipante,
  Participante,
  cursoParticipante,
} from '../participantes/entities/participante.entity';
import { Curso } from '../cursos/entities/curso.entity';
import { ParticipantesService } from '../participantes/participantes.service';
@Injectable()
export class LandingService {
  private readonly logger = new Logger('LandingService');

  constructor(
    @InjectRepository(Examenes)
    private readonly examenRepository: Repository<Examenes>,
    @InjectRepository(ExamenParticipante)
    private readonly examenParticipanteRepository: Repository<ExamenParticipante>,
    @InjectRepository(Participante)
    private readonly participanteRepository: Repository<Participante>,
    @InjectRepository(cursoParticipante)
    private readonly cursoParticipanteRepository: Repository<cursoParticipante>,
    @InjectRepository(Curso)
    private readonly cursoRepository: Repository<Curso>,
    private readonly dataSource: DataSource,
    private readonly participantesService: ParticipantesService
  ) {}

  async createParticipante(createLandingDto: CreateLandingDto) {
    try {
      const { curso, ...participanteData } = createLandingDto;
      let participanteSaved: Participante;

      const cursoFind = await this.cursoRepository.findOneBy({
        id: +createLandingDto.curso,
      });

      if (!cursoFind) {
        throw new BadRequestException('Curso no encontrado');
      }

      const matricula = this.generarMatricula(createLandingDto.nombre);
      participanteData.matricula = matricula;
      const participante = this.participanteRepository.create(participanteData);
      participanteSaved = await this.participanteRepository.save(participante);

      const validarParticipante =
        await this.cursoParticipanteRepository.findOne({
          where: { participante: participanteSaved, curso: cursoFind },
        });

      if (validarParticipante) {
        throw new BadRequestException('El participante ya está registrado');
      }

      const cursoParticipante = this.cursoParticipanteRepository.create({
        participante: participanteSaved,
        curso: cursoFind,
        precio: cursoFind.precio,
      });

      await this.cursoParticipanteRepository.save(cursoParticipante);

      return participanteSaved;
    } catch (error) {
      this.handleException(error);
    }
  }

  async createExamenParticipante(
    createExamenParticipanteDto: CreateExamenParticipanteDto,
  ) {
    try {
      const { matricula, examen, fecha, time } = createExamenParticipanteDto;

      const participante = await this.participanteRepository.findOne({
        where: { matricula: matricula },
      });

      if (!participante) {
        throw new BadRequestException('Participante no encontrado');
      }

      const findExamen = await this.examenRepository.findOne({
        where: { id: +examen },
      });

      if (!findExamen) {
        throw new BadRequestException('Examen no encontrado');
      }

      const validarHorario = await this.participantesService.availableHours(fecha);

      if(validarHorario.length > 0 && validarHorario.includes(time)){
        throw new BadRequestException('Horario no disponible');
      }

      const examenParticipante = this.examenParticipanteRepository.create({
        participante: participante,
        examen: findExamen,
        precio: findExamen.precio,
        fecha: fecha,
        time: time,
      });

      await this.examenParticipanteRepository.save(examenParticipante);

      return examenParticipante;
    } catch (error) {
      this.handleException(error);
    }
  }
  findAllSedes() {
    try {
      const cursos = this.cursoRepository.find();

      return cursos;
    } catch (error) {
      this.handleException(error);
    }
  }

  async findAllExamenes() {
    try {
      const query = this.examenRepository.createQueryBuilder('examen');
      query.leftJoinAndSelect('examen.curso', 'curso');
      const [examenes] = await query.getManyAndCount();
      return examenes;
    } catch (error) {
      this.handleException(error);
    }
  }

  async findUser(matricula: string) {
    try {
      const user = await this.participanteRepository.findOne({
        where: { matricula: matricula },
      });

      if (!user) {
        throw new BadRequestException('Usuario no encontrado');
      }

      return user;
    } catch (error) {
      this.handleException(error);
    }
  }

  private generarMatricula(nombre: string): string {
    // Extraer las iniciales del nombre y los apellidos
    const iniciales = nombre
      .split(' ')
      .map((parte) => parte[0])
      .join('');

    // Generar un número aleatorio de 4 dígitos
    const numeroAleatorio = Math.floor(1000 + Math.random() * 9000);

    // Combinar las iniciales y el número aleatorio para formar la matrícula
    return `${iniciales}${numeroAleatorio}`;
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
