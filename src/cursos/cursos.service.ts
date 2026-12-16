import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { CreateCursoDto, InscripcionesCursoDto } from './dto/create-curso.dto';
import { UpdateCursoDto } from './dto/update-curso.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Curso } from './entities/curso.entity';
import { PaginationDto } from '../common/dtos/pagination.dto';
import { Examenes } from '../examenes/entities/examene.entity';
import { Certificaciones } from '../certificaciones/entities/certificacione.entity';
import { PagoCurso, cursoParticipante, Participante } from '../participantes/entities/participante.entity';

@Injectable()
export class CursosService {
  private readonly logger = new Logger('CursosService');

  constructor(
    @InjectRepository(Curso)
    private readonly cursoRepository: Repository<Curso>,
    @InjectRepository(Examenes)
    private readonly examenRepository: Repository<Examenes>,
    @InjectRepository(Certificaciones)
    private readonly certificacionesRepository: Repository<Certificaciones>,
    @InjectRepository(cursoParticipante)
    private readonly cursoParticipanteRepository: Repository<cursoParticipante>,
    @InjectRepository(PagoCurso)
    private readonly pagoCursoRepository: Repository<PagoCurso>,
    @InjectRepository(Participante)
    private readonly participanteRepository: Repository<Participante>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createCursoDto: CreateCursoDto) {
    try {
      const curso = this.cursoRepository.create(createCursoDto);
      await this.cursoRepository.save(curso);
      const examen = this.examenRepository.create({
        nombre: curso.nombre,
        curso: curso,
        precio: 0,
      });
      await this.examenRepository.save(examen);
      const certificacion = this.certificacionesRepository.create({
        nombre: curso.nombre,
        curso: curso,
        precio: 0,
      });
      await this.certificacionesRepository.save(certificacion);
      return curso;
    } catch (error) {
      this.handleException(error);
    }
  }

  async inscripciones(inscripcionesCursoDto: InscripcionesCursoDto) {
    try {
      const curso = await this.cursoRepository.findOneBy({
        id: inscripcionesCursoDto.curso,
      });

      if (!curso) {
        throw new BadRequestException('Curso no encontrado');
      }
      const participante = await this.participanteRepository.findOneBy({
        id: inscripcionesCursoDto.participante,
      });

      if (!participante) {
        throw new BadRequestException('Participante no encontrado');
      }

      const cursoParticipante = this.cursoParticipanteRepository.create({
        curso: curso,
        participante: participante,
        precio: inscripcionesCursoDto.montoCurso,
      });

      await this.cursoParticipanteRepository.save(cursoParticipante);

      const pagoCurso = this.pagoCursoRepository.create({
        curso: cursoParticipante,
        monto: inscripcionesCursoDto.monto,
        concepto: inscripcionesCursoDto.concepto,
        fecha: inscripcionesCursoDto.fecha,
      });

      await this.pagoCursoRepository.save(pagoCurso);

      return cursoParticipante;

    } catch (error) {
      this.handleException(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    try {
      const { size, page, filter, sort } = paginationDto;
      const query = this.cursoRepository.createQueryBuilder('curso');

      if (sort) {
        sort.forEach((sortDto) => {
          const order = sortDto.dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
          query.addOrderBy(`curso.${sortDto.field}`, order);
        });
      }

      if (filter) {
        filter.forEach((filterDto) => {
          const field = `curso.${filterDto.field}`;
          const value = filterDto.value;
          const numericValue = Number(value);
          if (isNaN(numericValue)) {
            query.andWhere(`${field} ILIKE :value`, { value: `%${value}%` });
          }
          if (!isNaN(numericValue)) {
            query.where(`CAST(${field} AS TEXT) ILIKE :value`, {
              value: `%${value}%`,
            });
          }
        });
      }

      if (page && size) {
        query.skip((page - 1) * size).take(size);
      } else {
        query.skip(0).take(10);
      }

      const [cursos, total] = await query.getManyAndCount();

      const cursoParticipante = await Promise.all(
        cursos.map(async (curso) => {
          const participantes = await this.cursoParticipanteRepository.find({
            where: { curso: curso },
          });
          const totalParticipantes = participantes.length;
          return {
            ...curso,
            totalParticipantes,
          };
        }),
      );
      
      return {
        data: cursoParticipante,
        total,
        page,
        last_page: Math.ceil(total / size),
      };
    } catch (error) {
      this.handleException(error);
    }
  }

  async findAllCursos() {
    try {
      return await this.cursoRepository.find();
    } catch (error) {
      this.handleException(error);
    }
  }

  findOne(id: number) {
    try {
      const curso = this.cursoRepository.findOneBy({ id });
      if (!curso) {
        throw new BadRequestException('Curso no encontrado');
      }
      return curso;
    } catch (error) {
      this.handleException(error);
    }
  }

  async findParticipantes(id: number, paginationDto: PaginationDto) {
    try {
      const { size, page, filter, sort } = paginationDto;
      const query =
        this.cursoParticipanteRepository.createQueryBuilder(
          'cursoParticipante',
        );
      query.where('cursoParticipante.curso.id = :id', { id });
      query.leftJoinAndSelect('cursoParticipante.participante', 'participante');

      //filter and sort by participante

      if (sort) {
        sort.forEach((sortDto) => {
          const order = sortDto.dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
          query.addOrderBy(`${sortDto.field}`, order);
        });
      }

      if (filter) {
        filter.forEach((filterDto) => {
          const field = `${filterDto.field}`;
          const value = filterDto.value;
          const numericValue = Number(value);
          if (isNaN(numericValue)) {
            query.andWhere(`${field} ILIKE :value`, { value: `%${value}%` });
          }
          if (!isNaN(numericValue)) {
            query.where(`CAST(${field} AS TEXT) ILIKE :value`, {
              value: `%${value}%`,
            });
          }
        });
      }

      if (page && size) {
        query.skip((page - 1) * size).take(size);
      } else {
        query.skip(0).take(10);
      }

      const [participantes, total] = await query.getManyAndCount();

      const pagosParticipantes = await Promise.all(
        participantes.map(async (participante) => {
          const pagos = await this.pagoCursoRepository.find({
            where: { curso: participante },
          });
          const totalPagos = pagos.length;
          const totalPagado = pagos.reduce((acc, pago) => acc + pago.monto, 0);
          return {
            ...participante,
            totalPagos,
            totalPagado,
          };
        }),
      );

      return {
        data: pagosParticipantes,
        total,
        page,
        last_page: Math.ceil(total / size),
      };
    } catch (error) {
      this.handleException(error);
    }
  }

  async update(id: number, updateCursoDto: UpdateCursoDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    try {
      const curso = await this.cursoRepository.preload({
        id,
        ...updateCursoDto,
      });
      if (!curso) {
        throw new BadRequestException('Curso no encontrado');
      }
      await queryRunner.connect();
      await queryRunner.startTransaction();
      await queryRunner.manager.save(curso);
      await queryRunner.commitTransaction();
      return curso;
    } catch (error) {
      this.handleException(error);
    } finally {
      queryRunner.release();
    }
  }

  remove(id: number) {
    try {
      const curso = this.cursoRepository.findOneBy({ id });
      if (!curso) {
        throw new BadRequestException('Curso no encontrado');
      }
      this.cursoRepository.delete({ id });
      return { message: `Curso #${id} eliminado` };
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
