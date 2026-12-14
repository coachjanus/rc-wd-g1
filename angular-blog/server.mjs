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
// const DEFAULT_USERS = [
//   { id: '1', name: 'Адмін', email: 'admin@test.com', password: 'password123', role: 'admin' },
//   { id: '2', name: 'Юзер', email: 'user@test.com', password: 'password123', role: 'user' }
// ];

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

// Приклад захисту маршрутів за роллю на сервері
app.post('/api/posts', verifyAccessToken, requireRole('author', 'admin'), async (req, res) => {
  // Створення нової статті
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

app.get('/api/profile/data', verifyAccessToken, (req, res) => {
  return res.json({
    secretData: `Привіт, ${req.user.email}! Дані успішно отримано з реального сервера.`
  });
});

app.listen(PORT, () => {
  console.log(`API сервер запущено на http://localhost:${PORT} (база: db.json)`);
});
