import express from 'express';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import cors from 'cors';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 3000;

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'db.json');

const ACCESS_SECRET = process.env.ACCESS_SECRET || 'super-secret-access-key-123';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'super-secret-refresh-key-456';

app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

const ALLOWED_ROLES = ['user', 'author', 'admin'];

const DEFAULT_USERS = [
  { id: '1', name: 'Адмін', email: 'admin@test.com', password: 'password123', role: 'admin' },
  { id: '2', name: 'Автор', email: 'author@test.com', password: 'password123', role: 'author' },
  { id: '3', name: 'Юзер', email: 'user@test.com', password: 'password123', role: 'user' }
];

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Недостатньо прав доступу' });
    }
    next();
  };
}

function generateTokens(user) {
  const payload = { id: user.id, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user.id }, REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}

function toPublicUser(user) {
  const { password: _, ...userData } = user;
  return userData;
}

let writeQueue = Promise.resolve();

async function readDb() {
  try {
    const raw = await readFile(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      ...parsed,
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      users: Array.isArray(parsed.users) ? parsed.users : [...DEFAULT_USERS]
    };
  } catch {
    return { posts: [], users: [...DEFAULT_USERS] };
  }
}

function updateDb(updater) {
  const task = writeQueue.then(async () => {
    const db = await readDb();
    const result = updater(db);
    await writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
    return result;
  });
  writeQueue = task.then(
    () => undefined,
    () => undefined
  );
  return task;
}

app.get('/api/posts', async (req, res) => {
  const { posts } = await readDb();
  const { category } = req.query;
  if (category) {
    return res.json(
      posts.filter((p) => p.category.toLowerCase() === String(category).toLowerCase())
    );
  }
  return res.json(posts);
});

app.get('/api/posts/:id', async (req, res) => {
  const { posts } = await readDb();
  const post = posts.find((p) => p.id === Number(req.params.id));
  if (!post) {
    return res.status(404).json({ message: 'Пост не знайдено' });
  }
  return res.json(post);
});

app.post('/api/posts/:id/like', async (req, res) => {
  const result = await updateDb((db) => {
    const post = db.posts.find((p) => p.id === Number(req.params.id));
    if (!post) return null;
    if (!post.isLiked) {
      post.likesCount += 1;
      post.isLiked = true;
    }
    return { likesCount: post.likesCount, isLiked: post.isLiked };
  });
  if (!result) return res.status(404).json({ message: 'Пост не знайдено' });
  return res.json(result);
});

app.delete('/api/posts/:id/like', async (req, res) => {
  const result = await updateDb((db) => {
    const post = db.posts.find((p) => p.id === Number(req.params.id));
    if (!post) return null;
    if (post.isLiked) {
      post.likesCount = Math.max(0, post.likesCount - 1);
      post.isLiked = false;
    }
    return { likesCount: post.likesCount, isLiked: post.isLiked };
  });
  if (!result) return res.status(404).json({ message: 'Пост не знайдено' });
  return res.json(result);
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  const normalizedEmail = String(email ?? '').trim().toLowerCase();

  if (String(name ?? '').trim().length < 2) {
    return res.status(400).json({ message: 'Імʼя має містити щонайменше 2 символи' });
  }
  if (!normalizedEmail || String(password ?? '').length < 6) {
    return res.status(400).json({ message: 'Некоректний email або пароль (мінімум 6 символів)' });
  }

  const created = await updateDb((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return null;
    }
    const newUser = {
      id: randomUUID(),
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
      role: 'author'
    };
    db.users.push(newUser);
    return newUser;
  });

  if (!created) {
    return res.status(409).json({ message: 'Користувач із таким email вже існує' });
  }

  const { accessToken, refreshToken } = generateTokens(created);
  return res.status(201).json({ accessToken, refreshToken, user: toPublicUser(created) });
});





