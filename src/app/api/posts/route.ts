import { NextResponse } from "next/server";
import { createPost, getPosts } from "@/lib/posts";

export async function GET() {
  return NextResponse.json(await getPosts());
}

export async function POST(request: Request) {
  const input = await request.json();
  const post = await createPost(input);
  return NextResponse.json(post, { status: 201 });
}
