import { NextResponse } from "next/server";
import { deletePost, getPost, updatePost } from "@/lib/posts";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  const post = await getPost(id);

  if (!post) {
    return NextResponse.json({ message: "Post not found" }, { status: 404 });
  }

  return NextResponse.json(post);
}

export async function PUT(request: Request, context: Context) {
  const { id } = await context.params;
  const input = await request.json();
  const post = await updatePost(id, input);

  if (!post) {
    return NextResponse.json({ message: "Post not found" }, { status: 404 });
  }

  return NextResponse.json(post);
}

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const deleted = await deletePost(id);

  if (!deleted) {
    return NextResponse.json({ message: "Post not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
