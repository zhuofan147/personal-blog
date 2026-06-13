import Link from "next/link";
import { PenLine } from "lucide-react";
import { PostCard } from "@/components/PostCard";
import { getPosts } from "@/lib/posts";

export default async function Home() {
  const posts = await getPosts();

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <section className="mb-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent/75">
            个人博客
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-black leading-[1.02] text-white md:text-7xl">
            记录想法、随笔、影像与灵感。
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            基于 Next.js + TipTap 打造的本地优先创作空间。
          </p>
        </div>
        <Link
          href="/posts/new"
          className="inline-flex w-fit items-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-black text-ink transition hover:bg-mint"
        >
          <PenLine size={18} />
          写文章
        </Link>
      </section>

      {posts.length ? (
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </section>
      ) : (
        <section className="rounded-lg border border-dashed border-white/15 bg-white/[0.035] p-10 text-center">
          <h2 className="text-2xl font-black text-white">还没有文章</h2>
          <p className="mt-3 text-slate-300">
            写下第一篇文章，它会出现在这里。
          </p>
        </section>
      )}
    </div>
  );
}
