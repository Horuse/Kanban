import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    Bold,
    Code,
    Eraser,
    Heading1,
    Heading2,
    Heading3,
    Highlighter,
    Italic,
    List,
    ListOrdered,
    ListTodo,
    Minus,
    Quote,
    Redo2,
    Strikethrough,
    Underline,
    Undo2,
} from "lucide-react";
import { ToolbarButton } from "@/components/editor/ToolbarButton";

const COLORS = [
    { label: "Red", value: "#f87171" },
    { label: "Orange", value: "#fb923c" },
    { label: "Green", value: "#4ade80" },
    { label: "Blue", value: "#60a5fa" },
    { label: "Purple", value: "#c084fc" },
];

function Group({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div role="group" aria-label={label} className="flex items-center gap-1">
            {children}
        </div>
    );
}

export function EditorToolbar({ editor }: { editor: Editor }) {
    const state = useEditorState({
        editor,
        selector: ({ editor }) => ({
            h1: editor.isActive("heading", { level: 1 }),
            h2: editor.isActive("heading", { level: 2 }),
            h3: editor.isActive("heading", { level: 3 }),
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            strike: editor.isActive("strike"),
            code: editor.isActive("code"),
            highlight: editor.isActive("highlight"),
            color: editor.getAttributes("textStyle").color as string | undefined,
            bulletList: editor.isActive("bulletList"),
            orderedList: editor.isActive("orderedList"),
            taskList: editor.isActive("taskList"),
            quote: editor.isActive("blockquote"),
            left: editor.isActive({ textAlign: "left" }),
            center: editor.isActive({ textAlign: "center" }),
            right: editor.isActive({ textAlign: "right" }),
            canUndo: editor.can().undo(),
            canRedo: editor.can().redo(),
        }),
    });
    const chain = () => editor.chain().focus();

    return (
        <div
            role="toolbar"
            aria-label="Text formatting"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b p-2"
        >
            <Group label="History">
                <ToolbarButton
                    label="Undo"
                    icon={Undo2}
                    disabled={!state.canUndo}
                    onClick={() => chain().undo().run()}
                />
                <ToolbarButton
                    label="Redo"
                    icon={Redo2}
                    disabled={!state.canRedo}
                    onClick={() => chain().redo().run()}
                />
            </Group>
            <Group label="Headings">
                <ToolbarButton
                    label="Heading 1"
                    icon={Heading1}
                    active={state.h1}
                    onClick={() => chain().toggleHeading({ level: 1 }).run()}
                />
                <ToolbarButton
                    label="Heading 2"
                    icon={Heading2}
                    active={state.h2}
                    onClick={() => chain().toggleHeading({ level: 2 }).run()}
                />
                <ToolbarButton
                    label="Heading 3"
                    icon={Heading3}
                    active={state.h3}
                    onClick={() => chain().toggleHeading({ level: 3 }).run()}
                />
            </Group>
            <Group label="Text style">
                <ToolbarButton
                    label="Bold"
                    icon={Bold}
                    active={state.bold}
                    onClick={() => chain().toggleBold().run()}
                />
                <ToolbarButton
                    label="Italic"
                    icon={Italic}
                    active={state.italic}
                    onClick={() => chain().toggleItalic().run()}
                />
                <ToolbarButton
                    label="Underline"
                    icon={Underline}
                    active={state.underline}
                    onClick={() => chain().toggleUnderline().run()}
                />
                <ToolbarButton
                    label="Strikethrough"
                    icon={Strikethrough}
                    active={state.strike}
                    onClick={() => chain().toggleStrike().run()}
                />
                <ToolbarButton
                    label="Code"
                    icon={Code}
                    active={state.code}
                    onClick={() => chain().toggleCode().run()}
                />
                <ToolbarButton
                    label="Highlight"
                    icon={Highlighter}
                    active={state.highlight}
                    onClick={() => chain().toggleHighlight().run()}
                />
            </Group>
            <Group label="Text color">
                {COLORS.map(({ label, value }) => (
                    <button
                        key={value}
                        type="button"
                        aria-label={`${label} text`}
                        title={`${label} text`}
                        aria-pressed={state.color === value}
                        onClick={() => chain().setColor(value).run()}
                        className="size-5 rounded-full border border-white/20 aria-pressed:ring-2 aria-pressed:ring-white"
                        style={{ backgroundColor: value }}
                    />
                ))}
                <ToolbarButton
                    label="Reset color"
                    icon={Eraser}
                    onClick={() => chain().unsetColor().run()}
                />
            </Group>
            <Group label="Lists">
                <ToolbarButton
                    label="Bullet list"
                    icon={List}
                    active={state.bulletList}
                    onClick={() => chain().toggleBulletList().run()}
                />
                <ToolbarButton
                    label="Numbered list"
                    icon={ListOrdered}
                    active={state.orderedList}
                    onClick={() => chain().toggleOrderedList().run()}
                />
                <ToolbarButton
                    label="Task list"
                    icon={ListTodo}
                    active={state.taskList}
                    onClick={() => chain().toggleTaskList().run()}
                />
            </Group>
            <Group label="Alignment">
                <ToolbarButton
                    label="Align left"
                    icon={AlignLeft}
                    active={state.left}
                    onClick={() => chain().setTextAlign("left").run()}
                />
                <ToolbarButton
                    label="Align center"
                    icon={AlignCenter}
                    active={state.center}
                    onClick={() => chain().setTextAlign("center").run()}
                />
                <ToolbarButton
                    label="Align right"
                    icon={AlignRight}
                    active={state.right}
                    onClick={() => chain().setTextAlign("right").run()}
                />
            </Group>
            <Group label="Blocks">
                <ToolbarButton
                    label="Quote"
                    icon={Quote}
                    active={state.quote}
                    onClick={() => chain().toggleBlockquote().run()}
                />
                <ToolbarButton
                    label="Divider"
                    icon={Minus}
                    onClick={() => chain().setHorizontalRule().run()}
                />
            </Group>
        </div>
    );
}
