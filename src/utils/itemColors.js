
export const ITEM_COLORS = {
  task: {
    name: "Tasks",
    color: "#8B5CF6",
    background: "rgba(139, 92, 246, 0.12)",
  },

  event: {
    name: "Calendar Events",
    color: "#F59E0B",
    background: "rgba(245, 158, 11, 0.12)",
  },

  goal: {
    name: "Goals",
    color: "#EC4899",
    background: "rgba(236, 72, 153, 0.12)",
  },

  project: {
    name: "Projects",
    color: "#F97316",
    background: "rgba(249, 115, 22, 0.12)",
  },

  note: {
    name: "Notes",
    color: "#A855F7",
    background: "rgba(168, 85, 247, 0.12)",
  },

  academic: {
    name: "Academic Activities",
    color: "#14B8A6",
    background: "rgba(20, 184, 166, 0.12)",
  },
};

export const ITEM_COLOR_LEGEND = Object.entries(ITEM_COLORS).map(
  ([type, details]) => ({
    type,
    ...details,
  })
);

export function getItemColor(type) {
  return ITEM_COLORS[type]?.color || "#64748B";
}

export function getItemBackground(type) {
  return ITEM_COLORS[type]?.background || "rgba(100, 116, 139, 0.12)";
}
