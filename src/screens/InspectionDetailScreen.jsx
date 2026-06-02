import { useEffect, useState } from 'react';
import { Camera, FileDown, AlertCircle, ChevronRight } from 'lucide-react';
import { useIssueStore } from '../stores/issueStore';
import { useInspectionStore } from '../stores/inspectionStore';
import { useProjectStore } from '../stores/projectStore';
import { useToastStore } from '../stores/toastStore';
import { Header } from '../components/Header';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '../components/FormElements';
import { generatePDFReport } from '../utils/pdfGenerator';

function EmptyIssues({ onCapture }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#EEF2FF] dark:bg-[#1e2540] flex items-center justify-center mb-4">
        <Camera size={28} className="text-[#1A56DB]" />
      </div>
      <h3 className="text-lg font-semibold text-[#111827] dark:text-[#F3F4F6] mb-2">No issues captured</h3>
      <p className="text-[#6B7280] dark:text-[#9CA3AF] text-sm mb-5 leading-relaxed">
        Capture your first issue photo to begin the inspection.
      </p>
      <Button onClick={onCapture}>
        <Camera size={18} />
        Capture first issue
      </Button>
    </div>
  );
}

function IssueCard({ issue, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white dark:bg-[#1C1F26] border border-[#E5E7EB] dark:border-[#2D3139] rounded-2xl overflow-hidden hover:border-[#1A56DB]/40 active:scale-[0.99] transition-all duration-150"
    >
      <div className="flex gap-3 p-3">
        {issue.imageBlob && (
          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#F3F4F6] dark:bg-[#0F1117]">
            <img
              src={issue.imageBlob}
              alt="Issue thumbnail"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        )}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <p className="text-sm text-[#111827] dark:text-[#F3F4F6] line-clamp-2 leading-snug font-medium">
              {issue.notes ? issue.notes : 'No notes added'}
            </p>
          </div>
          <div className="flex items-center justify-between mt-2">
            <StatusBadge status={issue.status} />
            <div className="flex items-center gap-1 text-[#9CA3AF]">
              <span className="text-xs">
                {new Date(issue.createdAt).toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit' })}
              </span>
              <ChevronRight size={14} />
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

function IssueDetailModal({ issue, onClose }) {
  const updateIssueStatus = useIssueStore((s) => s.updateIssueStatus);
  const [status, setStatus] = useState(issue.status);
  const statuses = ['open', 'resolved', 'closed'];

  const handleStatus = async (s) => {
    setStatus(s);
    await updateIssueStatus(issue.id, s);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#F9FAFB] dark:bg-[#0F1117]">
      <Header title="Issue Detail" onBack={onClose} />
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {issue.imageBlob && (
          <div className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#2D3139] bg-black">
            <img src={issue.imageBlob} alt="Annotated issue" className="w-full object-contain max-h-64" />
          </div>
        )}

        {/* Status selector */}
        <div className="bg-white dark:bg-[#1C1F26] border border-[#E5E7EB] dark:border-[#2D3139] rounded-2xl p-4">
          <p className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] mb-3">Status</p>
          <div className="flex gap-2">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => handleStatus(s)}
                className={`flex-1 min-h-[40px] rounded-xl text-sm font-semibold capitalize transition-all duration-150 ${
                  status === s
                    ? s === 'open' ? 'bg-[#1A56DB] text-white'
                    : s === 'resolved' ? 'bg-emerald-500 text-white'
                    : 'bg-gray-500 text-white'
                    : 'bg-[#F9FAFB] dark:bg-[#0F1117] text-[#6B7280] dark:text-[#9CA3AF] border border-[#E5E7EB] dark:border-[#2D3139]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="bg-white dark:bg-[#1C1F26] border border-[#E5E7EB] dark:border-[#2D3139] rounded-2xl p-4">
          <p className="text-sm font-semibold text-[#111827] dark:text-[#F3F4F6] mb-2">Notes</p>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
            {issue.notes || <em>No notes added.</em>}
          </p>
        </div>

        {/* Timestamp */}
        <p className="text-xs text-[#9CA3AF] text-center">
          {new Date(issue.createdAt).toLocaleString('en-CA')}
        </p>
      </div>
    </div>
  );
}

function PDFResultModal({ doc, pdfName, onBack }) {
  const addToast = useToastStore((s) => s.addToast);

  const handleDownload = () => {
    doc.save(pdfName);
  };

  const handleShare = async () => {
    if (!navigator.share) { handleDownload(); return; }
    try {
      const pdfBlob = doc.output('blob');
      const file = new File([pdfBlob], pdfName, { type: 'application/pdf' });
      await navigator.share({ title: 'Inspection Report', files: [file] });
    } catch {
      handleDownload();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center">
      <div className="bg-white dark:bg-[#1C1F26] rounded-t-3xl w-full max-w-lg p-6 pb-10 safe-bottom">
        <div className="w-10 h-1 rounded-full bg-[#E5E7EB] dark:bg-[#2D3139] mx-auto mb-5" />
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center mb-3">
            <FileDown size={28} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <h3 className="text-lg font-semibold text-[#111827] dark:text-[#F3F4F6] mb-1">Report Ready</h3>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">Your inspection report has been generated.</p>
        </div>
        <div className="flex flex-col gap-3">
          <Button onClick={handleDownload} className="w-full">
            <FileDown size={18} />
            Download PDF
          </Button>
          {navigator.share && (
            <Button variant="outline" onClick={handleShare} className="w-full">
              Share Report
            </Button>
          )}
          <Button variant="ghost" onClick={onBack} className="w-full text-[#6B7280]">
            Back to Inspection
          </Button>
        </div>
      </div>
    </div>
  );
}

export function InspectionDetailScreen({ inspection, project, onBack, onCapture, onSelectIssue }) {
  const { issues, loadIssues } = useIssueStore();
  const addToast = useToastStore((s) => s.addToast);
  const [viewIssue, setViewIssue] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [pdfResult, setPdfResult] = useState(null);

  useEffect(() => {
    if (inspection) loadIssues(inspection.id);
  }, [inspection]);

  const handleGenerateReport = async () => {
    setGenerating(true);
    try {
      const doc = await generatePDFReport({ project, inspection, issues });
      const pdfName = `ProQAR_${inspection.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      setPdfResult({ doc, pdfName });
    } catch (err) {
      addToast('Something went wrong generating your report. Please try again.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  if (!inspection) return null;

  return (
    <div className="flex flex-col min-h-svh bg-[#F9FAFB] dark:bg-[#0F1117]">
      <Header
        title={inspection.title}
        subtitle={new Date(inspection.date || inspection.createdAt).toLocaleDateString('en-CA', {
          year: 'numeric', month: 'long', day: 'numeric',
        })}
        onBack={onBack}
      />

      <main className="flex-1 pb-36">
        {/* Stats bar */}
        {issues.length > 0 && (
          <div className="mx-4 mt-4 bg-white dark:bg-[#1C1F26] border border-[#E5E7EB] dark:border-[#2D3139] rounded-2xl p-4 flex justify-around">
            {[
              { label: 'Total', count: issues.length, color: 'text-[#111827] dark:text-[#F3F4F6]' },
              { label: 'Open', count: issues.filter(i => i.status === 'open').length, color: 'text-[#1A56DB]' },
              { label: 'Resolved', count: issues.filter(i => i.status === 'resolved').length, color: 'text-emerald-600' },
              { label: 'Closed', count: issues.filter(i => i.status === 'closed').length, color: 'text-[#9CA3AF]' },
            ].map(({ label, count, color }) => (
              <div key={label} className="text-center">
                <p className={`text-xl font-bold ${color}`}>{count}</p>
                <p className="text-xs text-[#9CA3AF]">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Issues Section */}
        <div className="px-4 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[#111827] dark:text-[#F3F4F6]">
              Issues {issues.length > 0 && <span className="font-normal text-[#9CA3AF]">({issues.length})</span>}
            </h2>
            {issues.length > 0 && (
              <button
                onClick={onCapture}
                className="flex items-center gap-1.5 text-sm text-[#1A56DB] font-medium min-h-[40px] px-3"
              >
                <Camera size={16} />
                Add
              </button>
            )}
          </div>

          {issues.length === 0 ? (
            <EmptyIssues onCapture={onCapture} />
          ) : (
            <div className="flex flex-col gap-3">
              {issues.map((issue, idx) => (
                <div key={issue.id} className="relative">
                  <div className="absolute -left-0.5 -top-0.5 w-5 h-5 bg-[#1A56DB] rounded-full flex items-center justify-center text-white text-xs font-bold z-10">
                    {idx + 1}
                  </div>
                  <IssueCard issue={issue} onClick={() => setViewIssue(issue)} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Bottom bar */}
      {issues.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#1C1F26] border-t border-[#E5E7EB] dark:border-[#2D3139] px-4 py-3 safe-bottom max-w-lg mx-auto z-20">
          <Button
            onClick={handleGenerateReport}
            className="w-full"
            disabled={generating || issues.length === 0}
          >
            {generating ? (
              <>
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating report…
              </>
            ) : (
              <>
                <FileDown size={18} />
                Generate Report
              </>
            )}
          </Button>
        </div>
      )}

      {/* Camera FAB only when no issues or fewer than many */}
      {issues.length === 0 && (
        <div className="fixed bottom-0 left-0 right-0 px-4 py-4 safe-bottom z-20">
          <Button onClick={onCapture} className="w-full">
            <Camera size={18} />
            Capture first issue
          </Button>
        </div>
      )}

      {/* Issue Detail Modal */}
      {viewIssue && (
        <IssueDetailModal
          issue={viewIssue}
          onClose={() => setViewIssue(null)}
        />
      )}

      {/* PDF Result Modal */}
      {pdfResult && (
        <PDFResultModal
          doc={pdfResult.doc}
          pdfName={pdfResult.pdfName}
          onBack={() => setPdfResult(null)}
        />
      )}
    </div>
  );
}
