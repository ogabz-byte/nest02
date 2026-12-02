import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const publicUser = {
  id: true,
  email: true,
  name: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: { email: string; passwordHash: string; name?: string }) {
    try {
      return await this.prisma.user.create({ data, select: publicUser });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Email already in use');
      }
      throw e;
    }
  }

  findAll() {
    return this.prisma.user.findMany({
      select: publicUser,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { ...publicUser, posts: true },
    });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  // The only method that returns the hash, for AuthService to check logins.
  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }
}