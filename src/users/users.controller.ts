import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { UsersService } from './users.service.js';

import { ApiConflictResponse, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

//   @Post()
//   @ApiOperation({ summary: 'Create a user' })
// @ApiCreatedResponse({ description: 'The user was created' })
// @ApiConflictResponse({ description: 'Email already in use' })
//   create(@Body() dto: CreateUserDto) {
//     return this.usersService.create(dto);
//   }
}
