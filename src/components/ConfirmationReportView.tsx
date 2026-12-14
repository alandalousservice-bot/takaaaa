import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Upload,
  ZoomIn,
  ZoomOut,
  Building2,
  FileText,
  PencilLine,
  RotateCcw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { TeacherProfile } from '../types/assessment';
import { ConfirmationReportData } from '../types/confirmation';
import {
  calcConfirmationTotals,
  createDefaultConfirmationReport,
} from '../utils/confirmationStorage';
import { formatScore } from '../utils/storage';
import { ConfirmationReportSheet } from './ConfirmationReportSheet';

interface ConfirmationReportViewProps {
  reports: ConfirmationReportData[];
  activeReportId: string;
  profile: TeacherProfile;
  ecoPrint: boolean;
  onChangeEcoPrint: (val: boolean) => void;
  onSelectReport: (id: string) => void;
  onUpdateReport: (next: ConfirmationReportData) => void;
  onAddReport: () => void;
  onDeleteReport: (id: string) => void;
  onImportReport: (data: ConfirmationReportData) => void;
  onShowToast: (msg: string) => void;
}

export const ConfirmationReportView: React.FC<ConfirmationReportViewProps> = ({
  reports,
  activeReportId,
  profile,
  ecoPrint,
  onChangeEcoPrint,
  onSelectReport,
  onUpdateReport,
  onAddReport,
  onDeleteReport,
  onImportReport,
  onShowToast,
}) => {
  const activeReport =
    reports.find((r) => r.id === activeReportId) ?? reports[0];

  const [zoom, setZoom] = useState<number>(1);
  const [autoFit, setAutoFit] = useState<boolean>(true);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [textEditMode, setTextEditMode] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const resetTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!autoFit) return;
    const updateFit = () => {
      const container = stageRef.current;
      if (!container) return;
      const availableWidth = container.clientWidth - 16;
      const nextZoom = Math.min(1.08, Math.max(0.42, availableWidth / 794));
      setZoom(Math.round(nextZoom * 100) / 100);
    };
    updateFit();
    window.addEventListener('resize', updateFit);
    return () => window.removeEventListener('resize', updateFit);
  }, [autoFit]);

  useEffect(() => {
    setConfirmReset(false);
    if (activeReport.approved) {
      setTextEditMode(false);
    }
  }, [activeReportId, activeReport.approved]);

  const totals = calcConfirmationTotals(activeReport);

  const handleApplyProfile = () => {
    if (activeReport.approved) {
      onShowToast('المحضر معتمد. قم بإلغاء الاعتماد للتعديل.');
      return;
    }
    const cleanSchool =
      profile.school && !profile.school.includes('...') ? profile.school : '';
    onUpdateReport({
      ...activeReport,
      examSchool: cleanSchool || activeReport.examSchool,
      presidentSubject: profile.subject || activeReport.presidentSubject,
      updatedAt: Date.now(),
    });
    onShowToast('تم تحديث بيانات المؤسسة والمادة في المحضر.');
  };

  const handleToggleApprove = () => {
    const nextApproved = !activeReport.approved;
    onUpdateReport({
      ...activeReport,
      approved: nextApproved,
      approvedAt: nextApproved ? Date.now() : undefined,
      updatedAt: Date.now(),
    });
    if (nextApproved) setTextEditMode(false);
    onShowToast(
      nextApproved
        ? 'تم اعتماد محضر التثبيت وتثبيت محتواه للطباعة.'
        : 'تم إلغاء الاعتماد. يمكنك الآن تعديل وحذف المحتوى.'
    );
  };

  const handleRestoreHiddenBlocks = () => {
    onUpdateReport({
      ...activeReport,
      hiddenBlocks: [],
      updatedAt: Date.now(),
    });
    onShowToast('تمت استعادة جميع النصوص والفقرات المحذوفة.');
  };

  const handleExportSingleJSON = () => {
    const slug =
      activeReport.candidateName.trim().replace(/\s+/g, '-') || 'report';
    const blob = new Blob([JSON.stringify(activeReport, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `محضر-تثبيت-${slug}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast('تم تصدير ملف محضر التثبيت بنجاح.');
  };

  const handleImportSingleJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (typeof reader.result !== 'string') return;
        const parsed = JSON.parse(reader.result) as ConfirmationReportData;
        if (!parsed || typeof parsed !== 'object' || !('directorate' in parsed)) {
          throw new Error('invalid');
        }
        const merged: ConfirmationReportData = {
          ...createDefaultConfirmationReport(`conf_${Date.now()}`, profile),
          ...parsed,
          id: `conf_${Date.now()}`,
          updatedAt: Date.now(),
        };
        onImportReport(merged);
        onShowToast('تم استيراد بيانات محضر التثبيت بنجاح.');
      } catch {
        onShowToast('تعذر قراءة ملف المحضر. تأكد من صيغة الملف.');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleClearOrDelete = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(
        () => setConfirmReset(false),
        4000
      );
      return;
    }
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    setConfirmReset(false);
    if (reports.length > 1) {
      onDeleteReport(activeReport.id);
      onShowToast('تم حذف محضر التثبيت.');
    } else {
      onUpdateReport(createDefaultConfirmationReport(activeReport.id, profile));
      onShowToast('تم مسح بيانات المحضر الحالي.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Control Toolbar matching Editor View */}
      <section className="rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Report Selector & New Report */}
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <FileText className="h-4 w-4 text-cyan-700" />
              <span>محضر التثبيت:</span>
              <select
                value={activeReport.id}
                onChange={(e) => onSelectReport(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-cyan-700 focus:outline-none cursor-pointer"
              >
                {reports.map((rep, idx) => (
                  <option key={rep.id} value={rep.id}>
                    {rep.approved ? '✓ ' : ''}
                    {rep.candidateName.trim()
                      ? `${idx + 1}. ${rep.candidateName.trim()}`
                      : `محضر تثبيت ${idx + 1} (بدون اسم)`}
                    {rep.approved ? ' (معتمد)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={onAddReport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 text-cyan-700" />
              <span>محضر جديد</span>
            </button>

            {activeReport.approved && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>معتمد</span>
              </span>
            )}
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {!activeReport.approved && (
              <>
                <button
                  type="button"
                  onClick={() => setTextEditMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    textEditMode
                      ? 'border-amber-600 bg-amber-50 text-amber-900'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <PencilLine className="h-3.5 w-3.5" />
                  <span>{textEditMode ? 'إنهاء حذف النصوص' : 'تعديل وحذف النصوص'}</span>
                </button>

                {activeReport.hiddenBlocks.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRestoreHiddenBlocks}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-cyan-800 hover:bg-cyan-50 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>استعادة المحذوف ({activeReport.hiddenBlocks.length})</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleApplyProfile}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Building2 className="h-3.5 w-3.5 text-cyan-700" />
                  <span>جلب بيانات المؤسسة</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleToggleApprove}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeReport.approved
                  ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  : 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800'
              }`}
            >
              {activeReport.approved ? (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  <span>إلغاء الاعتماد للتعديل</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>اعتماد المحضر</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportSingleJSON}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-emerald-700" />
              <span>حفظ ملف</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-slate-600" />
              <span>فتح ملف</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportSingleJSON}
              className="hidden"
            />

            {!activeReport.approved && (
              <button
                type="button"
                onClick={handleClearOrDelete}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  confirmReset
                    ? 'border-red-600 bg-red-600 text-white'
                    : 'border-slate-300 bg-white text-red-700 hover:bg-red-50'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  {confirmReset
                    ? 'اضغط للتأكيد'
                    : reports.length > 1
                    ? 'حذف المحضر'
                    : 'مسح الحقول'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Second Row: Eco print, Score Summary & Zoom */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-700">
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={ecoPrint}
                onChange={(e) => onChangeEcoPrint(e.target.checked)}
                className="h-4 w-4 accent-cyan-700"
              />
              <span>توفير الحبر عند الطباعة</span>
            </label>
            <span className="text-slate-500">
              {activeReport.approved
                ? 'المحضر معتمد وجاهز للطباعة (اضغط إلغاء الاعتماد للتعديل)'
                : 'اضغط على أي نص أو عنوان لتعديله مباشرة، أو فعّل «تعديل وحذف النصوص» لحذف الفقرات'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span>
                التطبيقي:{' '}
                {totals.hasPractical ? formatScore(totals.practicalTotal) : '—'}{' '}
                / 40
              </span>
              <span aria-hidden="true">·</span>
              <span>
                الشفوي: {totals.hasOral ? formatScore(totals.oral) : '—'} / 20
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-800">
                المجموع:{' '}
                {totals.hasAnyScore ? formatScore(totals.grandTotal) : '—'} / 60
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => {
                  setAutoFit(false);
                  setZoom((z) =>
                    Math.max(0.45, Math.round((z - 0.1) * 100) / 100)
                  );
                }}
                className="rounded p-1 text-slate-700 hover:bg-white cursor-pointer"
                aria-label="تصغير"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setAutoFit(true)}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold tabular-nums cursor-pointer ${
                  autoFit ? 'bg-white text-cyan-800 shadow-sm' : 'text-slate-700'
                }`}
              >
                {autoFit ? 'ملاءمة' : `${Math.round(zoom * 100)}%`}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoFit(false);
                  setZoom((z) =>
                    Math.min(1.35, Math.round((z + 0.1) * 100) / 100)
                  );
                }}
                className="rounded p-1 text-slate-700 hover:bg-white cursor-pointer"
                aria-label="تكبير"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 2-Page A4 Stage */}
      <div
        ref={stageRef}
        className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-slate-200/70 p-3 sm:p-5 flex justify-center"
      >
        <div className="origin-top" style={{ zoom }}>
          <ConfirmationReportSheet
            report={activeReport}
            interactive
            textEditMode={textEditMode}
            onChange={onUpdateReport}
          />
        </div>
      </div>
    </div>
  );
};
