import { notFound } from "next/navigation";
import { PostEditor } from "@/components/PostEditor";
import { getPost } from "@/lib/posts";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditPostPage({ params }: Props) {
  const { id } = await params;
  const post = await getPost(id);

  if (!post) {
    notFound();
  }

  return (
    <div>
      <div className="mx-auto max-w-7xl px-5 pt-8">
        <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent/75">
          编辑文章
        </p>
        <h1 className="mt-3 text-4xl font-black text-white">{post.title}</h1>
      </div>
      <PostEditor post={post} />
    </div>
  );
}
