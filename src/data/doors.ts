export type Door = {
  id: string;
  name: string;
  isOpen: boolean;
};

export const doors: Door[] = [
  { id: "1", name: "Porta Principal", isOpen: false },
  { id: "2", name: "Porta Estoque", isOpen: false },
];
