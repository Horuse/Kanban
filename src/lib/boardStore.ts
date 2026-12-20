import { create } from "zustand";

interface BoardState {
    search: string;
    setSearch: (search: string) => void;
}

export const useBoardStore = create<BoardState>((set) => ({
    search: "",
    setSearch: (search) => set({ search }),
}));
