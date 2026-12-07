// Файл із моделлю та тестовими даними (mock-posts.ts)
// src/app/features/blog/core/models/mock-posts.ts
// Винесіть масив даних в окремий файл, щоб не засмічувати код сервісу.

export interface Post {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  content: string;
  date: Date;
  author: string;
  imageUrl?: string;
  likesCount: number;
}

export const MOCK_POSTS: Post[] = [
  {
    id: 1,
    title: 'Початок роботи з Angular Signals',
    excerpt: 'Дізнайтеся, як сигнали змінюють підхід до реактивності у сучасних вебдодатках.',
    category: 'Angular',
    content: 'Повний текст статті про те, як працюють signal(), computed() та effect()...',
    date: new Date('2026-11-15T10:30:00'),
    author: "Hohn Doe",
    imageUrl: 'https://picsum.photos',
    likesCount: 12
  },
  {
    id: 2,
    title: 'Архітектура сервісів та Dependency Injection',
    excerpt: 'Як правильно організувати бізнес-логіку та інʼєкцію залежностей через inject().',
    category: 'Архітектура',
    content: 'Детальний розбір патерну Dependency Injection, ієрархії інжекторів та scope...',
    date: new Date('2026-11-18T14:15:00'),
    author: "Hohn Doe",
    imageUrl: 'https://picsum.photos',
    likesCount: 1
  },
  {
    id: 3,
    title: 'Створення кастомних директив у Angular',
    excerpt: 'Практичний посібник зі створення hostDirectives та ефектів взаємодії з DOM.',
    category: 'UI/UX',
    content: 'Розглядаємо композицію директив, прокидання інпутів та роботу з Renderer2...',
    date: new Date('2026-11-21T09:00:00'),
    author: "Hohn Doe",
    // imageUrl навмисно пропущено, оскільки поле необовʼязкове (?)
    likesCount: 2
  }
];