import { create } from 'zustand';
import db from '../db';

export const useProjectStore = create((set, get) => ({
  projects: [],
  selectedProject: null,

  loadProjects: async () => {
    const projects = await db.projects.orderBy('createdAt').reverse().toArray();
    set({ projects });
  },

  createProject: async (data) => {
    const id = await db.projects.add({
      ...data,
      createdAt: new Date().toISOString(),
    });
    const project = await db.projects.get(id);
    set((s) => ({ projects: [project, ...s.projects] }));
    return project;
  },

  selectProject: (project) => set({ selectedProject: project }),

  refreshSelectedProject: async () => {
    const { selectedProject } = get();
    if (!selectedProject) return;
    const updated = await db.projects.get(selectedProject.id);
    set({ selectedProject: updated });
  },
}));
