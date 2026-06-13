import Link from "next/link";
import { notFound } from "next/navigation";
import { DeletePostButton } from "@/components/DeletePostButton";
import { getPost, getPosts } from "@/lib/posts";

type Props = {
  params: Promise<{ id: string }>;
};

const formatter = new Intl.DateTimeFormat("zh-CN", {
  month: "long",
  day: "numeric",
  year: "numeric",
});

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((post) => ({ id: post.id }));
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const post = await getPost(id);

  if (!post) {
    notFound();
  }

  return (
    <article>
      <header className="border-b border-white/10">
        <div className="mx-auto max-w-4xl px-5 py-10 md:py-16">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/posts/${post.id}/edit`}
              className="rounded-md border border-white/10 px-4 py-2 text-sm font-bold text-white transition hover:border-accent hover:text-accent"
            >
              编辑
            </Link>
            <DeletePostButton id={post.id} />
          </div>
          <time className="text-sm font-bold uppercase tracking-[0.22em] text-accent/75">
            {formatter.format(new Date(post.updatedAt))}
          </time>
          <h1 className="mt-5 text-5xl font-black leading-[1.04] text-white md:text-7xl">
            {post.title}
          </h1>
          <p className="mt-5 text-xl leading-8 text-slate-300">
            {post.excerpt}
          </p>
        </div>
        {post.coverImage ? (
          <div className="mx-auto max-w-6xl px-5 pb-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt=""
              className="max-h-[34rem] w-full rounded-lg border border-white/10 object-cover"
            />
          </div>
        ) : null}
      </header>
      <div
        className="rich-content mx-auto max-w-3xl px-5 py-10 text-lg"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </article>
  );
}
