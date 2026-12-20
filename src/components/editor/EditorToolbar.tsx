import type { ChainedCommands, Editor } from "@tiptap/react";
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
    type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type Run = (chain: ChainedCommands) => ChainedCommands;
type Active = [name: string, attrs?: Record<string, unknown>];
type Action = [label: string, icon: LucideIcon, run: Run, active?: Active];

const heading = (level: 1 | 2 | 3): [Run, Active] => [
    (c) => c.toggleHeading({ level }),
    ["heading", { level }],
];
const align = (value: string): [Run, Active] => [
    (c) => c.setTextAlign(value),
    ["paragraph", { textAlign: value }],
];

const GROUPS: Action[][] = [
    [
        ["Undo", Undo2, (c) => c.undo()],
        ["Redo", Redo2, (c) => c.redo()],
    ],
    [
        ["Heading 1", Heading1, ...heading(1)],
        ["Heading 2", Heading2, ...heading(2)],
        ["Heading 3", Heading3, ...heading(3)],
    ],
    [
        ["Bold", Bold, (c) => c.toggleBold(), ["bold"]],
        ["Italic", Italic, (c) => c.toggleItalic(), ["italic"]],
        ["Underline", Underline, (c) => c.toggleUnderline(), ["underline"]],
        ["Strikethrough", Strikethrough, (c) => c.toggleStrike(), ["strike"]],
        ["Code", Code, (c) => c.toggleCode(), ["code"]],
        ["Highlight", Highlighter, (c) => c.toggleHighlight(), ["highlight"]],
    ],
    [
        ["Bullet list", List, (c) => c.toggleBulletList(), ["bulletList"]],
        ["Numbered list", ListOrdered, (c) => c.toggleOrderedList(), ["orderedList"]],
        ["Task list", ListTodo, (c) => c.toggleTaskList(), ["taskList"]],
    ],
    [
        ["Align left", AlignLeft, ...align("left")],
        ["Align center", AlignCenter, ...align("center")],
        ["Align right", AlignRight, ...align("right")],
    ],
    [
        ["Quote", Quote, (c) => c.toggleBlockquote(), ["blockquote"]],
        ["Divider", Minus, (c) => c.setHorizontalRule()],
    ],
];

const COLORS = [
    ["Red", "#f87171"],
    ["Orange", "#fb923c"],
    ["Green", "#4ade80"],
    ["Blue", "#60a5fa"],
    ["Purple", "#c084fc"],
];

export function EditorToolbar({ editor }: { editor: Editor }) {
    const chain = () => editor.chain().focus();

    return (
        <div
            role="toolbar"
            aria-label="Text formatting"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b p-2"
        >
            {GROUPS.map((group, index) => (
                <div key={index} className="flex items-center gap-1">
                    {group.map(([label, Icon, run, active]) => {
                        const pressed = active ? editor.isActive(...active) : undefined;
                        return (
                            <Button
                                key={label}
                                type="button"
                                variant={pressed ? "secondary" : "ghost"}
                                size="icon"
                                aria-label={label}
                                title={label}
                                aria-pressed={pressed}
                                onClick={() => run(chain()).run()}
                            >
                                <Icon aria-hidden />
                            </Button>
                        );
                    })}
                </div>
            ))}

            <div className="flex items-center gap-1">
                {COLORS.map(([label, value]) => (
                    <button
                        key={value}
                        type="button"
                        aria-label={`${label} text`}
                        title={`${label} text`}
                        aria-pressed={editor.isActive("textStyle", { color: value })}
                        onClick={() => chain().setColor(value).run()}
                        className="size-5 rounded-full border border-white/20 aria-pressed:ring-2 aria-pressed:ring-white"
                        style={{ backgroundColor: value }}
                    />
                ))}
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Reset color"
                    title="Reset color"
                    onClick={() => chain().unsetColor().run()}
                >
                    <Eraser aria-hidden />
                </Button>
            </div>
        </div>
    );
}
