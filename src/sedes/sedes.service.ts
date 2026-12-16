import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { CreateSedeDto } from './dto/create-sede.dto';
import { UpdateSedeDto } from './dto/update-sede.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Sede } from './entities/sede.entity';
import { PaginationDto } from '../common/dtos/pagination.dto';

@Injectable()
export class SedesService {
  private readonly logger = new Logger('SedesService');

  constructor(
    @InjectRepository(Sede)
    private readonly sedeRepository: Repository<Sede>,
    private readonly dataSource: DataSource,
  ) {}
  
  async create(createSedeDto: CreateSedeDto) {
    try {
      const sede = this.sedeRepository.create(createSedeDto);
      await this.sedeRepository.save(sede);
      return sede;
    } catch (error) {
      this.handleException(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    try {
      const { size, page, filter, sort } = paginationDto;
      const query = this.sedeRepository.createQueryBuilder('sede');
      if (sort) {
        sort.forEach((sortDto) => {
          const order = sortDto.dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
          query.addOrderBy(`sede.${sortDto.field}`, order);
        });
      }

      if (filter) {
        filter.forEach((filterDto) => {
          const field = `sede.${filterDto.field}`;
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

      if (page && size){
        query.skip((page - 1) * size).take(size);
      } else {
        query.skip(0).take(10);
      }

      const [cursos, total] = await query.getManyAndCount();

      return {
        data: cursos,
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
      const sede = this.sedeRepository.findOneBy({ id });
      if (!sede) {
        throw new BadRequestException('Sede no encontrada');
      }
      return sede;
    } catch (error) {
      this.handleException(error);
    }
  }

  async update(id: number, updateSedeDto: UpdateSedeDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    try {
      const curso = await this.sedeRepository.preload({
        id,
        ...updateSedeDto,
      });

      if (!curso) {
        throw new BadRequestException('Sede no encontrada');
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
      const curso = this.sedeRepository.findOneBy({ id });
      if (!curso) {
        throw new BadRequestException('Sede no encontrada');
      }
      this.sedeRepository.delete({ id });
      return { message: `Sede #${id} eliminada`}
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
