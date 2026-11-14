export const categories = [
  { id: "2d-games", label: "2D games" },
  { id: "3d-games", label: "3D games" },
  { id: "websites", label: "Websites" },
  { id: "tools", label: "Tools" },
  { id: "services", label: "Services" },
  { id: "ai", label: "AI" },
] as const;

export type Category = (typeof categories)[number]["id"];

export function categoryLabel(id: Category) {
  return categories.find((category) => category.id === id)!.label;
}