app.patch('/api/admin/users/:id/role', verifyAccessToken, requireRole('admin'), async (req, res) => {
  const { role } = req.body ?? {};
  if (!ALLOWED_ROLES.includes(role)) {
    return res.status(400).json({ message: 'Некоректна роль' });
  }

  const updated = await updateDb((db) => {
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return null;
    user.role = role;
    return toPublicUser(user);
  });

  if (!updated) {
    return res.status(404).json({ message: 'Користувача не знайдено' });
  }
  return res.json(updated);
});
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const normalizedEmail = String(email ?? '').trim().toLowerCase();
  const { users } = await readDb();
  const user = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: 'Невірний email або пароль' });
  }

  const { accessToken, refreshToken } = generateTokens(user);
  return res.json({ accessToken, refreshToken, user: toPublicUser(user) });
});

app.post('/api/auth/refresh', async (req, res) => {
  const { refreshToken: incomingToken } = req.body ?? {};
  if (!incomingToken) {
    return res.status(401).json({ message: 'Refresh токен відсутній' });
  }

  try {
    const decoded = jwt.verify(incomingToken, REFRESH_SECRET);
    const { users } = await readDb();
    const user = users.find((u) => u.id === decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'Користувача не знайдено' });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    return res.json({ accessToken, refreshToken, user: toPublicUser(user) });
  } catch {
    return res.status(401).json({ message: 'Refresh токен недійсний або прострочений' });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  return res.status(200).json({ message: 'Вихід виконано успішно' });
});

function verifyAccessToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Access токен відсутній' });
  }
  try {
    req.user = jwt.verify(token, ACCESS_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Access токен прострочений' });
  }
}

// Оновити ім'я користувача
app.patch('/api/profile', verifyAccessToken, async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  if (name.length < 2) {
    return res.status(400).json({ message: 'Імʼя має містити щонайменше 2 символи' });
  }

  const updatedUser = await updateDb((db) => {
    const user = db.users.find((u) => u.id === req.user.id);
    if (!user) return null;
    user.name = name;
    return toPublicUser(user);
  });

  if (!updatedUser) {
    return res.status(404).json({ message: 'Користувача не знайдено' });
  }
  return res.json({ user: updatedUser });
});



// Змінити пароль
app.patch('/api/profile/password', verifyAccessToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
    return res.status(400).json({ message: 'Заповніть обидва поля пароля' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'Новий пароль має містити щонайменше 6 символів' });
  }

  const status = await updateDb((db) => {
    const user = db.users.find((u) => u.id === req.user.id);
    if (!user) return 'not_found';
    if (user.password !== currentPassword) return 'wrong_password';
    user.password = newPassword;
    return 'ok';
  });

  if (status === 'not_found') {
    return res.status(404).json({ message: 'Користувача не знайдено' });
  }
  if (status === 'wrong_password') {
    return res.status(400).json({ message: 'Поточний пароль вказано невірно' });
  }
  return res.json({ message: 'Пароль успішно змінено' });
});


app.get('/api/profile/data', verifyAccessToken, (req, res) => {
  return res.json({
    secretData: `Привіт, ${req.user.email}! Дані успішно отримано з реального сервера.`
  });
});



