"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Italic, List, ListOrdered } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TaskEditorProps {
    value: string;
    onChange: (html: string) => void;
}

export function TaskEditor({ value, onChange }: TaskEditorProps) {
    const editor = useEditor({
        extensions: [StarterKit, Placeholder.configure({ placeholder: "Write something…" })],
        content: value,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                "aria-label": "Task description",
                class: "min-h-64 p-4 outline-none [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
            },
        },
        onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
    });

    const active = useEditorState({
        editor,
        selector: ({ editor }) => ({
            bold: editor?.isActive("bold") ?? false,
            italic: editor?.isActive("italic") ?? false,
            bulletList: editor?.isActive("bulletList") ?? false,
            orderedList: editor?.isActive("orderedList") ?? false,
        }),
    });

    if (!editor || !active) {
        return null;
    }

    return (
        <div className="rounded-xl border">
            <div role="toolbar" aria-label="Text formatting" className="flex gap-1 border-b p-2">
                <Button
                    variant={active.bold ? "secondary" : "ghost"}
                    size="icon"
                    aria-label="Bold"
                    aria-pressed={active.bold}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                >
                    <Bold aria-hidden />
                </Button>
                <Button
                    variant={active.italic ? "secondary" : "ghost"}
                    size="icon"
                    aria-label="Italic"
                    aria-pressed={active.italic}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                >
                    <Italic aria-hidden />
                </Button>
                <Button
                    variant={active.bulletList ? "secondary" : "ghost"}
                    size="icon"
                    aria-label="Bullet list"
                    aria-pressed={active.bulletList}
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                >
                    <List aria-hidden />
                </Button>
                <Button
                    variant={active.orderedList ? "secondary" : "ghost"}
                    size="icon"
                    aria-label="Numbered list"
                    aria-pressed={active.orderedList}
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                >
                    <ListOrdered aria-hidden />
                </Button>
            </div>
            <EditorContent editor={editor} />
        </div>
    );
}
