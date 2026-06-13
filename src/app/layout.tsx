import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "老豆的博客",
  description: "老豆的个人博客，支持富文本编辑、贴图、上传视频。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/82 backdrop-blur-xl">
          <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <Link href="/" className="text-lg font-black tracking-normal">
              老豆的博客
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href="/posts/new"
                className="rounded-md bg-white px-4 py-2 text-sm font-bold text-ink transition hover:bg-accent"
              >
                写文章
              </Link>
            </div>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
