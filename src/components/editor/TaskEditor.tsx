"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { EditorToolbar } from "@/components/editor/EditorToolbar";

interface TaskEditorProps {
    value: string;
    onChange: (html: string) => void;
}

export function TaskEditor({ value, onChange }: TaskEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            TextStyle,
            Color,
            Highlight,
            TextAlign.configure({ types: ["heading", "paragraph"] }),
            TaskList,
            TaskItem.configure({ nested: true }),
            Placeholder.configure({ placeholder: "Write something…" }),
        ],
        content: value,
        immediatelyRender: false,
        shouldRerenderOnTransaction: true,
        editorProps: {
            attributes: {
                "aria-label": "Task description",
                class: "editor min-h-64 p-4 outline-none",
            },
        },
        onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
    });

    if (!editor) {
        return null;
    }

    return (
        <div className="rounded-xl border">
            <EditorToolbar editor={editor} />
            <EditorContent editor={editor} />
        </div>
    );
}
