import Link from "next/link";
import type { BlogPost } from "@/lib/posts";

const formatter = new Intl.DateTimeFormat("zh-CN", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function PostCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/posts/${post.id}`}
      className="group flex min-h-80 flex-col overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] transition hover:-translate-y-1 hover:border-accent/60 hover:bg-white/[0.07] hover:shadow-glow"
    >
      <div className="h-40 border-b border-white/10 bg-gradient-to-br from-sky-300/18 via-emerald-300/10 to-rose-300/16">
        {post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverImage}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-end p-5 text-xs font-bold uppercase tracking-[0.18em] text-white/46">
            随笔
          </div>
        )}
      </div>
      <article className="flex flex-1 flex-col p-5">
        <time className="text-xs font-medium uppercase tracking-[0.18em] text-accent/75">
          {formatter.format(new Date(post.updatedAt))}
        </time>
        <h2 className="mt-3 text-2xl font-black leading-tight text-white">
          {post.title}
        </h2>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-300">
          {post.excerpt}
        </p>
        <span className="mt-auto pt-6 text-sm font-bold text-white/72 transition group-hover:text-accent">
          阅读全文
        </span>
      </article>
    </Link>
  );
}
