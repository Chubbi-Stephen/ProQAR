import { useEffect, useState } from 'react';
import { Plus, Sun, Moon, MapPin, Calendar, ClipboardList, Building2 } from 'lucide-react';
import { useProjectStore } from '../stores/projectStore';
import { useInspectionStore } from '../stores/inspectionStore';
import { FAB } from '../components/FAB';
import { BottomSheet } from '../components/BottomSheet';
import { FormField, Input, Textarea, Button } from '../components/FormElements';
import { useDarkMode } from '../hooks/useDarkMode';
import db from '../db';

function EmptyState({ onCreate }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-8 py-16 text-center">
      <div className="w-20 h-20 rounded-2xl bg-[#EEF2FF] dark:bg-[#1e2540] flex items-center justify-center mb-5">
        <Building2 size={36} className="text-[#1A56DB]" />
      </div>
      <h2 className="text-xl font-semibold text-[#111827] dark:text-[#F3F4F6] mb-2">No projects yet</h2>
      <p className="text-[#6B7280] dark:text-[#9CA3AF] text-base mb-6 leading-relaxed">
        Create your first project to start capturing site inspections.
      </p>
      <Button onClick={onCreate}>
        <Plus size={18} />
        Create your first project
      </Button>
    </div>
  );
}

function ProjectCard({ project, inspectionCount, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white dark:bg-[#1C1F26] border border-[#E5E7EB] dark:border-[#2D3139] rounded-2xl p-4 hover:border-[#1A56DB]/40 active:scale-[0.99] transition-all duration-150"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-[#111827] dark:text-[#F3F4F6] text-base truncate">{project.name}</h3>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-medium text-[#1A56DB] bg-[#EEF2FF] dark:bg-[#1e2540] px-2.5 py-1 rounded-full shrink-0">
          <ClipboardList size={12} />
          {inspectionCount} {inspectionCount === 1 ? 'inspection' : 'inspections'}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
          <MapPin size={14} className="shrink-0" />
          <span className="truncate">{project.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
          <Calendar size={14} className="shrink-0" />
          <span>{new Date(project.createdAt).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
        </div>
      </div>
      {project.description && (
        <p className="mt-3 text-sm text-[#6B7280] dark:text-[#9CA3AF] line-clamp-2 leading-relaxed">{project.description}</p>
      )}
    </button>
  );
}

function CreateProjectSheet({ isOpen, onClose, onCreated }) {
  const createProject = useProjectStore((s) => s.createProject);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const reset = () => { setName(''); setLocation(''); setDescription(''); setErrors({}); };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!name.trim()) errs.name = 'Project name is required';
    if (!location.trim()) errs.location = 'Location is required';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const project = await createProject({ name: name.trim(), location: location.trim(), description: description.trim() });
      reset();
      onCreated(project);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={handleClose} title="New Project">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField label="Project Name" required error={errors.name}>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. 123 King Street Renovation"
            autoFocus
          />
        </FormField>
        <FormField label="Location" required error={errors.location}>
          <Input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Toronto, ON"
          />
        </FormField>
        <FormField label="Description">
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional project details..."
            rows={3}
          />
        </FormField>
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" className="flex-1" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1" disabled={loading}>
            {loading ? 'Creating…' : 'Create Project'}
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}

export function ProjectsScreen({ onSelectProject }) {
  const [dark, setDark] = useDarkMode();
  const { projects, loadProjects } = useProjectStore();
  const { clearInspections } = useInspectionStore();
  const [showCreate, setShowCreate] = useState(false);
  const [inspectionCounts, setInspectionCounts] = useState({});

  useEffect(() => {
    loadProjects();
    clearInspections();
  }, []);

  useEffect(() => {
    if (!projects.length) return;
    const loadCounts = async () => {
      const counts = {};
      for (const p of projects) {
        counts[p.id] = await db.inspections.where('projectId').equals(p.id).count();
      }
      setInspectionCounts(counts);
    };
    loadCounts();
  }, [projects]);

  const handleCreated = (project) => {
    setShowCreate(false);
    onSelectProject(project);
  };

  return (
    <div className="flex flex-col min-h-svh bg-[#F9FAFB] dark:bg-[#0F1117]">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-4 bg-white dark:bg-[#1C1F26] border-b border-[#E5E7EB] dark:border-[#2D3139] sticky top-0 z-10">
        <div>
          <span className="text-xl font-bold text-[#111827] dark:text-[#F3F4F6] tracking-tight">ProQAR</span>
          <p className="text-xs text-[#9CA3AF] mt-0">Site Inspection</p>
        </div>
        <button
          onClick={() => setDark(!dark)}
          className="w-11 h-11 rounded-xl flex items-center justify-center text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#0F1117] transition-colors"
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col">
        {projects.length === 0 ? (
          <EmptyState onCreate={() => setShowCreate(true)} />
        ) : (
          <>
            <div className="px-4 pt-4 pb-2">
              <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] font-medium">
                {projects.length} {projects.length === 1 ? 'project' : 'projects'}
              </p>
            </div>
            <div className="px-4 pb-24 flex flex-col gap-3">
              {projects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  inspectionCount={inspectionCounts[p.id] ?? 0}
                  onClick={() => onSelectProject(p)}
                />
              ))}
            </div>
          </>
        )}
      </main>

      <FAB
        onClick={() => setShowCreate(true)}
        icon={<Plus size={24} />}
        label="Create new project"
      />

      <CreateProjectSheet
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
