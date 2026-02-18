import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto, UpdateUserDto } from './dto';
import * as bcrypt from 'bcrypt';
import { USER_PUBLIC_SELECT } from 'src/common/constants/select-fields.constants';
import { Role } from 'generated/prisma/enums';
import { UserUpdateInput } from 'generated/prisma/models';
import { Prisma } from 'generated/prisma/client';

@Injectable()
export class UsersService {
  private readonly SALT_ROUNDS = 10;

  constructor(private readonly prisma: PrismaService) {}

  async create(
    dto: CreateUserDto,
  ): Promise<Prisma.UserGetPayload<{ select: typeof USER_PUBLIC_SELECT }>> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered.');
    }

    const hashedPassword = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    if (!hashedPassword) {
      throw new BadRequestException('failed to created hash');
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.name,
        password: hashedPassword,
        role: dto.role,
      },
      select: USER_PUBLIC_SELECT,
    });

    return user;
  }

  async findAll(
    role?: Role,
  ): Promise<Prisma.UserGetPayload<{ select: typeof USER_PUBLIC_SELECT }>[]> {
    return this.prisma.user.findMany({
      where: role ? { role } : undefined,
      select: USER_PUBLIC_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(
    id: string,
  ): Promise<Prisma.UserGetPayload<{ select: typeof USER_PUBLIC_SELECT }>> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: USER_PUBLIC_SELECT,
    });

    if (!user) throw new NotFoundException(`User with id ${id} not found.`);

    return user;
  }

  async update(
    id: string,
    dto: UpdateUserDto,
  ): Promise<Prisma.UserGetPayload<{ select: typeof USER_PUBLIC_SELECT }>> {
    await this.findOne(id);

    if (dto.email) {
      const existingUser = await this.prisma.user.findFirst({
        where: { email: dto.email, id: { not: id } },
      });

      if (existingUser) {
        throw new ConflictException('Email already registered.');
      }
    }

    const data: Pick<UserUpdateInput, 'email' | 'name' | 'password' | 'role'> =
      {
        ...dto,
      };

    if (dto.password) {
      data.password = await bcrypt.hash(dto.password, this.SALT_ROUNDS);
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: USER_PUBLIC_SELECT,
    });
  }

  async remove(id: string): Promise<{ message: string }> {
    this.findOne(id);

    await this.prisma.user.delete({
      where: { id },
    });

    return { message: 'User deleted successfully.' };
  }
}
