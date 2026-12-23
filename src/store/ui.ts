import { create } from "zustand";
type S = { menu: boolean; toggle: () => void; close: () => void };
export const useUI = create<S>((set) => ({
  menu: false,
  toggle: () => set((s) => ({ menu: !s.menu })),
  close: () => set({ menu: false }),
}));
