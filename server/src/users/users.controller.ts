import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { type AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { Prisma, Role } from 'generated/prisma/client';
import { USER_PUBLIC_SELECT } from 'src/common/constants/select-fields.constants';

@ApiTags('users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  async getMe(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Prisma.UserGetPayload<{ select: typeof USER_PUBLIC_SELECT }>> {
    return this.usersService.findOne(user.id);
  }

  @Post()
  @Roles(Role.ADMIN)
  create(
    @Body() createUserDto: CreateUserDto,
  ): Promise<Prisma.UserGetPayload<{ select: typeof USER_PUBLIC_SELECT }>> {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiQuery({
    name: 'role',
    required: false,
    enum: ['ADMIN', 'LIBRARIAN', 'STUDENT'],
  })
  findAll(@Query('role') role?: Role) {
    return this.usersService.findAll(role);
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Prisma.UserGetPayload<{ select: typeof USER_PUBLIC_SELECT }>> {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<Prisma.UserGetPayload<{ select: typeof USER_PUBLIC_SELECT }>> {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    return this.usersService.remove(id);
  }
}