function makeSlug(text) {
  return String(text ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function makeExcerpt(excerpt, content) {
  const cleanExcerpt = String(excerpt ?? '').trim();
  if (cleanExcerpt) return cleanExcerpt.slice(0, 250);
  const cleanContent = String(content ?? '').trim();
  return cleanContent.length > 160
    ? `${cleanContent.slice(0, 157)}...`
    : cleanContent;
}



// Приклад захисту маршрутів за роллю на сервері
// app.post('/api/posts', verifyAccessToken, requireRole('author', 'admin'), async (req, res) => {
// Створення нової статті
// });
// Створення поста
app.post('/api/posts', verifyAccessToken, requireRole('author', 'admin'), async (req, res) => {
  const { title, slug, category, author, content, excerpt, imageUrl } = req.body ?? {};

  const cleanTitle = String(title ?? '').trim();
  const cleanCategory = String(category ?? '').trim();
  const cleanAuthor = String(author ?? '').trim();
  const cleanContent = String(content ?? '').trim();

  if (cleanTitle.length < 5 || cleanTitle.length > 120) {
    return res.status(400).json({ message: 'Заголовок має містити від 5 до 120 символів' });
  }
  if (!cleanCategory || cleanAuthor.length < 2 || cleanContent.length < 20) {
    return res.status(400).json({ message: 'Перевірте обовʼязкові поля публікації' });
  }

  const created = await updateDb((db) => {
    const nextId = db.posts.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
    const newPost = {
      id: nextId,
      title: cleanTitle,
      slug: String(slug ?? '').trim() || makeSlug(cleanTitle) || `post-${nextId}`,
      category: cleanCategory,
      author: cleanAuthor,
      authorId: req.user.id,
      excerpt: makeExcerpt(excerpt, cleanContent),
      imageUrl: String(imageUrl ?? '').trim() || undefined,
      content: cleanContent,
      date: new Date().toISOString(),
      likesCount: 0,
      isLiked: false,
    };
    db.posts.unshift(newPost);
    return newPost;
  });

  return res.status(201).json(created);
});

// Редагування поста (автор свого поста або admin)
app.put('/api/posts/:id', verifyAccessToken, requireRole('author', 'admin'), async (req, res) => {
  const postId = Number(req.params.id);
  const { title, slug, category, author, content, excerpt, imageUrl } = req.body ?? {};

  const result = await updateDb((db) => {
    const index = db.posts.findIndex((p) => p.id === postId);
    if (index === -1) return { status: 404 };

    const existing = db.posts[index];
    if (req.user.role !== 'admin' && existing.authorId && existing.authorId !== req.user.id) {
      return { status: 403 };
    }

    const cleanTitle = title !== undefined ? String(title).trim() : existing.title;
    const cleanContent = content !== undefined ? String(content).trim() : existing.content;

    if (cleanTitle.length < 5 || cleanTitle.length > 120 || cleanContent.length < 20) {
      return { status: 400 };
    }

    const updated = {
      ...existing,
      title: cleanTitle,
      slug: slug !== undefined ? String(slug).trim() || existing.slug : existing.slug,
      category: category !== undefined ? String(category).trim() : existing.category,
      author: author !== undefined ? String(author).trim() : existing.author,
      content: cleanContent,
      excerpt: excerpt !== undefined ? makeExcerpt(excerpt, cleanContent) : existing.excerpt,
      imageUrl: imageUrl !== undefined ? String(imageUrl).trim() || undefined : existing.imageUrl,
    };

    db.posts[index] = updated;
    return { status: 200, post: updated };
  });

  if (result.status === 404) {
    return res.status(404).json({ message: 'Пост не знайдено' });
  }
  if (result.status === 403) {
    return res.status(403).json({ message: 'Можна редагувати лише власні публікації' });
  }
  if (result.status === 400) {
    return res.status(400).json({ message: 'Некоректні дані публікації' });
  }
  return res.json(result.post);
});

// Видалення поста (автор свого поста або admin)
app.delete('/api/posts/:id', verifyAccessToken, requireRole('author', 'admin'), async (req, res) => {
  const postId = Number(req.params.id);

  const status = await updateDb((db) => {
    const index = db.posts.findIndex((p) => p.id === postId);
    if (index === -1) return 404;

    const existing = db.posts[index];
    if (req.user.role !== 'admin' && existing.authorId && existing.authorId !== req.user.id) {
      return 403;
    }

    db.posts.splice(index, 1);
    return 204;
  });

  if (status === 404) {
    return res.status(404).json({ message: 'Пост не знайдено' });
  }
  if (status === 403) {
    return res.status(403).json({ message: 'Можна видаляти лише власні публікації' });
  }
  return res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`API сервер запущено на http://localhost:${PORT} (база: db.json)`);
});
