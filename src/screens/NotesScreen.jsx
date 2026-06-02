import { useState, useEffect, useRef, useCallback } from 'react';
import { useIssueStore } from '../stores/issueStore';
import { useToastStore } from '../stores/toastStore';
import { Header } from '../components/Header';
import { Button } from '../components/FormElements';

const MAX_CHARS = 1000;

export function NotesScreen({ inspectionId, onSaved, onBack }) {
  const { capturedImage, annotationJSON, createIssue, clearCapture } = useIssueStore();
  const addToast = useToastStore((s) => s.addToast);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const debounceRef = useRef(null);

  const handleNotesChange = (e) => {
    const val = e.target.value;
    if (val.length > MAX_CHARS) return;
    setNotes(val);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await createIssue({
        inspectionId,
        imageBlob: capturedImage,
        annotationJSON: annotationJSON || '[]',
        notes: notes.trim(),
      });
      clearCapture();
      onSaved();
    } catch (err) {
      addToast('Auto-save failed. Your data may not be saved.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col min-h-svh bg-[#F9FAFB] dark:bg-[#0F1117]">
      <Header title="Add Notes" onBack={onBack} />

      <main className="flex-1 flex flex-col pt-4 gap-4 pb-28">
        {/* Image thumbnail - Sticky preview */}
        {capturedImage && (
          <div className="px-4">
            <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#2D3139] bg-black shadow-sm h-40">
              <img
                src={capturedImage}
                alt="Annotated issue"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        )}

        {/* Notes textarea */}
        <div className="flex flex-col gap-2 flex-1 px-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F6]">
              Issue Description
            </label>
            <span className={`text-[10px] font-bold uppercase tracking-widest ${notes.length > MAX_CHARS * 0.9 ? 'text-amber-500' : 'text-[#9CA3AF]'}`}>
              {notes.length} / {MAX_CHARS}
            </span>
          </div>
          <textarea
            value={notes}
            onChange={handleNotesChange}
            placeholder="Describe the issue... (e.g. leaking pipe in North wall, needs insulation)"
            rows={8}
            autoFocus
            className="w-full flex-1 px-4 py-4 rounded-2xl border border-[#E5E7EB] dark:border-[#2D3139] bg-white dark:bg-[#1C1F26] text-[#111827] dark:text-[#F3F4F6] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#1A56DB]/10 focus:border-[#1A56DB] transition-all duration-150 resize-none text-base leading-relaxed shadow-sm"
          />
        </div>
      </main>

      {/* Save button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#1C1F26] border-t border-[#E5E7EB] dark:border-[#2D3139] px-4 py-3 safe-bottom max-w-lg mx-auto z-10">
        <Button onClick={handleSave} className="w-full" disabled={saving}>
          {saving ? (
            <>
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving…
            </>
          ) : 'Save Issue'}
        </Button>
      </div>
    </div>
  );
}
