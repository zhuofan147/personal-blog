import { promises as fs } from "fs";
import path from "path";

export type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  coverImage?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type PostInput = {
  title: string;
  excerpt?: string;
  coverImage?: string;
  content: string;
};

const dataDir = path.join(process.cwd(), "content", "data");
const postsPath = path.join(dataDir, "posts.json");

async function ensureStore() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(postsPath);
  } catch {
    await fs.writeFile(postsPath, "[]", "utf8");
  }
}

function slugify(value: string) {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  return base || "untitled";
}

function summarize(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

async function writePosts(posts: BlogPost[]) {
  await ensureStore();
  await fs.writeFile(postsPath, JSON.stringify(posts, null, 2), "utf8");
}

export async function getPosts() {
  await ensureStore();
  const raw = await fs.readFile(postsPath, "utf8");
  const posts = JSON.parse(raw) as BlogPost[];
  return posts.sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function getPost(id: string) {
  const posts = await getPosts();
  return posts.find((post) => post.id === id) ?? null;
}

export async function createPost(input: PostInput) {
  const posts = await getPosts();
  const now = new Date().toISOString();
  const seed = slugify(input.title);
  let id = seed;
  let suffix = 2;

  while (posts.some((post) => post.id === id)) {
    id = `${seed}-${suffix}`;
    suffix += 1;
  }

  const post: BlogPost = {
    id,
    title: input.title.trim() || "Untitled post",
    excerpt: input.excerpt?.trim() || summarize(input.content),
    coverImage: input.coverImage,
    content: input.content,
    createdAt: now,
    updatedAt: now,
  };

  await writePosts([post, ...posts]);
  return post;
}

export async function updatePost(id: string, input: PostInput) {
  const posts = await getPosts();
  const index = posts.findIndex((post) => post.id === id);

  if (index === -1) {
    return null;
  }

  const previous = posts[index];
  const updated: BlogPost = {
    ...previous,
    title: input.title.trim() || "Untitled post",
    excerpt: input.excerpt?.trim() || summarize(input.content),
    coverImage: input.coverImage,
    content: input.content,
    updatedAt: new Date().toISOString(),
  };

  posts[index] = updated;
  await writePosts(posts);
  return updated;
}

export async function deletePost(id: string) {
  const posts = await getPosts();
  const next = posts.filter((post) => post.id !== id);

  if (next.length === posts.length) {
    return false;
  }

  await writePosts(next);
  return true;
}
