import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export interface Option {
    value: string;
    label: string;
}

interface OptionSelectProps {
    id: string;
    value: string;
    options: Option[];
    onChange: (value: string) => void;
}

export function OptionSelect({ id, value, options, onChange }: OptionSelectProps) {
    return (
        <Select
            items={options}
            value={value}
            onValueChange={(next) => {
                if (next !== null) {
                    onChange(next);
                }
            }}
        >
            <SelectTrigger id={id} className="w-full">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
