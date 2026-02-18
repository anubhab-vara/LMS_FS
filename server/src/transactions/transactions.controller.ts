import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { IssueBookDto, ReturnBookDto, RenewBookDto } from './dto/';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/interfaces/jwt-payload.interface';
import { Role, TransactionType } from 'generated/prisma/client';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@ApiTags('transactions')
@ApiBearerAuth('JWT-auth')
@Controller('transactions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) { }

  @Post('issue')
  @Roles(Role.ADMIN, Role.LIBRARIAN, Role.STUDENT)
  issueBook(@Body() dto: IssueBookDto, @CurrentUser() user: AuthenticatedUser) {
    if (user.role === Role.STUDENT) {
      dto.userId = user.id;
    }
    return this.transactionsService.issueBook(dto);
  }

  @Post('return')
  @Roles(Role.ADMIN, Role.LIBRARIAN, Role.STUDENT)
  returnBook(@Body() dto: ReturnBookDto, @CurrentUser() user: AuthenticatedUser) {
    return this.transactionsService.returnBook(dto, user.id, user.role);
  }

  @Post('renew')
  @Roles(Role.ADMIN, Role.LIBRARIAN, Role.STUDENT)
  renewBook(@Body() dto: RenewBookDto, @CurrentUser() user: AuthenticatedUser) {
    return this.transactionsService.renewBook(dto, user.id, user.role);
  }

  @Get()
  @Roles(Role.ADMIN, Role.LIBRARIAN, Role.STUDENT)
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query('userId') userId?: string,
    @Query('bookCopyId') bookCopyId?: string,
    @Query('type') type?: TransactionType,
  ) {
    if (user.role === Role.STUDENT) {
      return this.transactionsService.findAll(user.id, bookCopyId, type);
    }
    return this.transactionsService.findAll(userId, bookCopyId, type);
  }

  @Get('overdue')
  @Roles(Role.ADMIN, Role.LIBRARIAN)
  getOverdueBooks() {
    return this.transactionsService.getOverdueBooks();
  }

  @Get('active/:userId')
  @Roles(Role.ADMIN, Role.LIBRARIAN, Role.STUDENT)
  getActiveIssues(
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    if (user.role === Role.STUDENT && user.id !== userId) {
      return this.transactionsService.getActiveIssues(user.id);
    }
    return this.transactionsService.getActiveIssues(userId);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.LIBRARIAN, Role.STUDENT)
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.transactionsService.findOne(id);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.transactionsService.remove(id);
  }
}
