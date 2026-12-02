export class PostPublishedEvent {
  constructor(
    public readonly postId: number,
    public readonly title: string,
    public readonly authorId: number,
  ) {}
}