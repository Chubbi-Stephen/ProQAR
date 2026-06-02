import { useState, useCallback } from 'react';
import { ProjectsScreen } from './screens/ProjectsScreen';
import { ProjectDetailScreen } from './screens/ProjectDetailScreen';
import { InspectionDetailScreen } from './screens/InspectionDetailScreen';
import { CameraScreen } from './screens/CameraScreen';
import { AnnotationScreen } from './screens/AnnotationScreen';
import { NotesScreen } from './screens/NotesScreen';
import { ToastContainer } from './components/Toast';
import { useProjectStore } from './stores/projectStore';
import { useInspectionStore } from './stores/inspectionStore';

// Simple screen-stack router
const SCREENS = {
  PROJECTS: 'projects',
  PROJECT_DETAIL: 'project_detail',
  INSPECTION_DETAIL: 'inspection_detail',
  CAMERA: 'camera',
  ANNOTATION: 'annotation',
  NOTES: 'notes',
};

export default function App() {
  const [screen, setScreen] = useState(SCREENS.PROJECTS);
  const selectedProject = useProjectStore((s) => s.selectedProject);
  const selectProject = useProjectStore((s) => s.selectProject);
  const selectedInspection = useInspectionStore((s) => s.selectedInspection);
  const selectInspection = useInspectionStore((s) => s.selectInspection);

  const go = useCallback((s) => setScreen(s), []);

  return (
    <div className="max-w-lg mx-auto relative overflow-hidden min-h-svh">
      {/* Projects List */}
      {screen === SCREENS.PROJECTS && (
        <ProjectsScreen
          onSelectProject={(project) => {
            selectProject(project);
            go(SCREENS.PROJECT_DETAIL);
          }}
        />
      )}

      {/* Project Detail */}
      {screen === SCREENS.PROJECT_DETAIL && (
        <ProjectDetailScreen
          project={selectedProject}
          onBack={() => go(SCREENS.PROJECTS)}
          onSelectInspection={(insp) => {
            selectInspection(insp);
            go(SCREENS.INSPECTION_DETAIL);
          }}
        />
      )}

      {/* Inspection Detail */}
      {screen === SCREENS.INSPECTION_DETAIL && (
        <InspectionDetailScreen
          inspection={selectedInspection}
          project={selectedProject}
          onBack={() => go(SCREENS.PROJECT_DETAIL)}
          onCapture={() => go(SCREENS.CAMERA)}
          onSelectIssue={() => {}}
        />
      )}

      {/* Camera */}
      {screen === SCREENS.CAMERA && (
        <CameraScreen
          onCapture={() => go(SCREENS.ANNOTATION)}
          onCancel={() => go(SCREENS.INSPECTION_DETAIL)}
        />
      )}

      {/* Annotation */}
      {screen === SCREENS.ANNOTATION && (
        <AnnotationScreen
          onDone={() => go(SCREENS.NOTES)}
          onCancel={() => go(SCREENS.INSPECTION_DETAIL)}
        />
      )}

      {/* Notes */}
      {screen === SCREENS.NOTES && selectedInspection && (
        <NotesScreen
          inspectionId={selectedInspection.id}
          onSaved={() => go(SCREENS.INSPECTION_DETAIL)}
          onBack={() => go(SCREENS.ANNOTATION)}
        />
      )}

      <ToastContainer />
    </div>
  );
}
