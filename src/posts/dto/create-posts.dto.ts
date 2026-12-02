import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePostDto {
   @ApiProperty({ example: 'My first post' })
  @IsString()
  @IsNotEmpty()
  title: string;

   @ApiPropertyOptional({ example: 'Hello Prisma' })
  @IsOptional()
  @IsString()
  content?: string;

  // @ApiProperty({ example: 1, description: 'ID of the user writing the post' })
  // @IsNumber()
  // authorId: number;
}
