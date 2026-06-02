import { create } from 'zustand';
import db from '../db';

export const useInspectionStore = create((set, get) => ({
  inspections: [],
  selectedInspection: null,

  loadInspections: async (projectId) => {
    const inspections = await db.inspections
      .where('projectId').equals(projectId)
      .reverse()
      .sortBy('createdAt');
    set({ inspections });
  },

  createInspection: async (data) => {
    const id = await db.inspections.add({
      ...data,
      createdAt: new Date().toISOString(),
    });
    const inspection = await db.inspections.get(id);
    set((s) => ({ inspections: [inspection, ...s.inspections] }));
    return inspection;
  },

  selectInspection: (inspection) => set({ selectedInspection: inspection }),

  refreshSelectedInspection: async () => {
    const { selectedInspection } = get();
    if (!selectedInspection) return;
    const updated = await db.inspections.get(selectedInspection.id);
    set({ selectedInspection: updated });
  },

  clearInspections: () => set({ inspections: [], selectedInspection: null }),
}));
