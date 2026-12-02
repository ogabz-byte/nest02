import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePostDto } from './dto/create-posts.dto.js';
import { Prisma } from '../generated/prisma/client.js';
import { QueryPostsDto } from './dto/query-posts.dto.js';
import type { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PostPublishedEvent } from './events/post-published.event.js';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService,
  @Inject(CACHE_MANAGER) private cache: Cache, private events: EventEmitter2) {}

  async create(dto: CreatePostDto, authorId: number) {
  try {
    return await this.prisma.post.create({ data: { ...dto, authorId } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2003') {
      throw new NotFoundException(`Author ${authorId} not found`);
    }
    throw e;
  }
}

  async findAll(query: QueryPostsDto) {
    console.log('DB query: posts list');
    const { page = 1, limit = 10, published } = query;

    const where: Prisma.PostWhereInput =
      published === undefined ? {} : { published };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        include: { author: { select: { id: true, name: true } } },
      }),
      this.prisma.post.count({ where }),
    ]);

    return {
      items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

 async findOne(id: number) {
  const key = `post:${id}`;

  const cached = await this.cache.get(key);
  if (cached) return cached;

  console.log('DB query: post', id);
  const post = await this.prisma.post.findUnique({
    where: { id },
    include: { author: { select: { id: true, name: true } } },
  });
  if (!post) throw new NotFoundException(`Post ${id} not found`);

  await this.cache.set(key, post, 30000);
  return post;
}

  async publish(id: number, userId: number) {
 try {
  const post = await this.prisma.post.update({
    where: { id, authorId: userId },
    data: { published: true },
  });
  await this.cache.del(`post:${id}`);
  this.events.emit(
    'post.published',
    new PostPublishedEvent(post.id, post.title, post.authorId)
  )
  return post;
} catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2025') {
      throw new NotFoundException(`Post ${id} not found`);
    }
    throw e;
  }
}
}
