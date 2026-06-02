import { create } from 'zustand';
import db from '../db';

export const useIssueStore = create((set, get) => ({
  issues: [],
  activeIssue: null,
  capturedImage: null,
  annotationJSON: null,

  loadIssues: async (inspectionId) => {
    const issues = await db.issues
      .where('inspectionId').equals(inspectionId)
      .sortBy('createdAt');
    set({ issues });
  },

  setCapturedImage: (imageDataUrl) => set({ capturedImage: imageDataUrl }),

  setAnnotationData: (json, flatImage) => set({ annotationJSON: json, capturedImage: flatImage }),

  createIssue: async (data) => {
    try {
      const id = await db.issues.add({
        ...data,
        status: 'open',
        createdAt: new Date().toISOString(),
      });
      const issue = await db.issues.get(id);
      set((s) => ({ issues: [...s.issues, issue] }));
      return issue;
    } catch {
      throw new Error('Failed to save issue to database');
    }
  },

  updateIssue: async (id, updates) => {
    await db.issues.update(id, updates);
    const updated = await db.issues.get(id);
    set((s) => ({
      issues: s.issues.map((i) => (i.id === id ? updated : i)),
      activeIssue: s.activeIssue?.id === id ? updated : s.activeIssue,
    }));
    return updated;
  },

  updateIssueStatus: async (id, status) => {
    await db.issues.update(id, { status });
    set((s) => ({
      issues: s.issues.map((i) => (i.id === id ? { ...i, status } : i)),
      activeIssue: s.activeIssue?.id === id ? { ...s.activeIssue, status } : s.activeIssue,
    }));
  },

  selectIssue: (issue) => set({ activeIssue: issue }),

  clearActiveIssue: () => set({ activeIssue: null }),

  clearCapture: () => set({ capturedImage: null, annotationJSON: null }),

  clearIssues: () => set({ issues: [], activeIssue: null }),
}));
