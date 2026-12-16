import { Controller, Get, Post, Body, Patch, Param, Delete, SetMetadata, Req, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { PaginationDto } from 'src/common/dtos/pagination.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @SetMetadata('isPublic', true)
  createUser(@Body() createUserDto: CreateUserDto) {
    return this.authService.create(createUserDto);
  }

  @Patch(':id')
  updateUser(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.authService.updateUser(id, updateUserDto);
  }

  @Delete(':id')
  deleteUser(@Param('id') id: string) {
    return this.authService.deleteUser(id);
  }

  @Get()
  findAllUsers(@Query() paginationDto: PaginationDto) {
    return this.authService.findAllUsers(paginationDto);
  }

  @Get(':id')
  findOneUser(@Param('id') id: string) {
    return this.authService.findOneUser(id);
  }

  @Post('current')
  currentUser(@Req() req: any) {
    const user = req.user;
    return this.authService.currentUser(user);
  }

  @Post('signin')
  @SetMetadata('isPublic', true)
  login(@Body() createUserDto: LoginUserDto) {
    return this.authService.login(createUserDto);
  }
}
