import { PostEditor } from "@/components/PostEditor";

export default function NewPostPage() {
  return (
    <div>
      <div className="mx-auto max-w-7xl px-5 pt-8">
        <p className="text-sm font-bold uppercase tracking-[0.22em] text-accent/75">
          创作
        </p>
        <h1 className="mt-3 text-4xl font-black text-white">写新文章</h1>
      </div>
      <PostEditor />
    </div>
  );
}
