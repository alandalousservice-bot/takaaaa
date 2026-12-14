import React, { useEffect, useRef, useState } from 'react';
import { Printer, Check } from 'lucide-react';
import { getContrastTextForHex } from './data/curriculum';
import { TeacherProfile, ThemeColors } from './types/assessment';
import {
  loadTeacherProfile,
  loadThemeColors,
  saveTeacherProfile,
  saveThemeColors,
} from './utils/storage';
import { AppearancePanel } from './components/AppearancePanel';
import { ConfirmationReportView } from './components/ConfirmationReportView';
import { ConfirmationReportSheet } from './components/ConfirmationReportSheet';
import { ConfirmationReportData } from './types/confirmation';
import {
  createDefaultConfirmationReport,
  loadConfirmationReports,
  saveConfirmationReports,
} from './utils/confirmationStorage';
import { InspectionReportView } from './components/InspectionReportView';
import { InspectionReportSheet } from './components/InspectionReportSheet';
import { InspectionReportData } from './types/inspection';
import {
  createDefaultInspectionReport,
  loadInspectionReports,
  saveInspectionReports,
} from './utils/inspectionStorage';

type ActiveView = 'confirmation' | 'inspection';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    try {
      const saved = sessionStorage.getItem('eps_active_report_view');
      return saved === 'inspection' ? 'inspection' : 'confirmation';
    } catch {
      return 'confirmation';
    }
  });

  const [profile, setProfile] = useState<TeacherProfile>(() =>
    loadTeacherProfile()
  );
  const [colors, setColors] = useState<ThemeColors>(() => loadThemeColors());

  const [confirmationReports, setConfirmationReports] = useState<
    ConfirmationReportData[]
  >(() => loadConfirmationReports(profile));
  const [activeConfirmationId, setActiveConfirmationId] = useState<string>(
    () => loadConfirmationReports(profile)[0]?.id || 'conf_1'
  );

  const [inspectionReports, setInspectionReports] = useState<
    InspectionReportData[]
  >(() => loadInspectionReports(profile));
  const [activeInspectionId, setActiveInspectionId] = useState<string>(
    () => loadInspectionReports(profile)[0]?.id || 'insp_1'
  );

  const [ecoPrint, setEcoPrint] = useState<boolean>(() => {
    try {
      return localStorage.getItem('eps_eco_print') !== '0';
    } catch {
      return true;
    }
  });

  const [appearanceOpen, setAppearanceOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(
      () => setToastMessage(null),
      2800
    );
  };

  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--sheet-title', colors.title);
    root.setProperty('--sheet-title-text', getContrastTextForHex(colors.title));
    root.setProperty('--sheet-head', colors.head);
    root.setProperty('--sheet-sub', colors.sub);
    root.setProperty('--sheet-zebra', colors.zebra);
    root.setProperty('--sheet-sum', colors.sum);
    root.setProperty('--sheet-line', colors.line);
    saveThemeColors(colors);
  }, [colors]);

  useEffect(() => {
    document.body.classList.toggle('eco-print', ecoPrint);
    try {
      localStorage.setItem('eps_eco_print', ecoPrint ? '1' : '0');
    } catch {
      // ignore
    }
  }, [ecoPrint]);

  useEffect(() => {
    try {
      sessionStorage.setItem('eps_active_report_view', activeView);
    } catch {
      // ignore
    }
  }, [activeView]);

  const activeConfirmationReport =
    confirmationReports.find((r) => r.id === activeConfirmationId) ??
    confirmationReports[0];

  const activeInspectionReport =
    inspectionReports.find((r) => r.id === activeInspectionId) ??
    inspectionReports[0];

  const handleProfileChange = (nextProfile: TeacherProfile) => {
    setProfile(nextProfile);
    saveTeacherProfile(nextProfile);
  };

  const applyProfileToCurrent = () => {
    const cleanSchool =
      profile.school && !profile.school.includes('...') ? profile.school : '';
    if (activeView === 'confirmation') {
      if (activeConfirmationReport.approved) {
        showToast('المحضر الحالي معتمد. قم بإلغاء الاعتماد للتعديل.');
        return;
      }
      handleUpdateConfirmationReport({
        ...activeConfirmationReport,
        examSchool: cleanSchool || activeConfirmationReport.examSchool,
        presidentSubject:
          profile.subject || activeConfirmationReport.presidentSubject,
      });
    } else {
      if (activeInspectionReport.approved) {
        showToast('التقرير الحالي معتمد. قم بإلغاء الاعتماد للتعديل.');
        return;
      }
      handleUpdateInspectionReport({
        ...activeInspectionReport,
        schoolName: cleanSchool || activeInspectionReport.schoolName,
        visitedSchool: cleanSchool || activeInspectionReport.visitedSchool,
        subject: profile.subject || activeInspectionReport.subject,
        authorSubject: profile.subject || activeInspectionReport.authorSubject,
        academicYear:
          profile.academicYear || activeInspectionReport.academicYear,
      });
    }
    showToast('تم تحديث بيانات المؤسسة والمادة في التقرير الحالي.');
  };

  const applyProfileToAll = () => {
    const cleanSchool =
      profile.school && !profile.school.includes('...') ? profile.school : '';

    const nextConf = confirmationReports.map((rep) =>
      rep.approved
        ? rep
        : {
            ...rep,
            examSchool: cleanSchool || rep.examSchool,
            presidentSubject: profile.subject || rep.presidentSubject,
            updatedAt: Date.now(),
          }
    );
    setConfirmationReports(nextConf);
    saveConfirmationReports(nextConf);

    const nextInsp = inspectionReports.map((rep) =>
      rep.approved
        ? rep
        : {
            ...rep,
            schoolName: cleanSchool || rep.schoolName,
            visitedSchool: cleanSchool || rep.visitedSchool,
            subject: profile.subject || rep.subject,
            authorSubject: profile.subject || rep.authorSubject,
            academicYear: profile.academicYear || rep.academicYear,
            updatedAt: Date.now(),
          }
    );
    setInspectionReports(nextInsp);
    saveInspectionReports(nextInsp);

    showToast('تم تعميم بيانات المؤسسة والمادة على جميع التقارير غير المعتمدة.');
  };

  const handleUpdateConfirmationReport = (next: ConfirmationReportData) => {
    const updated = confirmationReports.map((r) =>
      r.id === next.id ? next : r
    );
    setConfirmationReports(updated);
    saveConfirmationReports(updated);
  };

  const handleAddConfirmationReport = () => {
    const fresh = createDefaultConfirmationReport(`conf_${Date.now()}`, profile);
    const updated = [...confirmationReports, fresh];
    setConfirmationReports(updated);
    saveConfirmationReports(updated);
    setActiveConfirmationId(fresh.id);
    showToast('تم إنشاء محضر تثبيت جديد.');
  };

  const handleDeleteConfirmationReport = (id: string) => {
    const remaining = confirmationReports.filter((r) => r.id !== id);
    const nextList =
      remaining.length > 0
        ? remaining
        : [createDefaultConfirmationReport('conf_1', profile)];
    setConfirmationReports(nextList);
    saveConfirmationReports(nextList);
    setActiveConfirmationId(nextList[0].id);
  };

  const handleImportConfirmationReport = (imported: ConfirmationReportData) => {
    const updated = [...confirmationReports, imported];
    setConfirmationReports(updated);
    saveConfirmationReports(updated);
    setActiveConfirmationId(imported.id);
  };

  const handleUpdateInspectionReport = (next: InspectionReportData) => {
    const updated = inspectionReports.map((r) =>
      r.id === next.id ? next : r
    );
    setInspectionReports(updated);
    saveInspectionReports(updated);
  };

  const handleAddInspectionReport = () => {
    const fresh = createDefaultInspectionReport(`insp_${Date.now()}`, profile);
    const updated = [...inspectionReports, fresh];
    setInspectionReports(updated);
    saveInspectionReports(updated);
    setActiveInspectionId(fresh.id);
    showToast('تم إنشاء تقرير زيارة تفتيش جديد.');
  };

  const handleDeleteInspectionReport = (id: string) => {
    const remaining = inspectionReports.filter((r) => r.id !== id);
    const nextList =
      remaining.length > 0
        ? remaining
        : [createDefaultInspectionReport('insp_1', profile)];
    setInspectionReports(nextList);
    saveInspectionReports(nextList);
    setActiveInspectionId(nextList[0].id);
  };

  const handleImportInspectionReport = (imported: InspectionReportData) => {
    const updated = [...inspectionReports, imported];
    setInspectionReports(updated);
    saveInspectionReports(updated);
    setActiveInspectionId(imported.id);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('confirmation');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            المقاطعة عين أزال 7
          </a>

          {/* Zone 2: Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setActiveView('confirmation')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'confirmation'
                  ? 'border-cyan-700 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              زيارة التثبيت
            </button>
            <button
              type="button"
              onClick={() => setActiveView('inspection')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activeView === 'inspection'
                  ? 'border-cyan-700 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              زيارة التفتيش
            </button>
            <button
              type="button"
              onClick={() => setAppearanceOpen(true)}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-slate-900 transition-colors cursor-pointer"
            >
              الألوان والبيانات
            </button>
          </nav>

          {/* Zone 3: Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-cyan-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>طباعة التقرير</span>
            </button>
          </div>
        </div>

        {/* Mobile Secondary View Switcher */}
        <div className="flex md:hidden items-center gap-1 border-t border-slate-100 bg-slate-50 px-3 py-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveView('confirmation')}
            className={`rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
              activeView === 'confirmation'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            زيارة التثبيت
          </button>
          <button
            type="button"
            onClick={() => setActiveView('inspection')}
            className={`rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
              activeView === 'inspection'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600'
            }`}
          >
            زيارة التفتيش
          </button>
          <button
            type="button"
            onClick={() => setAppearanceOpen(true)}
            className="rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 text-slate-600"
          >
            الألوان والبيانات
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="no-print mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        {activeView === 'confirmation' && (
          <ConfirmationReportView
            reports={confirmationReports}
            activeReportId={activeConfirmationReport.id}
            profile={profile}
            ecoPrint={ecoPrint}
            onChangeEcoPrint={setEcoPrint}
            onSelectReport={setActiveConfirmationId}
            onUpdateReport={handleUpdateConfirmationReport}
            onAddReport={handleAddConfirmationReport}
            onDeleteReport={handleDeleteConfirmationReport}
            onImportReport={handleImportConfirmationReport}
            onShowToast={showToast}
          />
        )}

        {activeView === 'inspection' && (
          <InspectionReportView
            reports={inspectionReports}
            activeReportId={activeInspectionReport.id}
            profile={profile}
            ecoPrint={ecoPrint}
            onChangeEcoPrint={setEcoPrint}
            onSelectReport={setActiveInspectionId}
            onUpdateReport={handleUpdateInspectionReport}
            onAddReport={handleAddInspectionReport}
            onDeleteReport={handleDeleteInspectionReport}
            onImportReport={handleImportInspectionReport}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Dedicated Print Container */}
      <div className="hidden print:block print-only-container">
        {activeView === 'confirmation' ? (
          <ConfirmationReportSheet
            report={activeConfirmationReport}
            interactive={false}
          />
        ) : (
          <InspectionReportSheet
            report={activeInspectionReport}
            interactive={false}
          />
        )}
      </div>

      {/* Appearance & Profile Drawer */}
      <AppearancePanel
        open={appearanceOpen}
        colors={colors}
        profile={profile}
        onClose={() => setAppearanceOpen(false)}
        onChangeColors={setColors}
        onChangeProfile={handleProfileChange}
        onApplyProfileToCurrent={applyProfileToCurrent}
        onApplyProfileToAll={applyProfileToAll}
      />

      {/* Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          <Check className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
