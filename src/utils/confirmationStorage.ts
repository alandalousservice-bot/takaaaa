import { TeacherProfile } from '../types/assessment';
import { ConfirmationReportData } from '../types/confirmation';
import { formatScore, parseScore } from './storage';

const CONFIRMATION_REPORTS_KEY = 'eps_card_v2_confirmation_reports';

export function createDefaultConfirmationReport(
  id: string = `conf_${Date.now()}`,
  profile?: TeacherProfile
): ConfirmationReportData {
  const defaultSchool =
    profile?.school && !profile.school.includes('...') ? profile.school : '';
  const defaultSubject = profile?.subject || 'التربية البدنية والرياضية';

  return {
    id,
    updatedAt: Date.now(),
    approved: false,
    hiddenBlocks: [],

    republicTitle: 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministryTitle: 'وزارة التربية الوطنية',
    directorate: 'مديرية التربية لولاية سطيف',
    serviceLabel: 'مصلحة التكوين و التفتيش',
    officeLabel: 'مكتب التفتيش',
    reportNumberPrefix: '/1.2.6/',
    reportNumber: '',
    reportTitle: 'محضر خاص بتثبيت أساتذة التعليم الابتدائي',
    reportSubtitle: 'شهادة الكفاءة للأستاذية في التعليم الابتدائي',
    legalPreamble:
      'طبقا للقرار الوزاري المشترك رقم 820 /و.ت.و/أ.خ.و/ المؤرخ في 1991/11/09 المعدل والمتمم بالقرار الوزاري المشترك رقم 01/و.ت.و/أ.خ.م/ المؤرخ في 1996/02/14 و القرار الوزاري المشترك المؤرخ في 1999/08/09 و الصادر في الجريدة الرسمية بتاريخ 1999/09/22 تحت رقم 67 و القرار الوزاري المؤرخ في 25 أكتوبر 2010 المحدد لكيفيات تنظيم امتحان ترسيم موظفي التعليم.',

    committeeHeading: 'اجتمعت لجنة امتحان شهادة الكفاءة الأستاذية للتعليم الابتدائي',
    examDate: '',
    examSchool: defaultSchool,
    examCity: 'عين أزال',
    wilaya: 'ولاية سطيف',
    presidentName: '',
    presidentSubject: defaultSubject,
    member1Name: '',
    member1School: defaultSchool,
    member2Name: '',
    member2SchoolType: 'ابتدائية / متوسطة',
    member2School: '',

    candidateHeading:
      'لإجراء الامتحان التطبيقي لشهادة الكفاءة الأستاذية في التعليم الابتدائي على:',
    candidateName: '',
    birthDate: '',
    birthPlace: '',
    diploma: '',
    traineeSince: '',
    decisionNumber: '',
    financialVisaNumber: '',
    financialVisaDate: '',

    practicalHeading: '1/ الاختبار التطبيقي:',
    practicalSubnote: 'يقدم المترشح (ة) درسان في قسمين مختلفين.',
    lesson1Topic: 'الحركات القاعدية',
    lesson1Objective: '',
    lesson1Class: '',
    lesson1From: '',
    lesson1To: '',
    lesson1Score: '',
    lesson2Topic: 'الحركات القاعدية',
    lesson2Objective: '',
    lesson2Class: '',
    lesson2From: '',
    lesson2To: '',
    lesson2Score: '',

    oralHeading: '2/ الاختبار الشفوي:',
    oralSubnote:
      'يلي الاختبارات التطبيقية مباشرة ويتمثل في مساءلة المترشح(ة) حول مسائل التربية وعلم النفس والتشريع المدرسي.',
    oralNotes: '',
    oralScore: '',

    culturalLabel: 'قيمة المترشح(ة) الثقافية:',
    culturalValue: '',
    pedagogicalLabel: 'قيمة المترشح(ة) التربوية:',
    pedagogicalValue: '',
    grandTotalLabel: 'المجموع:',

    remarksHeading: 'خلاصة الملاحظات والتوجيهات',
    remarksSummary: '',
    finalEvalHeading: 'التقدير العام والتقييم النهائي:',
    finalEvaluation: '',
    proposalLeadText:
      'لأجل ما سبق قررت اللجنة وبعد المداولة أن تقترح على السيد مدير التربية:',
    proposalAcceptedLabel: 'قبول المترشح(ة)',
    proposalDeferredLabel: 'تأجيل المترشح(ة)',
    proposalRejectedLabel: 'رفض المترشح(ة)',
    proposal: '',
    signaturesHeading: 'إمضاء أعضاء اللجنة',
    presidentSignatureName: '',
    member1SignatureName: '',
    member2SignatureName: '',
    directorDecisionLabel: 'قرار السيد مدير التربية:',
    directorDecision: '',
    signedAtPrefix: 'سطيف في:',
    signedAtDate: '',
    footerLine1: 'ع/مدير التربية',
    footerLine2: 'رئيس مصلحة التكوين والتفتيش',
  };
}

export function loadConfirmationReports(
  profile?: TeacherProfile
): ConfirmationReportData[] {
  try {
    const raw = localStorage.getItem(CONFIRMATION_REPORTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ConfirmationReportData[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) => ({
          ...createDefaultConfirmationReport(item.id, profile),
          ...item,
          hiddenBlocks: Array.isArray(item.hiddenBlocks) ? item.hiddenBlocks : [],
        }));
      }
    }
  } catch {
    // fallback to default
  }
  return [createDefaultConfirmationReport('conf_1', profile)];
}

export function saveConfirmationReports(reports: ConfirmationReportData[]): void {
  try {
    localStorage.setItem(CONFIRMATION_REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // ignore quota errors
  }
}

export interface ConfirmationTotals {
  lesson1: number;
  lesson2: number;
  practicalTotal: number;
  hasPractical: boolean;
  oral: number;
  hasOral: boolean;
  grandTotal: number;
  hasAnyScore: boolean;
}

export function calcConfirmationTotals(
  report: ConfirmationReportData
): ConfirmationTotals {
  const hasL1 = report.lesson1Score.trim() !== '';
  const hasL2 = report.lesson2Score.trim() !== '';
  const hasOral = report.oralScore.trim() !== '';

  const lesson1 = hasL1 ? parseScore(report.lesson1Score) : 0;
  const lesson2 = hasL2 ? parseScore(report.lesson2Score) : 0;
  const oral = hasOral ? parseScore(report.oralScore) : 0;

  const practicalTotal = Math.round((lesson1 + lesson2) * 100) / 100;
  const grandTotal = Math.round((practicalTotal + oral) * 100) / 100;

  return {
    lesson1,
    lesson2,
    practicalTotal,
    hasPractical: hasL1 || hasL2,
    oral,
    hasOral,
    grandTotal,
    hasAnyScore: hasL1 || hasL2 || hasOral,
  };
}

export function clampScoreInput(rawVal: string, maxVal: number): string {
  const sanitized = rawVal.replace(/[^\d.,]/g, '');
  if (sanitized !== '' && !sanitized.endsWith('.') && !sanitized.endsWith(',')) {
    const numeric = parseScore(sanitized);
    if (numeric > maxVal) {
      return formatScore(maxVal);
    }
  }
  return sanitized;
}
