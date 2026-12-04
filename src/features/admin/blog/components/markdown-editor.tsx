"use client";

import Image from "@tiptap/extension-image";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useId, useState } from "react";
import { Markdown } from "tiptap-markdown";
import { checkImage } from "@/features/admin/taxonomy/image-upload";
import { cn } from "@/lib/cn";
import { uploadBlogImage } from "../api";
import { adminBlogCopy as t } from "../copy";
import { blogErrorMessage } from "../errors";
import "@/features/blog/blog-content.css";

/** خروجی ویرایشگر همیشه مارک‌داون است، نه HTML. */
const markdownOf = (editor: Editor): string =>
  (editor.storage as unknown as { markdown: { getMarkdown: () => string } }).markdown.getMarkdown();

const SAFE_LINK = /^(https?:\/\/|\/(?!\/))/i;

type ButtonSpec = {
  label: string;
  text: string;
  active?: boolean;
  disabled?: boolean;
  run: () => void;
};

function ToolbarButton({ label, text, active, disabled, run }: ButtonSpec) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={run}
      className={cn(
        "focus-visible:outline-brand inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40",
        active ? "bg-brand text-on-brand" : "text-fg-secondary hover:bg-surface-2",
      )}
    >
      {text}
    </button>
  );
}

/**
 * ویرایشگر مارک‌داون (TipTap). مقدار اولیه فقط یک بار خوانده می‌شود؛
 * برای مقدار تازه، کامپوننت را با key دیگر بسازید. تصویر اول آپلود و بعد آدرس عمومی‌اش درج می‌شود.
 */
export function MarkdownEditor({
  initial,
  onChange,
  disabled,
}: {
  initial: string;
  onChange: (markdown: string) => void;
  disabled?: boolean;
}) {
  const fileId = useId();
  const [status, setStatus] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      Image,
      Markdown.configure({ html: false }),
    ],
    content: initial,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editable: !disabled,
    editorProps: {
      attributes: {
        dir: "auto",
        "aria-label": t.editor.label,
        class: "blog-content bg-surface-2 border-line rounded-3xl border p-5",
      },
    },
    onUpdate: ({ editor: e }) => onChange(markdownOf(e)),
  });

  if (!editor) return null;

  const chain = () => editor.chain().focus();

  function setLink() {
    const previous = (editor?.getAttributes("link").href as string | undefined) ?? "";
    const href = window.prompt(t.editor.linkPrompt, previous);
    if (href === null) return;
    const value = href.trim();
    if (!value) {
      chain().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!SAFE_LINK.test(value)) {
      setStatus(t.editor.linkInvalid);
      return;
    }
    setStatus(null);
    chain().extendMarkRange("link").setLink({ href: value }).run();
  }

  async function pickImage(file: File | null) {
    if (!file) return;
    const problem = checkImage("category", file);
    if (problem) {
      setStatus(t.api.imageProblems[problem]);
      return;
    }
    setStatus(t.editor.uploading);
    try {
      const { publicUrl } = await uploadBlogImage(file);
      chain()
        .setImage({ src: publicUrl, alt: file.name.replace(/\.[^.]+$/, "") })
        .run();
      setStatus(null);
    } catch (e) {
      setStatus(blogErrorMessage(e, t.editor.uploadFailed));
    }
  }

  const buttons: ButtonSpec[] = [
    {
      label: t.editor.bold,
      text: "B",
      active: editor.isActive("bold"),
      run: () => chain().toggleBold().run(),
    },
    {
      label: t.editor.italic,
      text: "I",
      active: editor.isActive("italic"),
      run: () => chain().toggleItalic().run(),
    },
    {
      label: t.editor.h2,
      text: "H2",
      active: editor.isActive("heading", { level: 2 }),
      run: () => chain().toggleHeading({ level: 2 }).run(),
    },
    {
      label: t.editor.h3,
      text: "H3",
      active: editor.isActive("heading", { level: 3 }),
      run: () => chain().toggleHeading({ level: 3 }).run(),
    },
    {
      label: t.editor.bullets,
      text: "•",
      active: editor.isActive("bulletList"),
      run: () => chain().toggleBulletList().run(),
    },
    {
      label: t.editor.numbers,
      text: "1.",
      active: editor.isActive("orderedList"),
      run: () => chain().toggleOrderedList().run(),
    },
    {
      label: t.editor.quote,
      text: "❝",
      active: editor.isActive("blockquote"),
      run: () => chain().toggleBlockquote().run(),
    },
    { label: t.editor.link, text: "🔗", active: editor.isActive("link"), run: setLink },
    {
      label: t.editor.undo,
      text: "↶",
      disabled: !editor.can().undo(),
      run: () => chain().undo().run(),
    },
    {
      label: t.editor.redo,
      text: "↷",
      disabled: !editor.can().redo(),
      run: () => chain().redo().run(),
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div
        role="toolbar"
        aria-label={t.editor.label}
        className="bg-surface flex flex-wrap gap-1 rounded-2xl p-2"
      >
        {buttons.map((b) => (
          <ToolbarButton key={b.label} {...b} disabled={b.disabled || disabled} />
        ))}
        {/* دکمه‌ی تصویر یک label است تا بدون ref بتواند انتخاب فایل را باز کند. */}
        <label
          htmlFor={fileId}
          title={t.editor.image}
          className={cn(
            "text-fg-secondary hover:bg-surface-2 has-[:focus-visible]:outline-brand inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl px-2 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
            disabled && "pointer-events-none opacity-40",
          )}
        >
          <span aria-hidden="true">🖼</span>
          <input
            id={fileId}
            type="file"
            className="sr-only"
            aria-label={t.editor.image}
            disabled={disabled}
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              void pickImage(e.target.files?.[0] ?? null);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <EditorContent editor={editor} />
      {status && (
        <p role="status" className="text-fg-muted px-2 text-sm">
          {status}
        </p>
      )}
    </div>
  );
}
