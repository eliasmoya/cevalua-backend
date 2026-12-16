import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { ILike, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';
import { Permission } from '../permissions/entities/permission.entity';
import { FlatUserPermissionsDto } from './dto/flat-user-permission.dto';
import { PaginationDto } from '../common/dtos/pagination.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger('AuthService');

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      const { password, permissions, ...userDetails } = createUserDto;

      const hashedPassword = bcrypt.hashSync(password, 10);

      const permissionsId = await Promise.all(
        permissions.map(async (id) => {
          const permission = await this.permissionRepository.findOneBy({
            id,
          });

          if (!permission) {
            throw new BadRequestException(`Permission ${id} does not exist`);
          }
          return permission;
        }),
      );

      const user = this.userRepository.create({
        ...userDetails,
        password: hashedPassword,
        permissions: permissionsId,
      });

      await this.userRepository.save(user);

      delete user.password;

      return user;
    } catch (error) {
      this.handleException(error);
    }
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto) {
    try {
      const { password, permissions, ...userDetails } = updateUserDto;
      const user = await this.userRepository.findOneBy({ id });
      if (!user) {
        throw new BadRequestException(`User ${id} does not exist`);
      }
      if (password) {
        const hashedPassword = bcrypt.hashSync(password, 10);
        user.password = hashedPassword;
      }
      if (permissions) {
        const permissionsId = await Promise.all(
          permissions.map(async (id) => {
            const permission = await this.permissionRepository.findOneBy({
              id,
            });

            if (!permission) {
              throw new BadRequestException(`Permission ${id} does not exist`);
            }
            return permission;
          }),
        );
        user.permissions = permissionsId;
      }
      const data = { ...user, ...userDetails };
      await this.userRepository.save(data);
      delete user.password;
      return user;
    } catch (error) {
      this.handleException(error);
    }
  }

  async deleteUser(id: string) {
    try {
      const user = await this.userRepository.findOneBy({ id });
      if (!user) {
        throw new BadRequestException(`User ${id} does not exist`);
      }
      await this.userRepository.delete({ id });
      return 'User deleted successfully';
    } catch (error) {
      this.handleException(error);
    }
  }

  async findAllUsers(paginationDto: PaginationDto) {
    try {
      const { size, page, filter, sort } = paginationDto;

      let findOptions = {
        relations: [
          'permissions',
          'permissions.permissionModules',
          'permissions.permissionModules.module',
        ],
        skip: (page - 1) * size,
        take: size,
        order: sort
          ? sort.reduce((order, sortDto) => {
              order[`users.${sortDto.field}`] =
                sortDto.dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
              return order;
            }, {})
          : {},
        where: filter
          ? filter.map((filterDto) => {
              const value = filterDto.value;
              const numericValue = Number(value);
              if (isNaN(numericValue)) {
                return { [filterDto.field]: ILike(`%${numericValue}%`) };
              } else {
                return { [filterDto.field]: ILike(`%${value}%`) };
              }
            })
          : {},
      };

      const [users, total] = await this.userRepository.findAndCount(
        findOptions,
      );

      return {
        data: users.map((user) => this.transformUserPermissions(user)),
        total,
        page,
        last_page: Math.ceil(total / size),
      };
    } catch (error) {
      this.handleException(error);
    }
  }

  async findOneUser(userId: string): Promise<FlatUserPermissionsDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: [
        'permissions',
        'permissions.permissionModules',
        'permissions.permissionModules.module',
      ],
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return this.transformUserPermissions(user);
  }

  async login(loginUserDto: LoginUserDto) {
    try {
      const { password, username } = loginUserDto;
      const user = await this.userRepository.findOne({
        where: { username },
        select: { password: true, username: true, id: true },
      });
      if (!user) {
        throw new UnauthorizedException('Invalid username or password');
      }
      const isPasswordValid = bcrypt.compareSync(password, user.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid username or password');
      }

      const userFlat = this.transformUserPermissions(user);
      return {
        token: this.getJwtToken({
          id: user.id,
        }),
        ...userFlat,
      };
    } catch (error) {
      this.handleException(error);
    }
  }

  async forgotPassword(username: string) {
    try {
      const user = await this.userRepository.findOneBy({ username });
      if (!user) {
        throw new NotFoundException(`User with email ${username} not found`);
      }
      return 'Email sent';
    } catch (error) {
      this.handleException(error);
    }
  }

  async currentUser(userRequest: any) {
    try {
      const userId = userRequest.id;
      const user = await this.userRepository.findOneBy({ id: userId });
      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }
      return this.transformUserPermissions(user);
    } catch (error) {
      this.handleException(error);
    }
  }

  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }

  private transformUserPermissions(user: User): FlatUserPermissionsDto {
    const flatPermissions = user.permissions.map((permission) => ({
      ...permission,
      permissionModules: permission.permissionModules.map((pm) => ({
        id: pm.id,
        read: pm.read,
        write: pm.write,
        update: pm.update,
        delete: pm.delete,
        moduleId: pm.module.id.toString(),
        moduleName: pm.module.name,
      })),
    }));

    delete user.password;

    return {
      ...user,
      permissions: flatPermissions,
    };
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
