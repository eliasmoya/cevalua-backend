import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { CreateExameneDto } from './dto/create-examene.dto';
import { UpdateExameneDto } from './dto/update-examene.dto';
import { PaginationDto } from '../common/dtos/pagination.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Examenes } from './entities/examene.entity';
import { DataSource, Repository } from 'typeorm';
import { ExamenParticipante, PagoExamen, cursoParticipante } from '../participantes/entities/participante.entity';

@Injectable()
export class ExamenesService {
  private readonly logger = new Logger('ExamenService');

  constructor(
    @InjectRepository(Examenes)
    private readonly examenRepository: Repository<Examenes>,
    @InjectRepository(ExamenParticipante)
    private readonly cursoParticipanteRepository: Repository<ExamenParticipante>,
    @InjectRepository(PagoExamen)
    private readonly pagoCursoRepository: Repository<PagoExamen>,
    @InjectRepository(cursoParticipante)
    private readonly cursoRepository: Repository<cursoParticipante>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createExameneDto: CreateExameneDto) {
    try {
      const examen = this.examenRepository.create(createExameneDto);
      await this.examenRepository.save(examen);
      return examen;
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
      query.where('cursoParticipante.examen.id = :id', { id });
      query.andWhere(
        'cursoParticipante.statusApprove= :statusApprove',
        { statusApprove: 'Sin Presentar' },
      );
      query.leftJoinAndSelect('cursoParticipante.participante', 'participante');

      if (sort) {
        sort.forEach((sortDto) => {
          const order = sortDto.dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
          query.addOrderBy(`cursoParticipante.${sortDto.field}`, order);
        });
      }

      if (filter) {
        filter.forEach((filterDto) => {
          const field = `cursoParticipante.${filterDto.field}`;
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
            where: { examen: participante },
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

  async deleteParticipante(id: number) {
    try {
      const participante = this.cursoParticipanteRepository.findOne({
        where: { id },
      });
      if (!participante) {
        throw new BadRequestException('Participante no encontrado');
      }
      this.cursoParticipanteRepository.delete({ id });
      return { message: `Participante #${id} eliminado` };
    } catch (error) {
      this.handleException(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    try {
      const { size, page, filter, sort } = paginationDto;
      const query = this.examenRepository.createQueryBuilder('examen');
      query.leftJoinAndSelect('examen.curso', 'curso');

      if (sort) {
        sort.forEach((sortDto) => {
          const order = sortDto.dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
          query.addOrderBy(`examen.${sortDto.field}`, order);
        });
      }

      if (filter) {
        filter.forEach((filterDto) => {
          const field = `examen.${filterDto.field}`;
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

      const [examenes, total] = await query.getManyAndCount();

      const cursoParticipante = await Promise.all(
        examenes.map(async (curso) => {
          const participantes = await this.cursoParticipanteRepository.find({
            where: { examen: curso },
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

  async findAllUsersByExamenes(curso: number) {
    console.log(curso);
    try {
      const query = this.cursoRepository.createQueryBuilder(
        'cursoParticipante',
      );
      query.where('cursoParticipante.curso.id = :curso', { curso });
      query.leftJoinAndSelect('cursoParticipante.participante', 'participante');
      const participantes = await query.getMany();
      return participantes;
    } catch (error) {
      this.handleException(error);
    }
  }

  findOne(id: number) {
    try {
      const examen = this.examenRepository.findOne({
        where: { id },
        relations: ['curso'],
      });
      if (!examen) {
        throw new BadRequestException('Examen no encontrado');
      }
      return examen;
    } catch (error) {
      this.handleException(error);
    }
  }

  async update(id: number, updateExameneDto: UpdateExameneDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    try {
      const examen = await this.examenRepository.preload({
        id,
        ...updateExameneDto,
      });
      if (!examen) {
        throw new BadRequestException('Examen no encontrado');
      }
      await queryRunner.connect();
      await queryRunner.startTransaction();
      await queryRunner.manager.save(examen);
      await queryRunner.commitTransaction();
      return examen;
    } catch (error) {
      this.handleException(error);
    } finally {
      queryRunner.release();
    }
  }

  remove(id: number) {
    try {
      const examen = this.examenRepository.findOneBy({ id });
      if (!examen) {
        throw new BadRequestException('Examen no encontrado');
      }
      this.examenRepository.delete({ id });
      return { message: `Examen #${id} eliminado` };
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
