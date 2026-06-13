"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeletePostButton({ id }: { id: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function deletePost() {
    if (!confirm("Delete this post? This cannot be undone.")) {
      return;
    }

    setIsDeleting(true);
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={deletePost}
      disabled={isDeleting}
      className="inline-flex items-center gap-2 rounded-md border border-rose/30 px-4 py-2 text-sm font-bold text-rose transition hover:bg-rose/10 disabled:opacity-50"
    >
      <Trash2 size={16} />
      {isDeleting ? "Deleting" : "Delete"}
    </button>
  );
}
