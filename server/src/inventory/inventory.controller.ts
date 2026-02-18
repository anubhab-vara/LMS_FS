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
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { CreateBookCopyDto, UpdateBookCopyDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { BookCopyStatus, Role } from 'generated/prisma/client';

@ApiTags('inventory')
@ApiBearerAuth('JWT-auth')
@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  create(@Body() createBookCopyDto: CreateBookCopyDto) {
    return this.inventoryService.create(createBookCopyDto);
  }

  @Post('bulk/:bookId')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  createMultiple(
    @Param('bookId', ParseUUIDPipe) bookId: string,
    @Query('count', ParseIntPipe) count: number,
  ) {
    return this.inventoryService.createMultiple(bookId, count);
  }

  @Get()
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  findAll(
    @Query('bookId') bookId?: string,
    @Query('status') status?: BookCopyStatus,
  ) {
    return this.inventoryService.findAll(bookId, status);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBookCopyDto: UpdateBookCopyDto,
  ) {
    return this.inventoryService.update(id, updateBookCopyDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.inventoryService.remove(id);
  }
}
