import { useEffect, useState } from 'react';
import { Plus, MapPin, Calendar, FileText, ClipboardList } from 'lucide-react';
import { useProjectStore } from '../stores/projectStore';
import { useInspectionStore } from '../stores/inspectionStore';
import { Header } from '../components/Header';
import { FAB } from '../components/FAB';
import { BottomSheet } from '../components/BottomSheet';
import { FormField, Input, Button } from '../components/FormElements';

function EmptyInspections({ onCreate }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#EEF2FF] dark:bg-[#1e2540] flex items-center justify-center mb-4">
        <ClipboardList size={28} className="text-[#1A56DB]" />
      </div>
      <h3 className="text-lg font-semibold text-[#111827] dark:text-[#F3F4F6] mb-2">No inspections yet</h3>
      <p className="text-[#6B7280] dark:text-[#9CA3AF] text-sm mb-5 leading-relaxed">
        Start your first inspection to begin capturing site issues.
      </p>
      <Button onClick={onCreate}>
        <Plus size={18} />
        Start your first inspection
      </Button>
    </div>
  );
}

function InspectionCard({ inspection, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white dark:bg-[#1C1F26] border border-[#E5E7EB] dark:border-[#2D3139] rounded-2xl p-4 hover:border-[#1A56DB]/40 active:scale-[0.99] transition-all duration-150"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] dark:bg-[#1e2540] flex items-center justify-center shrink-0">
          <ClipboardList size={20} className="text-[#1A56DB]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-[#111827] dark:text-[#F3F4F6] truncate">{inspection.title}</p>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
            {new Date(inspection.date || inspection.createdAt).toLocaleDateString('en-CA', {
              year: 'numeric', month: 'short', day: 'numeric',
            })}
          </p>
        </div>
      </div>
    </button>
  );
}

function StartInspectionSheet({ isOpen, onClose, onCreated, projectId }) {
  const createInspection = useInspectionStore((s) => s.createInspection);
  const today = new Date().toISOString().split('T')[0];
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(today);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const reset = () => { setTitle(''); setDate(today); setErrors({}); };
  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!title.trim()) errs.title = 'Inspection title is required';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const inspection = await createInspection({ projectId, title: title.trim(), date });
      reset();
      onCreated(inspection);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={handleClose} title="Start Inspection">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField label="Inspection Title" required error={errors.title}>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Phase 1 Structural Review"
            autoFocus
          />
        </FormField>
        <FormField label="Date">
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </FormField>
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" className="flex-1" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1" disabled={loading}>
            {loading ? 'Starting…' : 'Start Inspection'}
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}

export function ProjectDetailScreen({ project, onBack, onSelectInspection }) {
  const { inspections, loadInspections, selectInspection } = useInspectionStore();
  const [showStart, setShowStart] = useState(false);

  useEffect(() => {
    if (project) loadInspections(project.id);
  }, [project]);

  const handleCreated = (inspection) => {
    setShowStart(false);
    selectInspection(inspection);
    onSelectInspection(inspection);
  };

  if (!project) return null;

  return (
    <div className="flex flex-col min-h-svh bg-[#F9FAFB] dark:bg-[#0F1117]">
      <Header
        title={project.name}
        onBack={onBack}
      />

      <main className="flex-1 pb-24">
        {/* Project Info Card */}
        <div className="mx-4 mt-4 bg-white dark:bg-[#1C1F26] border border-[#E5E7EB] dark:border-[#2D3139] rounded-2xl p-4">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              <MapPin size={15} className="shrink-0 text-[#1A56DB]" />
              <span>{project.location}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
              <Calendar size={15} className="shrink-0 text-[#1A56DB]" />
              <span>Created {new Date(project.createdAt).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            {project.description && (
              <div className="flex items-start gap-2 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                <FileText size={15} className="shrink-0 mt-0.5 text-[#1A56DB]" />
                <span className="leading-relaxed">{project.description}</span>
              </div>
            )}
          </div>
        </div>

        {/* Inspections Section */}
        <div className="px-4 mt-6">
          <h2 className="text-base font-semibold text-[#111827] dark:text-[#F3F4F6] mb-3">
            Inspections
            {inspections.length > 0 && (
              <span className="ml-2 text-sm font-normal text-[#6B7280] dark:text-[#9CA3AF]">({inspections.length})</span>
            )}
          </h2>

          {inspections.length === 0 ? (
            <EmptyInspections onCreate={() => setShowStart(true)} />
          ) : (
            <div className="flex flex-col gap-3">
              {inspections.map((insp) => (
                <InspectionCard
                  key={insp.id}
                  inspection={insp}
                  onClick={() => { selectInspection(insp); onSelectInspection(insp); }}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {inspections.length > 0 && (
        <FAB
          onClick={() => setShowStart(true)}
          icon={<Plus size={24} />}
          label="Start new inspection"
        />
      )}

      <StartInspectionSheet
        isOpen={showStart}
        onClose={() => setShowStart(false)}
        onCreated={handleCreated}
        projectId={project.id}
      />
    </div>
  );
}
