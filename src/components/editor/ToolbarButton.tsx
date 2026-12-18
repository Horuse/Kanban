import type { ComponentType } from "react";
import { Button } from "@/components/ui/button";

interface ToolbarButtonProps {
    label: string;
    icon: ComponentType<{ "aria-hidden"?: boolean }>;
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
}

export function ToolbarButton({
    label,
    icon: Icon,
    active,
    disabled,
    onClick,
}: ToolbarButtonProps) {
    return (
        <Button
            type="button"
            variant={active ? "secondary" : "ghost"}
            size="icon"
            aria-label={label}
            title={label}
            aria-pressed={active}
            disabled={disabled}
            onClick={onClick}
        >
            <Icon aria-hidden />
        </Button>
    );
}
