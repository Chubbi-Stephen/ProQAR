import Dexie from 'dexie';

export const db = new Dexie('proqar_demo');

db.version(1).stores({
  projects:    '++id, name, location, createdAt',
  inspections: '++id, projectId, title, date, createdAt',
  issues:      '++id, inspectionId, imageBlob, annotationJSON, notes, status, createdAt',
});

export default db;
