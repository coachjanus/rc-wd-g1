import express from 'express';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';


const app = express();
const PORT = 3000;

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'db.json');

// Черга для безпечного послідовного запису у файл
let writeQueue = Promise.resolve();
async function readPosts() {
    const raw = await readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw).posts;
}
function savePosts(posts) {
    writeQueue = writeQueue.then(() =>
        writeFile(DB_PATH, JSON.stringify({ posts }, null, 2), 'utf-8')
    );
    return writeQueue;
}

app.use(express.json());
// 1. Отримати всі пости (з фільтрацією за ?category=...)
app.get('/api/posts', async (req, res) => {
    const posts = await readPosts();
    const { category } = req.query;
    if (category) {
        const filtered = posts.filter(
            (p) => p.category.toLowerCase() === String(category).toLowerCase()
        );
        return res.json(filtered);
    }
    res.json(posts);
});
// 2. Отримати один пост за ID
app.get('/api/posts/:id', async (req, res) => {
    const posts = await readPosts();
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) {
        return res.status(404).json({ message: 'Пост не знайдено' });
    }
    res.json(post);
});

// 3. Поставити лайк і зберегти у db.json
app.post('/api/posts/:id/like', async (req, res) => {
    const posts = await readPosts();
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) {
        return res.status(404).json({ message: 'Пост не знайдено' });
    }
    if (!post.isLiked) {
        post.likesCount +=
            1;
        post.isLiked = true;
        await savePosts(posts);
    }
    res.json({ likesCount: post.likesCount, isLiked: post.isLiked });
});

// 4. Зняти лайк і зберегти у db.json
app.delete('/api/posts/:id/like', async (req, res) => {
    const posts = await readPosts();
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) {
        return res.status(404).json({ message: 'Пост не знайдено' });
    }
    if (post.isLiked) {
        post.likesCount = Math.max(
            0, post.likesCount -
        1);
        post.isLiked = false;
        await savePosts(posts);
    }
    res.json({ likesCount: post.likesCount, isLiked: post.isLiked });
});


app.listen(PORT, () => {
    console.log(`API сервер запущено на http://localhost:${PORT} (база: db.json)`);
});