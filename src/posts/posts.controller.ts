import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { PostsService } from './posts.service.js';
import { CreatePostDto } from './dto/create-posts.dto.js';
import { QueryPostsDto } from './dto/query-posts.dto.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.quard.js';
import { CurrentUser,type JwtPayload } from '../auth/current-user.decorator.js';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
@ApiBearerAuth()
@UseGuards(AuthGuard)
create(@Body() dto: CreatePostDto, @CurrentUser() user: JwtPayload) {
  return this.postsService.create(dto, user.sub);
}

  @Get()
  @UseInterceptors(CacheInterceptor)
@CacheTTL(10000)
  findAll(@Query() query: QueryPostsDto) {
    return this.postsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOne(id);
  }

  @Patch(':id/publish')
@ApiBearerAuth()
@UseGuards(AuthGuard)
publish(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtPayload) {
  return this.postsService.publish(id, user.sub);
}
}
