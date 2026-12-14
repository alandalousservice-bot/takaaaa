export interface InspectionReportData {
  id: string;
  updatedAt: number;
  approved: boolean;
  approvedAt?: number;
  hiddenBlocks: string[];

  // Page 1 Header
  republicTitle: string;
  ministryTitle: string;
  directorate: string;
  inspectorateLabel: string;
  districtLabel: string;
  schoolLabel: string;
  schoolName: string;
  municipalityLabel: string;
  municipalityName: string;
  dairaLabel: string;
  dairaName: string;
  reportTitle: string;
  reportSubtitle: string;

  // Teacher & Administrative Info Grid
  subjectLabel: string;
  subject: string;
  academicYearLabel: string;
  academicYear: string;
  fullNameLabel: string;
  fullName: string;
  maidenNameLabel: string;
  maidenName: string;
  nationalityLabel: string;
  nationality: string;
  birthInfoLabel: string;
  birthInfo: string;
  appointmentDateLabel: string;
  appointmentDate: string;
  rankFrameLabel: string;
  rankFrame: string;
  gradeCategoryLabel: string;
  gradeCategory: string;
  stepGradeLabel: string;
  stepGrade: string;
  effectiveDateLabel: string;
  effectiveDate: string;
  qualificationLabel: string;
  qualification: string;
  lastInspectionLabel: string;
  lastInspection: string;
  markLabel: string;
  mark: string;

  // Page 1 Right Column: ظروف التفتيش & تحضير الدرس
  conditionsHeading: string;
  inspectionDateLabel: string;
  inspectionDate: string;
  sessionDurationLabel: string;
  sessionDuration: string;
  classLevelLabel: string;
  classLevel: string;
  classLevelSuffix: string;
  studentCountLabel: string;
  studentCount: string;
  studentCountSuffix: string;
  fieldValidityHeading: string;
  floorLabel: string;
  floorValue: string;
  markingLabel: string;
  markingValue: string;
  safetyLabel: string;
  safetyValue: string;
  locationLabel: string;
  locationValue: string;

  lessonPrepHeading: string;
  lessonFieldLabel: string;
  lessonField: string;
  lessonObjectiveLabel: string;
  lessonObjective: string;
  teachingUnitHeading: string;
  teachingUnitExistsLabel: string;
  teachingUnitExists: string;
  teachingUnitValueLabel: string;
  teachingUnitValue: string;
  learningUnitHeading: string;
  learningUnitExistsLabel: string;
  learningUnitExists: string;
  learningUnitPracticalValueLabel: string;
  learningUnitPracticalValue: string;
  annualDistHeading: string;
  annualDistExistsLabel: string;
  annualDistExists: string;
  annualDistProgramLabel: string;
  annualDistProgram: string;

  // Page 1 Left Column: التدرج ومراحل الحصة & تقدير الإشراف
  progressionHeading: string;
  progressionNotes: string;
  classOrgHeading: string;
  classOrgNotes: string;
  spaceUseHeading: string;
  spaceUseNotes: string;
  lessonAppHeading: string;
  lessonAppExistsLabel: string;
  lessonAppExists: string;
  lessonAppSuitableLabel: string;
  lessonAppSuitable: string;
  supervisionHeading: string;
  explanationLabel: string;
  explanationValue: string;
  correctionLabel: string;
  correctionValue: string;
  disciplineLabel: string;
  disciplineValue: string;
  participationPromptLabel: string;
  participationPromptValue: string;
  studentParticipationLabel: string;
  studentParticipationValue: string;
  teachingAidsHeading: string;
  teachingAidsNotes: string;

  // Page 2 Top Strip
  dailyLogHeading: string;
  dailyLogUsedLabel: string;
  dailyLogUsed: string;
  studentWorkHeading: string;
  absencesCheckedLabel: string;
  absencesChecked: string;
  absencesRecordedLabel: string;
  absencesRecorded: string;

  // Page 2 Middle: الإرشادات التربوية
  guidanceBoxTitle: string;
  guidanceIntroPrefix: string;
  visitedTeacher: string;
  guidanceIntroSchoolPrefix: string;
  visitedSchool: string;
  guidanceIntroFieldPrefix: string;
  visitedField: string;
  guidanceIntroSuffix: string;

  pedagogicalGuidanceHeading: string;
  pedagogicalBullets: string[];
  practicalGuidanceHeading: string;
  practicalBullets: string[];

  // Page 2 Footer: الخلاصة
  conclusionHeading: string;
  conclusionText: string;
  generalAppreciationLabel: string;
  generalAppreciation: string;
  markInWordsLabel: string;
  markInWords: string;
  markInDigitsLabel: string;
  markInDigits: string;
  authorTitleLabel: string;
  authorSubject: string;
  authorNameLabel: string;
  authorName: string;
  authorDateLabel: string;
  authorDate: string;
  signatureLabel: string;
}
