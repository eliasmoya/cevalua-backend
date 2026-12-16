import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { Permission, PermissionModules } from './entities/permission.entity';
import { ModulePermission } from '../modules/entities/module.entity';
import { User } from '../auth/entities/user.entity';
import { PaginationDto } from 'src/common/dtos/pagination.dto';

@Injectable()
export class PermissionsService {
  private readonly logger = new Logger('PermissionsService');

  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
    @InjectRepository(PermissionModules)
    private readonly permissionModulesRepository: Repository<PermissionModules>,
    @InjectRepository(ModulePermission)
    private moduleRepository: Repository<ModulePermission>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  async createPermission(
    createPermissionDto: CreatePermissionDto,
  ): Promise<Permission> {
    try {
      const permission = this.permissionRepository.create({
        name: createPermissionDto.name,
      });
      await this.permissionRepository.save(permission);

      for (const moduleDto of createPermissionDto.permissionModules) {
        const modulePermission = await this.moduleRepository.findOne({
          where: { name: moduleDto.name },
        });
        if (modulePermission) {
          const permissionModule = this.permissionModulesRepository.create({
            permission: permission,
            module: modulePermission,
            read: moduleDto.read,
            write: moduleDto.write,
            update: moduleDto.update,
            delete: moduleDto.delete,
          });
          await this.permissionModulesRepository.save(permissionModule);
        } else {
          throw new BadRequestException(
            `Module ${moduleDto.name} does not exist`,
          );
        }
      }

      return await this.permissionRepository.findOne({
        where: { id: permission.id },
        relations: ['permissionModules'],
      });
    } catch (error) {
      this.handleException(error);
    }
  }

  async findAllPermissions(paginationDto: PaginationDto) {
    try {
      const { size = 10, page = 1, filter, sort } = paginationDto;
      const query = this.permissionRepository.createQueryBuilder('Permission');

      if (sort) {
        sort.forEach((sortDto) => {
          const order = sortDto.dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
          query.addOrderBy(`Permission.${sortDto.field}`, order);
        });
      }

      if (filter) {
        filter.forEach((filterDto) => {
          const field = `Permission.${filterDto.field}`;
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

      const [products, total] = await query.getManyAndCount();

      return {
        data: products,
        total,
        page,
        last_page: Math.ceil(total / size),
      };
    } catch (error) {
      this.handleException(error);
    }
  }

  async findOnePermission(id: string): Promise<Permission> {
    try {
      const permission = await this.permissionRepository.findOneBy({ id });

      if (!permission) {
        throw new BadRequestException(`Permission ${id} does not exist`);
      }

      return permission;
    } catch (error) {
      this.handleException(error);
    }
  }

  async removePermission(id: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const permission = await queryRunner.manager.findOneBy(Permission, {
        id,
      });

      if (!permission) {
        throw new Error(`Permission with id ${id} does not exist`);
      }

      const usersWithPermission = await queryRunner.manager.find(User, {
        where: {
          permissions: {
            id: id,
          },
        },
      });

      if (usersWithPermission.length > 0) {
        throw new BadRequestException(
          `Permission ${id} is being used by users and cannot be deleted`,
        );
      }

      await queryRunner.manager.delete(PermissionModules, {
        permission: { id },
      });

      await queryRunner.manager.delete(Permission, { id });

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.handleException(error);
    } finally {
      await queryRunner.release();
    }
  }

  async updatePermission(id: string, updatePermissionDto: UpdatePermissionDto) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { permissionModules, ...permissionDetails } = updatePermissionDto;
      const permission = await queryRunner.manager.preload(Permission, {
        id,
        ...permissionDetails,
      });
      if (!permission) {
        throw new BadRequestException(`Permission ${id} does not exist`);
      }

      if (permissionModules) {
        await queryRunner.manager.delete(PermissionModules, {
          permission: { id },
        });
        for (const moduleDto of permissionModules) {
          const modulePermission = await this.moduleRepository.findOne({
            where: { name: moduleDto.name },
          });
          if (modulePermission) {
            const permissionModule = this.permissionModulesRepository.create({
              permission: permission,
              module: modulePermission,
              read: moduleDto.read,
              write: moduleDto.write,
              update: moduleDto.update,
              delete: moduleDto.delete,
            });
            await queryRunner.manager.save(permissionModule);
          } else {
            throw new BadRequestException(
              `Module ${moduleDto.name} does not exist`,
            );
          }
        }
      }

      await queryRunner.manager.save(permission);
      await queryRunner.commitTransaction();

      return await queryRunner.manager.findOne(Permission, {
        where: { id: permission.id },
        relations: ['permissionModules'],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.handleException(error);
    } finally {
      await queryRunner.release();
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
