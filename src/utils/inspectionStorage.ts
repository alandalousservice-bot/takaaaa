import { TeacherProfile } from '../types/assessment';
import { InspectionReportData } from '../types/inspection';

const INSPECTION_REPORTS_KEY = 'eps_card_v2_inspection_reports';

export function createDefaultInspectionReport(
  id: string = `insp_${Date.now()}`,
  profile?: TeacherProfile
): InspectionReportData {
  const defaultSchool =
    profile?.school && !profile.school.includes('...') ? profile.school : '';
  const defaultSubject = profile?.subject || 'التربية البدنية والرياضية';
  const defaultYear = profile?.academicYear || '2026/2027';

  return {
    id,
    updatedAt: Date.now(),
    approved: false,
    hiddenBlocks: [],

    republicTitle: 'الجمهورية الجزائرية الديمقراطية الشعبية',
    ministryTitle: 'وزارة التربية الوطنية',
    directorate: 'مديرية التربية لولاية: سطيف',
    inspectorateLabel: 'مفتشية التعليم الابتدائي',
    districtLabel: 'المقاطعة: 07',
    schoolLabel: 'المؤسسة: ابتدائية',
    schoolName: defaultSchool,
    municipalityLabel: 'البلدية:',
    municipalityName: 'عين أزال',
    dairaLabel: 'الدائرة:',
    dairaName: 'عين أزال',
    reportTitle: 'التقرير التربوي',
    reportSubtitle: 'لأستاذ التعليم الابتدائي',

    subjectLabel: 'المادّة:',
    subject: defaultSubject,
    academicYearLabel: 'السّنة الدراسية:',
    academicYear: defaultYear,
    fullNameLabel: 'الاسم واللقب:',
    fullName: '',
    maidenNameLabel: 'لقب الآنسة:',
    maidenName: '',
    nationalityLabel: 'الجنسيّة:',
    nationality: 'جزائرية',
    birthInfoLabel: 'تاريخ ومكان الازدياد:',
    birthInfo: '',
    appointmentDateLabel: 'التعيين:',
    appointmentDate: '',
    rankFrameLabel: 'الإطار:',
    rankFrame: 'أستاذ.ت.ا.متربص',
    gradeCategoryLabel: 'الصنف:',
    gradeCategory: '',
    stepGradeLabel: 'الدّرجة:',
    stepGrade: '',
    effectiveDateLabel: 'تاريخ السريان:',
    effectiveDate: '',
    qualificationLabel: 'المؤهل العلمي:',
    qualification: '',
    lastInspectionLabel: 'آخر تفتيش:',
    lastInspection: '',
    markLabel: 'العلامة:',
    mark: '',

    conditionsHeading: 'ظروف التفتيش:',
    inspectionDateLabel: 'تاريخ التفتيش:',
    inspectionDate: '',
    sessionDurationLabel: 'مدّة الحصّة:',
    sessionDuration: '60د',
    classLevelLabel: 'القسم: السنة',
    classLevel: '',
    classLevelSuffix: 'ابتدائي',
    studentCountLabel: 'عدد التلاميذ:',
    studentCount: '',
    studentCountSuffix: 'تلميذ',
    fieldValidityHeading: 'الميدان هل هو صالح من حيث:',
    floorLabel: 'الأرضية:',
    floorValue: 'مقبولة',
    markingLabel: 'التخطيط:',
    markingValue: 'موجود',
    safetyLabel: 'السلامة:',
    safetyValue: 'موجودة',
    locationLabel: 'الموقع:',
    locationValue: 'ساحة المدرسة',

    lessonPrepHeading: 'تحضير الدرس:',
    lessonFieldLabel: 'الميدان:',
    lessonField: 'الهيكلة والبناء',
    lessonObjectiveLabel: 'هدف الدرس:',
    lessonObjective: 'يقوم المتعلم بصيانة الأدوات وحفظها',
    teachingUnitHeading: 'الوحدة التعليمية:',
    teachingUnitExistsLabel: 'هل هي موجودة؟:',
    teachingUnitExists: '',
    teachingUnitValueLabel: 'قيمتها:',
    teachingUnitValue: 'مقبولة',
    learningUnitHeading: 'الوحدة التعلّمية:',
    learningUnitExistsLabel: 'هل هي موجودة؟:',
    learningUnitExists: '',
    learningUnitPracticalValueLabel: 'تقدير قيمتها العملية:',
    learningUnitPracticalValue: '',
    annualDistHeading: 'التوزيع السنوي:',
    annualDistExistsLabel: 'هل هو موجود ومحترم؟:',
    annualDistExists: 'حسب المنهاج',
    annualDistProgramLabel: 'هل يعمل بتوجيهات البرنامج الرسمي؟:',
    annualDistProgram: '',

    progressionHeading: 'التدرج في التعلم ومراحل الحصّة:',
    progressionNotes: '',
    classOrgHeading: 'تنظيم القسم (التفويج):',
    classOrgNotes: '',
    spaceUseHeading: 'استغلال المساحة والوسائل التعليمية:',
    spaceUseNotes: '',
    lessonAppHeading: 'التطبيق على الدرس:',
    lessonAppExistsLabel: 'هل هو موجود ؟:',
    lessonAppExists: '',
    lessonAppSuitableLabel: 'هل هو مناسب؟:',
    lessonAppSuitable: '',
    supervisionHeading: 'تقدير الإشراف على الحصّة:',
    explanationLabel: 'الشرح والعرض:',
    explanationValue: '',
    correctionLabel: 'التصحيح والتوجيه:',
    correctionValue: '',
    disciplineLabel: 'التنظيم والانضباط:',
    disciplineValue: '',
    participationPromptLabel: 'تنشيط المشاركة:',
    participationPromptValue: '',
    studentParticipationLabel: 'تقدير مشاركة التلاميذ:',
    studentParticipationValue: '',
    teachingAidsHeading: 'الوسائل التعليمية:',
    teachingAidsNotes: '',

    dailyLogHeading: 'دفتر اليومي:',
    dailyLogUsedLabel: 'هل هو مستعمل حسب التوجيهات التربوية ؟:',
    dailyLogUsed: '',
    studentWorkHeading: 'مراقبة أعمال التلاميذ:',
    absencesCheckedLabel: 'الغيابات، هل هي مراقبة؟:',
    absencesChecked: '',
    absencesRecordedLabel: 'هل هي مسجلة باستمرار ؟:',
    absencesRecorded: '',

    guidanceBoxTitle: 'الإرشادات التربوية',
    guidanceIntroPrefix: 'من خلال زيارتنا للأستاذ :',
    visitedTeacher: '',
    guidanceIntroSchoolPrefix: 'بمدرسة :',
    visitedSchool: defaultSchool,
    guidanceIntroFieldPrefix: 'والذي وجدناه يسير وحدة تعليمية في ميدان',
    visitedField: 'الهيكلة و البناء',
    guidanceIntroSuffix:
      'و بعد متابعة أطوار الحصة و مناقشة الأستاذ، نقدم له التوصيات و النصائح التالية للعمل بها مستقبلا:',

    pedagogicalGuidanceHeading: 'التوجيهات التربوية:',
    pedagogicalBullets: ['', '', '', '', ''],
    practicalGuidanceHeading: 'الجانب الميداني العملي:',
    practicalBullets: ['', '', '', '', '', '', '', ''],

    conclusionHeading: 'الخلاصة:',
    conclusionText:
      'عموما الأستاذ حضوره في الميدان كان إيجابيا، مما أضفى على الحصة روح التنافس العالية ونثمن مجهوده ونأمل فيه خيراً، بارك الله فيك بالتوفيق إن شاء الله.',
    generalAppreciationLabel:
      'التقدير العام بعد حضور الدرس، والاطلاع على الملف الإداري، ومناقشة الأستاذ(ة):',
    generalAppreciation: '',
    markInWordsLabel: 'العلامة بالحروف:',
    markInWords: 'زيارة متابعة وتوجيه',
    markInDigitsLabel: 'بالأرقام:',
    markInDigits: '',
    authorTitleLabel: 'تقرير حرره مفتش مادة:',
    authorSubject: defaultSubject,
    authorNameLabel: 'السيد:',
    authorName: 'رواق مصطفى',
    authorDateLabel: 'بتاريخ:',
    authorDate: '',
    signatureLabel: 'الإمضاء',
  };
}

export function loadInspectionReports(
  profile?: TeacherProfile
): InspectionReportData[] {
  try {
    const raw = localStorage.getItem(INSPECTION_REPORTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as InspectionReportData[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) => ({
          ...createDefaultInspectionReport(item.id, profile),
          ...item,
          hiddenBlocks: Array.isArray(item.hiddenBlocks) ? item.hiddenBlocks : [],
          pedagogicalBullets: Array.isArray(item.pedagogicalBullets)
            ? item.pedagogicalBullets
            : ['', '', '', '', ''],
          practicalBullets: Array.isArray(item.practicalBullets)
            ? item.practicalBullets
            : ['', '', '', '', '', '', '', ''],
        }));
      }
    }
  } catch {
    // fallback
  }
  return [createDefaultInspectionReport('insp_1', profile)];
}

export function saveInspectionReports(reports: InspectionReportData[]): void {
  try {
    localStorage.setItem(INSPECTION_REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // ignore
  }
}
