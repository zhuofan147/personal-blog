"use client";

import { Node as TiptapNode, mergeAttributes } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Typography from "@tiptap/extension-typography";
import { EditorContent, type Editor, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading1,
  Heading2,
  ImageIcon,
  Italic,
  LinkIcon,
  List,
  ListOrdered,
  Save,
  Video,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import type { BlogPost } from "@/lib/posts";

type UploadResponse = {
  url: string;
  type: "image" | "video";
};

const VideoNode = TiptapNode.create({
  name: "video",
  group: "block",
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: null },
    };
  },

  parseHTML() {
    return [{ tag: "video[src]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "video",
      mergeAttributes(HTMLAttributes, {
        controls: "true",
        preload: "metadata",
      }),
    ];
  },
});

function ToolbarButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-10 w-10 place-items-center rounded-md border text-sm transition ${
        active
          ? "border-accent bg-accent text-ink"
          : "border-white/10 bg-white/[0.045] text-white hover:border-white/30 hover:bg-white/10"
      } disabled:cursor-not-allowed disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || "Upload failed");
  }

  return response.json();
}

function insertMedia(editor: Editor, upload: UploadResponse) {
  if (upload.type === "video") {
    editor
      .chain()
      .focus()
      .insertContent({ type: "video", attrs: { src: upload.url } })
      .run();
    return;
  }

  editor.chain().focus().setImage({ src: upload.url }).run();
}

export function PostEditor({ post }: { post?: BlogPost }) {
  const router = useRouter();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(post?.title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [coverImage, setCoverImage] = useState(post?.coverImage ?? "");
  const [status, setStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleFiles(editor: Editor, files: FileList | File[]) {
    const mediaFiles = Array.from(files).filter(
      (file) => file.type.startsWith("image/") || file.type.startsWith("video/"),
    );

    if (!mediaFiles.length) {
      return false;
    }

    setStatus("正在上传媒体...");
    try {
      for (const file of mediaFiles) {
        const upload = await uploadFile(file);
        insertMedia(editor, upload);
        if (!coverImage && upload.type === "image") {
          setCoverImage(upload.url);
        }
      }
      setStatus("上传成功");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "上传失败");
    }

    return true;
  }

  const editor = useEditor({
    extensions: [
      StarterKit,
      Typography,
      Image.configure({
        allowBase64: false,
        HTMLAttributes: { loading: "lazy" },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      Placeholder.configure({
        placeholder:
          "开始写作吧。可以粘贴图片、拖入视频，或用工具栏排版。",
      }),
      VideoNode,
    ],
    content: post?.content ?? "",
    editorProps: {
      attributes: {
        class:
          "rich-content rounded-lg border border-white/10 bg-ink/70 p-5 text-base shadow-2xl",
      },
      handleDrop: (view, event) => {
        if (!event.dataTransfer?.files?.length || !editor) {
          return false;
        }
        event.preventDefault();
        void handleFiles(editor, event.dataTransfer.files);
        return true;
      },
      handlePaste: (view, event) => {
        if (!event.clipboardData?.files?.length || !editor) {
          return false;
        }
        void handleFiles(editor, event.clipboardData.files);
        return true;
      },
    },
    immediatelyRender: false,
  });

  async function chooseFiles(files: FileList | null) {
    if (!files || !editor) {
      return;
    }
    await handleFiles(editor, files);
  }

  function setLink() {
    if (!editor) {
      return;
    }

    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("粘贴链接地址", previous ?? "https://");

    if (url === null) {
      return;
    }

    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  async function savePost() {
    if (!editor) {
      return;
    }

    setIsSaving(true);
    setStatus("保存中...");

    const response = await fetch(post ? `/api/posts/${post.id}` : "/api/posts", {
      method: post ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        excerpt,
        coverImage,
        content: editor.getHTML(),
      }),
    });

    if (!response.ok) {
      setIsSaving(false);
      setStatus("保存失败");
      return;
    }

    const saved = (await response.json()) as BlogPost;
    router.push(`/posts/${saved.id}`);
    router.refresh();
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0">
        <div className="mb-4 grid gap-3">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="文章标题"
            className="w-full rounded-lg border border-white/10 bg-white/[0.055] px-4 py-4 text-3xl font-black text-white outline-none transition placeholder:text-white/30 focus:border-accent"
          />
          <textarea
            value={excerpt}
            onChange={(event) => setExcerpt(event.target.value)}
            placeholder="简短摘要，会显示在首页"
            rows={3}
            className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.055] px-4 py-3 text-sm leading-6 text-slate-200 outline-none transition placeholder:text-white/30 focus:border-accent"
          />
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-panel/80 p-2">
          <ToolbarButton
            label="加粗"
            active={editor?.isActive("bold")}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold size={18} />
          </ToolbarButton>
          <ToolbarButton
            label="斜体"
            active={editor?.isActive("italic")}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic size={18} />
          </ToolbarButton>
          <ToolbarButton
            label="一级标题"
            active={editor?.isActive("heading", { level: 1 })}
            disabled={!editor}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            <Heading1 size={18} />
          </ToolbarButton>
          <ToolbarButton
            label="二级标题"
            active={editor?.isActive("heading", { level: 2 })}
            disabled={!editor}
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 size={18} />
          </ToolbarButton>
          <ToolbarButton
            label="无序列表"
            active={editor?.isActive("bulletList")}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List size={18} />
          </ToolbarButton>
          <ToolbarButton
            label="有序列表"
            active={editor?.isActive("orderedList")}
            disabled={!editor}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered size={18} />
          </ToolbarButton>
          <ToolbarButton label="插入链接" disabled={!editor} onClick={setLink}>
            <LinkIcon size={18} />
          </ToolbarButton>
          <ToolbarButton
            label="上传图片"
            disabled={!editor}
            onClick={() => imageInputRef.current?.click()}
          >
            <ImageIcon size={18} />
          </ToolbarButton>
          <ToolbarButton
            label="上传视频"
            disabled={!editor}
            onClick={() => videoInputRef.current?.click()}
          >
            <Video size={18} />
          </ToolbarButton>
          <input
            ref={imageInputRef}
            className="hidden"
            type="file"
            accept="image/*"
            multiple
            onChange={(event) => void chooseFiles(event.target.files)}
          />
          <input
            ref={videoInputRef}
            className="hidden"
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            multiple
            onChange={(event) => void chooseFiles(event.target.files)}
          />
        </div>

        <EditorContent editor={editor} />
      </div>

      <aside className="h-fit rounded-lg border border-white/10 bg-white/[0.045] p-5">
        <label className="text-xs font-bold uppercase tracking-[0.18em] text-white/50">
          封面图片链接
        </label>
        <input
          value={coverImage}
          onChange={(event) => setCoverImage(event.target.value)}
          placeholder="/uploads/image.png"
          className="mt-2 w-full rounded-md border border-white/10 bg-ink px-3 py-2 text-sm text-white outline-none focus:border-accent"
        />
        {coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImage}
            alt=""
            className="mt-4 aspect-video w-full rounded-md border border-white/10 object-cover"
          />
        ) : null}
        <button
          type="button"
          onClick={savePost}
          disabled={!editor || isSaving}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-sm font-black text-ink transition hover:bg-mint disabled:opacity-60"
        >
          <Save size={17} />
          {isSaving ? "保存中" : "保存文章"}
        </button>
        <p className="mt-3 min-h-6 text-sm text-slate-400">{status}</p>
      </aside>
    </section>
  );
}
