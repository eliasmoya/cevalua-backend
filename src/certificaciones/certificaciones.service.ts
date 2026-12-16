import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { CreateCertificacioneDto, InscripcionesCertificacionDto } from './dto/create-certificacione.dto';
import { UpdateCertificacioneDto } from './dto/update-certificacione.dto';
import { PaginationDto } from '../common/dtos/pagination.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Certificaciones } from './entities/certificacione.entity';
import { DataSource, Repository } from 'typeorm';
import { CertificacionParticipante, PagoCertificacion, Participante } from '../participantes/entities/participante.entity';

@Injectable()
export class CertificacionesService {
  private readonly logger = new Logger('CertificadoService');

  constructor(
    @InjectRepository(Certificaciones)
    private readonly certificacionesRepository: Repository<Certificaciones>,
    @InjectRepository(CertificacionParticipante)
    private readonly cursoParticipanteRepository: Repository<CertificacionParticipante>,
    @InjectRepository(PagoCertificacion)
    private readonly pagoCursoRepository: Repository<PagoCertificacion>,
    @InjectRepository(Participante)
    private readonly participanteRepository: Repository<Participante>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createCertificacioneDto: CreateCertificacioneDto) {
    try {
      if(!createCertificacioneDto.cursoPasado && !createCertificacioneDto.curso){
        throw new BadRequestException('Debe enviar un curso o un curso pasado');
      }
      if(createCertificacioneDto.cursoPasado && createCertificacioneDto.curso){
        throw new BadRequestException('Debe enviar un curso o un curso pasado, no ambos');
      }
      if(createCertificacioneDto.cursoPasado && !createCertificacioneDto.curso){
        createCertificacioneDto.curso = null
      }
      const certificado = this.certificacionesRepository.create(
        createCertificacioneDto,
      );
      await this.certificacionesRepository.save(certificado);
      return certificado;
    } catch (error) {
      this.handleException(error);
    }
  }

  async inscripciones(inscripcionesCursoDto: InscripcionesCertificacionDto) {
    try {
      const certificado = await this.certificacionesRepository.findOneBy({
        id: inscripcionesCursoDto.certificado,
      });

      if (!certificado) {
        throw new BadRequestException('Curso no encontrado');
      }
      const participante = await this.participanteRepository.findOneBy({
        id: inscripcionesCursoDto.participante,
      });

      if (!participante) {
        throw new BadRequestException('Participante no encontrado');
      }

      const cursoParticipante = this.cursoParticipanteRepository.create({
        certificacion: certificado,
        participante: participante,
        precio: inscripcionesCursoDto.precio,
      });

      await this.cursoParticipanteRepository.save(cursoParticipante);

      const pagoCurso = this.pagoCursoRepository.create({
        certificacion: cursoParticipante,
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

  async findParticipantes(id: number, paginationDto: PaginationDto) {
    try {
      const { size, page, filter, sort } = paginationDto;
      const query =
        this.cursoParticipanteRepository.createQueryBuilder(
          'cursoParticipante',
        );
      query.where('cursoParticipante.certificacion.id = :id', { id });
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
            where: { certificacion: participante },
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

  async findAll(paginationDto: PaginationDto) {
    try {
      const { size, page, filter, sort } = paginationDto;
      const query =
        this.certificacionesRepository.createQueryBuilder('certificado');
      query.leftJoinAndSelect('certificado.curso', 'curso');

      if (sort) {
        sort.forEach((sortDto) => {
          const order = sortDto.dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
          query.addOrderBy(`certificado.${sortDto.field}`, order);
        });
      }

      if (filter) {
        filter.forEach((filterDto) => {
          const field = `certificado.${filterDto.field}`;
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

      const [certificados, total] = await query.getManyAndCount();

      const cursoParticipante = await Promise.all(
        certificados.map(async (curso) => {
          const participantes = await this.cursoParticipanteRepository.find({
            where: { certificacion: curso },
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

  findOne(id: number) {
    try {
      const certificado = this.certificacionesRepository.findOne({
        where: { id },
        relations: ['curso'],
      });
      if (!certificado) {
        throw new BadRequestException('Certificado no encontrado');
      }
      return certificado;
    } catch (error) {
      this.handleException(error);
    }
  }

  async update(id: number, updateCertificacioneDto: UpdateCertificacioneDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    try {
      const certificado = await this.certificacionesRepository.preload({
        id,
        ...updateCertificacioneDto,
      });
      if (!certificado) {
        throw new BadRequestException('Certificado no encontrado');
      }
      await queryRunner.connect();
      await queryRunner.startTransaction();
      await queryRunner.manager.save(certificado);
      await queryRunner.commitTransaction();
      return certificado;
    } catch (error) {
      this.handleException(error);
    } finally {
      queryRunner.release();
    }
  }

  async remove(id: number) {
    try {
      const certificado = await this.certificacionesRepository.findOneBy({ id });
      if (!certificado) {
        throw new BadRequestException('certificado no encontrado');
      }
      this.certificacionesRepository.delete({ id });
      return { message: `certificado #${id} eliminado` };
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
