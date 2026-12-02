import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PostPublishedEvent } from '../posts/events/post-published.event.js';

@Injectable()
export class NotificationsListener {
  private readonly logger = new Logger(NotificationsListener.name);

  @OnEvent('post.published')
  handlePostPublished(event: PostPublishedEvent) {
    this.logger.log(
      `Pretend email to user ${event.authorId}: "${event.title}" is now live`,
    );
  }
}