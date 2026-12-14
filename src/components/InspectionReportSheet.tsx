import React from 'react';
import { Plus, X } from 'lucide-react';
import { InspectionReportData } from '../types/inspection';

interface InspectionReportSheetProps {
  report: InspectionReportData;
  interactive?: boolean;
  textEditMode?: boolean;
  onChange?: (next: InspectionReportData) => void;
}

interface DottedInputProps {
  value: string;
  canEdit: boolean;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  align?: 'right' | 'center' | 'left';
  ariaLabel?: string;
}

const DottedInput: React.FC<DottedInputProps> = ({
  value,
  canEdit,
  onChange,
  placeholder = '',
  className = '',
  align = 'right',
  ariaLabel,
}) => {
  const textAlignClass =
    align === 'center'
      ? 'text-center'
      : align === 'left'
      ? 'text-left'
      : 'text-right';

  if (!canEdit) {
    return (
      <span className={`report-dotted-value ${textAlignClass} ${className}`}>
        {value.trim() ? value : '\u00A0'}
      </span>
    );
  }

  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={`report-dotted-input ${textAlignClass} ${className}`}
    />
  );
};

interface EditableTextProps {
  value: string;
  canEdit: boolean;
  onCommit: (val: string) => void;
  className?: string;
  as?: 'span' | 'div' | 'p' | 'h3';
}

const EditableText: React.FC<EditableTextProps> = ({
  value,
  canEdit,
  onCommit,
  className = '',
  as: Tag = 'span',
}) => {
  if (!canEdit) {
    return <Tag className={className}>{value}</Tag>;
  }

  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      onBlur={(e: React.FocusEvent<HTMLElement>) =>
        onCommit(e.currentTarget.textContent ?? '')
      }
      className={`a4-inline-edit ${className}`}
    >
      {value}
    </Tag>
  );
};

export const InspectionReportSheet: React.FC<InspectionReportSheetProps> = ({
  report,
  interactive = true,
  textEditMode = false,
  onChange,
}) => {
  const canEdit = interactive && !report.approved;
  const showDeleteControls = canEdit && textEditMode;

  const isHidden = (blockId: string) =>
    report.hiddenBlocks.includes(blockId);

  const hideBlock = (blockId: string) => {
    if (!canEdit || !onChange) return;
    if (report.hiddenBlocks.includes(blockId)) return;
    onChange({
      ...report,
      hiddenBlocks: [...report.hiddenBlocks, blockId],
      updatedAt: Date.now(),
    });
  };

  const updateField = <K extends keyof InspectionReportData>(
    key: K,
    value: InspectionReportData[K]
  ) => {
    if (!canEdit || !onChange) return;
    onChange({
      ...report,
      [key]: value,
      updatedAt: Date.now(),
    });
  };

  const updateBullet = (
    listKey: 'pedagogicalBullets' | 'practicalBullets',
    idx: number,
    val: string
  ) => {
    if (!canEdit || !onChange) return;
    const next = [...report[listKey]];
    next[idx] = val;
    updateField(listKey, next);
  };

  const deleteBullet = (
    listKey: 'pedagogicalBullets' | 'practicalBullets',
    idx: number
  ) => {
    if (!canEdit || !onChange) return;
    const next = report[listKey].filter((_, i) => i !== idx);
    updateField(listKey, next);
  };

  const addBullet = (listKey: 'pedagogicalBullets' | 'practicalBullets') => {
    if (!canEdit || !onChange) return;
    updateField(listKey, [...report[listKey], '']);
  };

  const renderDeleteButton = (blockId: string, label: string) =>
    showDeleteControls ? (
      <button
        type="button"
        onClick={() => hideBlock(blockId)}
        title={`حذف ${label}`}
        aria-label={`حذف ${label}`}
        className="no-print inline-flex h-4 w-4 items-center justify-center rounded-full bg-red-100 text-red-700 hover:bg-red-600 hover:text-white transition-colors shrink-0 cursor-pointer"
      >
        <X className="h-2.5 w-2.5" />
      </button>
    ) : null;

  return (
    <div className={interactive ? 'space-y-6' : ''}>
      {/* ==================== PAGE 1 ==================== */}
      <div className="a4-sheet a4-sheet-break report-sheet flex flex-col justify-between overflow-hidden">
        <div className="border-[1.5px] border-slate-900 flex-1 flex flex-col p-2.5">
          {/* Republic & Ministry Header */}
          {!isHidden('header_republic') && (
            <div className="text-center leading-snug pb-1">
              <div className="flex items-center justify-center gap-1.5">
                <EditableText
                  as="div"
                  value={report.republicTitle}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('republicTitle', v)}
                  className="text-[13.5px] font-bold"
                />
                {renderDeleteButton('header_republic', 'الترويسة الرسمية')}
              </div>
              <EditableText
                as="div"
                value={report.ministryTitle}
                canEdit={canEdit}
                onCommit={(v) => updateField('ministryTitle', v)}
                className="text-[12.5px] font-bold"
              />
            </div>
          )}

          {/* Administrative Strip (Right & Left) */}
          {!isHidden('header_admin') && (
            <div className="flex items-start justify-between text-[11px] font-bold leading-snug px-1 pb-1.5">
              <div className="space-y-0.5 text-right w-[45%]">
                <div className="flex items-center gap-1">
                  <EditableText
                    value={report.directorate}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('directorate', v)}
                  />
                  {renderDeleteButton('header_admin', 'بيانات المديرية والمدرسة')}
                </div>
                <EditableText
                  as="div"
                  value={report.inspectorateLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('inspectorateLabel', v)}
                />
                <EditableText
                  as="div"
                  value={report.districtLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('districtLabel', v)}
                  className="tabular-nums"
                />
              </div>

              <div className="space-y-0.5 text-right w-[42%]">
                <div className="flex items-baseline gap-1">
                  <EditableText
                    value={report.schoolLabel}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('schoolLabel', v)}
                    className="shrink-0"
                  />
                  <DottedInput
                    value={report.schoolName}
                    canEdit={canEdit}
                    onChange={(v) => updateField('schoolName', v)}
                    placeholder="................"
                    className="flex-1 min-w-0"
                    ariaLabel="المؤسسة"
                  />
                </div>
                <div className="flex items-baseline gap-1">
                  <EditableText
                    value={report.municipalityLabel}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('municipalityLabel', v)}
                    className="shrink-0"
                  />
                  <DottedInput
                    value={report.municipalityName}
                    canEdit={canEdit}
                    onChange={(v) => updateField('municipalityName', v)}
                    placeholder="................"
                    className="flex-1 min-w-0"
                    ariaLabel="البلدية"
                  />
                </div>
                <div className="flex items-baseline gap-1">
                  <EditableText
                    value={report.dairaLabel}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('dairaLabel', v)}
                    className="shrink-0"
                  />
                  <DottedInput
                    value={report.dairaName}
                    canEdit={canEdit}
                    onChange={(v) => updateField('dairaName', v)}
                    placeholder="عين أزال"
                    className="flex-1 min-w-0"
                    ariaLabel="الدائرة"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Framed Report Title */}
          {!isHidden('title_box') && (
            <div className="flex items-center justify-center gap-2 pb-1.5">
              <div className="a4-title-box text-center !py-1 !px-10 leading-snug">
                <EditableText
                  as="div"
                  value={report.reportTitle}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('reportTitle', v)}
                  className="text-[16px] font-bold"
                />
                <EditableText
                  as="div"
                  value={report.reportSubtitle}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('reportSubtitle', v)}
                  className="text-[14px] font-bold"
                />
              </div>
              {renderDeleteButton('title_box', 'عنوان التقرير')}
            </div>
          )}

          {/* 3-Column Teacher & Administrative Info Grid */}
          {!isHidden('teacher_info') && (
            <div className="grid grid-cols-3 gap-x-2.5 gap-y-1 text-[10.5px] leading-snug pb-1.5 px-1">
              {/* Row 1 */}
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.subjectLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('subjectLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.subject}
                  canEdit={canEdit}
                  onChange={(v) => updateField('subject', v)}
                  className="flex-1 min-w-0 font-bold"
                  ariaLabel="المادة"
                />
              </div>
              <div className="flex items-center justify-end">
                {renderDeleteButton('teacher_info', 'جدول معلومات الأستاذ')}
              </div>
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.academicYearLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('academicYearLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.academicYear}
                  canEdit={canEdit}
                  onChange={(v) => updateField('academicYear', v)}
                  placeholder="2026/2027"
                  align="center"
                  className="flex-1 min-w-0 tabular-nums"
                  ariaLabel="السنة الدراسية"
                />
              </div>

              {/* Row 2 */}
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.fullNameLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('fullNameLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.fullName}
                  canEdit={canEdit}
                  onChange={(v) => updateField('fullName', v)}
                  placeholder="الاسم واللقب"
                  className="flex-1 min-w-0 font-bold"
                  ariaLabel="الاسم واللقب"
                />
              </div>
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.maidenNameLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('maidenNameLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.maidenName}
                  canEdit={canEdit}
                  onChange={(v) => updateField('maidenName', v)}
                  placeholder="...."
                  className="flex-1 min-w-0"
                  ariaLabel="لقب الآنسة"
                />
              </div>
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.nationalityLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('nationalityLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.nationality}
                  canEdit={canEdit}
                  onChange={(v) => updateField('nationality', v)}
                  align="center"
                  className="flex-1 min-w-0"
                  ariaLabel="الجنسية"
                />
              </div>

              {/* Row 3 */}
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.birthInfoLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('birthInfoLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.birthInfo}
                  canEdit={canEdit}
                  onChange={(v) => updateField('birthInfo', v)}
                  placeholder="..../..../...."
                  className="flex-1 min-w-0 tabular-nums"
                  ariaLabel="تاريخ ومكان الازدياد"
                />
              </div>
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.appointmentDateLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('appointmentDateLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.appointmentDate}
                  canEdit={canEdit}
                  onChange={(v) => updateField('appointmentDate', v)}
                  placeholder="..../..../...."
                  align="center"
                  className="flex-1 min-w-0 tabular-nums"
                  ariaLabel="التعيين"
                />
              </div>
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.rankFrameLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('rankFrameLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.rankFrame}
                  canEdit={canEdit}
                  onChange={(v) => updateField('rankFrame', v)}
                  className="flex-1 min-w-0"
                  ariaLabel="الإطار"
                />
              </div>

              {/* Row 4 */}
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.gradeCategoryLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('gradeCategoryLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.gradeCategory}
                  canEdit={canEdit}
                  onChange={(v) => updateField('gradeCategory', v)}
                  placeholder="...."
                  align="center"
                  className="flex-1 min-w-0 tabular-nums"
                  ariaLabel="الصنف"
                />
              </div>
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.stepGradeLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('stepGradeLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.stepGrade}
                  canEdit={canEdit}
                  onChange={(v) => updateField('stepGrade', v)}
                  placeholder="...."
                  align="center"
                  className="flex-1 min-w-0 tabular-nums"
                  ariaLabel="الدرجة"
                />
              </div>
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.effectiveDateLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('effectiveDateLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.effectiveDate}
                  canEdit={canEdit}
                  onChange={(v) => updateField('effectiveDate', v)}
                  placeholder="..../..../...."
                  align="center"
                  className="flex-1 min-w-0 tabular-nums"
                  ariaLabel="تاريخ السريان"
                />
              </div>

              {/* Row 5 */}
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.qualificationLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('qualificationLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.qualification}
                  canEdit={canEdit}
                  onChange={(v) => updateField('qualification', v)}
                  placeholder="المؤهل العلمي"
                  className="flex-1 min-w-0"
                  ariaLabel="المؤهل العلمي"
                />
              </div>
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.lastInspectionLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('lastInspectionLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.lastInspection}
                  canEdit={canEdit}
                  onChange={(v) => updateField('lastInspection', v)}
                  placeholder="..../..../...."
                  align="center"
                  className="flex-1 min-w-0 tabular-nums"
                  ariaLabel="آخر تفتيش"
                />
              </div>
              <div className="flex items-baseline gap-1">
                <EditableText
                  value={report.markLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('markLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.mark}
                  canEdit={canEdit}
                  onChange={(v) => updateField('mark', v)}
                  placeholder="...."
                  align="center"
                  className="flex-1 min-w-0 tabular-nums font-bold"
                  ariaLabel="العلامة"
                />
              </div>
            </div>
          )}

          {/* Split Two-Column Evaluation Body */}
          <div className="grid grid-cols-2 border-t border-slate-900 flex-1 text-[10.5px] leading-snug">
            {/* Right Column */}
            <div className="border-l border-slate-900 pl-2.5 pr-1 py-1.5 space-y-1.5 flex flex-col justify-between">
              {!isHidden('conditions_block') && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <EditableText
                      value={report.conditionsHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('conditionsHeading', v)}
                      className="text-[11.5px] font-bold underline underline-offset-4"
                    />
                    {renderDeleteButton('conditions_block', 'ظروف التفتيش')}
                  </div>

                  <div className="flex items-baseline gap-1.5">
                    <EditableText
                      value={report.inspectionDateLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('inspectionDateLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.inspectionDate}
                      canEdit={canEdit}
                      onChange={(v) => updateField('inspectionDate', v)}
                      placeholder="..../..../...."
                      align="center"
                      className="flex-1 min-w-0 tabular-nums"
                      ariaLabel="تاريخ التفتيش"
                    />
                    <EditableText
                      value={report.sessionDurationLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('sessionDurationLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.sessionDuration}
                      canEdit={canEdit}
                      onChange={(v) => updateField('sessionDuration', v)}
                      align="center"
                      className="w-[42px] tabular-nums"
                      ariaLabel="مدة الحصة"
                    />
                  </div>

                  <div className="flex items-baseline gap-1">
                    <EditableText
                      value={report.classLevelLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('classLevelLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.classLevel}
                      canEdit={canEdit}
                      onChange={(v) => updateField('classLevel', v)}
                      placeholder="..."
                      align="center"
                      className="w-[45px]"
                      ariaLabel="القسم"
                    />
                    <EditableText
                      value={report.classLevelSuffix}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('classLevelSuffix', v)}
                      className="font-bold shrink-0"
                    />
                    <EditableText
                      value={report.studentCountLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('studentCountLabel', v)}
                      className="font-bold shrink-0 mr-1"
                    />
                    <DottedInput
                      value={report.studentCount}
                      canEdit={canEdit}
                      onChange={(v) => updateField('studentCount', v)}
                      placeholder="..."
                      align="center"
                      className="w-[36px] tabular-nums"
                      ariaLabel="عدد التلاميذ"
                    />
                    <EditableText
                      value={report.studentCountSuffix}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('studentCountSuffix', v)}
                      className="font-bold shrink-0"
                    />
                  </div>

                  <div className="pt-0.5 space-y-1">
                    <EditableText
                      as="div"
                      value={report.fieldValidityHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('fieldValidityHeading', v)}
                      className="font-bold"
                    />
                    <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                      <div className="flex items-baseline gap-1">
                        <EditableText
                          value={report.floorLabel}
                          canEdit={canEdit}
                          onCommit={(v) => updateField('floorLabel', v)}
                          className="font-bold shrink-0"
                        />
                        <DottedInput
                          value={report.floorValue}
                          canEdit={canEdit}
                          onChange={(v) => updateField('floorValue', v)}
                          className="flex-1 min-w-0"
                          ariaLabel="الأرضية"
                        />
                      </div>
                      <div className="flex items-baseline gap-1">
                        <EditableText
                          value={report.markingLabel}
                          canEdit={canEdit}
                          onCommit={(v) => updateField('markingLabel', v)}
                          className="font-bold shrink-0"
                        />
                        <DottedInput
                          value={report.markingValue}
                          canEdit={canEdit}
                          onChange={(v) => updateField('markingValue', v)}
                          className="flex-1 min-w-0"
                          ariaLabel="التخطيط"
                        />
                      </div>
                      <div className="flex items-baseline gap-1">
                        <EditableText
                          value={report.safetyLabel}
                          canEdit={canEdit}
                          onCommit={(v) => updateField('safetyLabel', v)}
                          className="font-bold shrink-0"
                        />
                        <DottedInput
                          value={report.safetyValue}
                          canEdit={canEdit}
                          onChange={(v) => updateField('safetyValue', v)}
                          className="flex-1 min-w-0"
                          ariaLabel="السلامة"
                        />
                      </div>
                      <div className="flex items-baseline gap-1">
                        <EditableText
                          value={report.locationLabel}
                          canEdit={canEdit}
                          onCommit={(v) => updateField('locationLabel', v)}
                          className="font-bold shrink-0"
                        />
                        <DottedInput
                          value={report.locationValue}
                          canEdit={canEdit}
                          onChange={(v) => updateField('locationValue', v)}
                          className="flex-1 min-w-0"
                          ariaLabel="الموقع"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!isHidden('lesson_prep_block') && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1.5">
                    <EditableText
                      value={report.lessonPrepHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('lessonPrepHeading', v)}
                      className="text-[11.5px] font-bold underline underline-offset-4"
                    />
                    {renderDeleteButton('lesson_prep_block', 'تحضير الدرس')}
                  </div>

                  <div className="flex items-baseline gap-1">
                    <EditableText
                      value={report.lessonFieldLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('lessonFieldLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.lessonField}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lessonField', v)}
                      className="flex-1 min-w-0"
                      ariaLabel="الميدان"
                    />
                  </div>

                  <div className="flex items-baseline gap-1">
                    <EditableText
                      value={report.lessonObjectiveLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('lessonObjectiveLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.lessonObjective}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lessonObjective', v)}
                      className="flex-1 min-w-0"
                      ariaLabel="هدف الدرس"
                    />
                  </div>

                  {/* Teaching Unit */}
                  <div className="space-y-0.5 pt-0.5">
                    <EditableText
                      as="div"
                      value={report.teachingUnitHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('teachingUnitHeading', v)}
                      className="font-bold underline underline-offset-2"
                    />
                    <div className="flex items-baseline gap-1">
                      <EditableText
                        value={report.teachingUnitExistsLabel}
                        canEdit={canEdit}
                        onCommit={(v) =>
                          updateField('teachingUnitExistsLabel', v)
                        }
                        className="font-bold shrink-0"
                      />
                      <DottedInput
                        value={report.teachingUnitExists}
                        canEdit={canEdit}
                        onChange={(v) =>
                          updateField('teachingUnitExists', v)
                        }
                        placeholder="نعم / لا"
                        className="flex-1 min-w-0"
                        ariaLabel="وجود الوحدة التعليمية"
                      />
                    </div>
                    <div className="flex items-baseline gap-1">
                      <EditableText
                        value={report.teachingUnitValueLabel}
                        canEdit={canEdit}
                        onCommit={(v) =>
                          updateField('teachingUnitValueLabel', v)
                        }
                        className="font-bold shrink-0"
                      />
                      <DottedInput
                        value={report.teachingUnitValue}
                        canEdit={canEdit}
                        onChange={(v) => updateField('teachingUnitValue', v)}
                        className="flex-1 min-w-0"
                        ariaLabel="قيمة الوحدة التعليمية"
                      />
                    </div>
                  </div>

                  {/* Learning Unit */}
                  <div className="space-y-0.5 pt-0.5">
                    <EditableText
                      as="div"
                      value={report.learningUnitHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('learningUnitHeading', v)}
                      className="font-bold underline underline-offset-2"
                    />
                    <div className="flex items-baseline gap-1">
                      <EditableText
                        value={report.learningUnitExistsLabel}
                        canEdit={canEdit}
                        onCommit={(v) =>
                          updateField('learningUnitExistsLabel', v)
                        }
                        className="font-bold shrink-0"
                      />
                      <DottedInput
                        value={report.learningUnitExists}
                        canEdit={canEdit}
                        onChange={(v) =>
                          updateField('learningUnitExists', v)
                        }
                        placeholder="نعم / لا"
                        className="flex-1 min-w-0"
                        ariaLabel="وجود الوحدة التعلمية"
                      />
                    </div>
                    <div className="flex items-baseline gap-1">
                      <EditableText
                        value={report.learningUnitPracticalValueLabel}
                        canEdit={canEdit}
                        onCommit={(v) =>
                          updateField('learningUnitPracticalValueLabel', v)
                        }
                        className="font-bold shrink-0"
                      />
                      <DottedInput
                        value={report.learningUnitPracticalValue}
                        canEdit={canEdit}
                        onChange={(v) =>
                          updateField('learningUnitPracticalValue', v)
                        }
                        placeholder="...."
                        className="flex-1 min-w-0"
                        ariaLabel="تقدير قيمتها العملية"
                      />
                    </div>
                  </div>

                  {/* Annual Distribution */}
                  <div className="space-y-0.5 pt-0.5">
                    <EditableText
                      as="div"
                      value={report.annualDistHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('annualDistHeading', v)}
                      className="font-bold underline underline-offset-2"
                    />
                    <div className="flex items-baseline gap-1">
                      <EditableText
                        value={report.annualDistExistsLabel}
                        canEdit={canEdit}
                        onCommit={(v) =>
                          updateField('annualDistExistsLabel', v)
                        }
                        className="font-bold shrink-0"
                      />
                      <DottedInput
                        value={report.annualDistExists}
                        canEdit={canEdit}
                        onChange={(v) => updateField('annualDistExists', v)}
                        className="flex-1 min-w-0"
                        ariaLabel="التوزيع السنوي"
                      />
                    </div>
                    <div className="flex items-baseline gap-1">
                      <EditableText
                        value={report.annualDistProgramLabel}
                        canEdit={canEdit}
                        onCommit={(v) =>
                          updateField('annualDistProgramLabel', v)
                        }
                        className="font-bold shrink-0"
                      />
                      <DottedInput
                        value={report.annualDistProgram}
                        canEdit={canEdit}
                        onChange={(v) => updateField('annualDistProgram', v)}
                        placeholder="...."
                        className="flex-1 min-w-0"
                        ariaLabel="البرنامج الرسمي"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Left Column */}
            <div className="pr-2.5 pl-1 py-1.5 space-y-1.5 flex flex-col justify-between">
              {!isHidden('progression_block') && (
                <div className="space-y-1.5">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <EditableText
                        value={report.progressionHeading}
                        canEdit={canEdit}
                        onCommit={(v) => updateField('progressionHeading', v)}
                        className="text-[11px] font-bold underline underline-offset-4"
                      />
                      {renderDeleteButton(
                        'progression_block',
                        'التدرج ومراحل الحصة'
                      )}
                    </div>
                    {canEdit ? (
                      <textarea
                        rows={2}
                        value={report.progressionNotes}
                        onChange={(e) =>
                          updateField('progressionNotes', e.target.value)
                        }
                        placeholder="ملاحظات التدرج ومراحل الحصة..."
                        className="report-lined-textarea w-full mt-1 text-[10.5px]"
                      />
                    ) : (
                      <div className="report-lined-readonly min-h-[38px] text-[10.5px] whitespace-pre-wrap">
                        {report.progressionNotes}
                      </div>
                    )}
                  </div>

                  <div>
                    <EditableText
                      as="div"
                      value={report.classOrgHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('classOrgHeading', v)}
                      className="text-[11px] font-bold"
                    />
                    {canEdit ? (
                      <textarea
                        rows={2}
                        value={report.classOrgNotes}
                        onChange={(e) =>
                          updateField('classOrgNotes', e.target.value)
                        }
                        placeholder="تنظيم القسم والأفواج..."
                        className="report-lined-textarea w-full mt-0.5 text-[10.5px]"
                      />
                    ) : (
                      <div className="report-lined-readonly min-h-[34px] text-[10.5px] whitespace-pre-wrap">
                        {report.classOrgNotes}
                      </div>
                    )}
                  </div>

                  <div>
                    <EditableText
                      as="div"
                      value={report.spaceUseHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('spaceUseHeading', v)}
                      className="text-[11px] font-bold"
                    />
                    {canEdit ? (
                      <textarea
                        rows={2}
                        value={report.spaceUseNotes}
                        onChange={(e) =>
                          updateField('spaceUseNotes', e.target.value)
                        }
                        placeholder="استغلال المساحة والوسائل..."
                        className="report-lined-textarea w-full mt-0.5 text-[10.5px]"
                      />
                    ) : (
                      <div className="report-lined-readonly min-h-[34px] text-[10.5px] whitespace-pre-wrap">
                        {report.spaceUseNotes}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {!isHidden('lesson_app_block') && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <EditableText
                      value={report.lessonAppHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('lessonAppHeading', v)}
                      className="text-[11px] font-bold underline underline-offset-4"
                    />
                    {renderDeleteButton('lesson_app_block', 'التطبيق على الدرس')}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <EditableText
                      value={report.lessonAppExistsLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('lessonAppExistsLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.lessonAppExists}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lessonAppExists', v)}
                      placeholder="...."
                      className="flex-1 min-w-0"
                      ariaLabel="وجود التطبيق"
                    />
                  </div>
                  <div className="flex items-baseline gap-1">
                    <EditableText
                      value={report.lessonAppSuitableLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('lessonAppSuitableLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.lessonAppSuitable}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lessonAppSuitable', v)}
                      placeholder="...."
                      className="flex-1 min-w-0"
                      ariaLabel="ملاءمة التطبيق"
                    />
                  </div>
                </div>
              )}

              {!isHidden('supervision_block') && (
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <EditableText
                      value={report.supervisionHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('supervisionHeading', v)}
                      className="text-[11px] font-bold underline underline-offset-4"
                    />
                    {renderDeleteButton(
                      'supervision_block',
                      'تقدير الإشراف على الحصة'
                    )}
                  </div>
                  {(
                    [
                      ['explanationLabel', 'explanationValue'],
                      ['correctionLabel', 'correctionValue'],
                      ['disciplineLabel', 'disciplineValue'],
                      ['participationPromptLabel', 'participationPromptValue'],
                      [
                        'studentParticipationLabel',
                        'studentParticipationValue',
                      ],
                    ] as const
                  ).map(([lblKey, valKey]) => (
                    <div key={valKey} className="flex items-baseline gap-1">
                      <EditableText
                        value={report[lblKey]}
                        canEdit={canEdit}
                        onCommit={(v) => updateField(lblKey, v)}
                        className="font-bold shrink-0"
                      />
                      <DottedInput
                        value={report[valKey]}
                        canEdit={canEdit}
                        onChange={(v) => updateField(valKey, v)}
                        placeholder="...."
                        className="flex-1 min-w-0"
                        ariaLabel={report[lblKey]}
                      />
                    </div>
                  ))}
                </div>
              )}

              {!isHidden('aids_block') && (
                <div>
                  <div className="flex items-center gap-1.5">
                    <EditableText
                      value={report.teachingAidsHeading}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('teachingAidsHeading', v)}
                      className="text-[11px] font-bold underline underline-offset-4"
                    />
                    {renderDeleteButton('aids_block', 'الوسائل التعليمية')}
                  </div>
                  {canEdit ? (
                    <textarea
                      rows={2}
                      value={report.teachingAidsNotes}
                      onChange={(e) =>
                        updateField('teachingAidsNotes', e.target.value)
                      }
                      placeholder="اذكر الوسائل التعليمية المستعملة..."
                      className="report-lined-textarea w-full mt-0.5 text-[10.5px]"
                    />
                  ) : (
                    <div className="report-lined-readonly min-h-[34px] text-[10.5px] whitespace-pre-wrap">
                      {report.teachingAidsNotes}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== PAGE 2 ==================== */}
      <div className="a4-sheet report-sheet flex flex-col justify-between overflow-hidden">
        <div className="border-[1.5px] border-slate-900 flex-1 flex flex-col justify-between">
          {/* Top 2-column Logbook & Student Work */}
          {!isHidden('page2_top_strip') && (
            <div className="grid grid-cols-2 border-b-[2px] border-slate-900 text-[11px] leading-relaxed">
              <div className="border-l border-slate-900 p-3 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <EditableText
                    value={report.dailyLogHeading}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('dailyLogHeading', v)}
                    className="text-[12px] font-bold underline underline-offset-4"
                  />
                  {renderDeleteButton('page2_top_strip', 'قسم الدفتر اليومي ومراقبة التلاميذ')}
                </div>
                <div className="space-y-1">
                  <EditableText
                    as="div"
                    value={report.dailyLogUsedLabel}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('dailyLogUsedLabel', v)}
                    className="font-bold"
                  />
                  <DottedInput
                    value={report.dailyLogUsed}
                    canEdit={canEdit}
                    onChange={(v) => updateField('dailyLogUsed', v)}
                    placeholder="نعم / ملاحظات حول الدفتر اليومي..."
                    className="w-full"
                    ariaLabel="دفتر اليومي"
                  />
                </div>
              </div>

              <div className="p-3 space-y-1.5">
                <EditableText
                  as="div"
                  value={report.studentWorkHeading}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('studentWorkHeading', v)}
                  className="text-[12px] font-bold underline underline-offset-4"
                />
                <div className="flex items-baseline gap-1.5">
                  <EditableText
                    value={report.absencesCheckedLabel}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('absencesCheckedLabel', v)}
                    className="font-bold shrink-0"
                  />
                  <DottedInput
                    value={report.absencesChecked}
                    canEdit={canEdit}
                    onChange={(v) => updateField('absencesChecked', v)}
                    placeholder="...."
                    className="flex-1 min-w-0"
                    ariaLabel="مراقبة الغيابات"
                  />
                </div>
                <div className="flex items-baseline gap-1.5">
                  <EditableText
                    value={report.absencesRecordedLabel}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('absencesRecordedLabel', v)}
                    className="font-bold shrink-0"
                  />
                  <DottedInput
                    value={report.absencesRecorded}
                    canEdit={canEdit}
                    onChange={(v) => updateField('absencesRecorded', v)}
                    placeholder="...."
                    className="flex-1 min-w-0"
                    ariaLabel="تسجيل الغيابات"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Middle Section: Educational Guidance */}
          <div className="p-3.5 space-y-2.5 flex-1 flex flex-col">
            {!isHidden('guidance_box_title') && (
              <div className="flex items-center justify-center gap-2">
                <div className="a4-title-box text-center !py-1 !px-10">
                  <EditableText
                    as="div"
                    value={report.guidanceBoxTitle}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('guidanceBoxTitle', v)}
                    className="text-[15px] font-bold"
                  />
                </div>
                {renderDeleteButton('guidance_box_title', 'عنوان الإرشادات التربوية')}
              </div>
            )}

            {!isHidden('guidance_intro') && (
              <div className="text-[11px] leading-[1.7] font-semibold flex flex-wrap items-baseline gap-x-1 gap-y-0.5">
                <EditableText
                  value={report.guidanceIntroPrefix}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('guidanceIntroPrefix', v)}
                />
                <DottedInput
                  value={report.visitedTeacher}
                  canEdit={canEdit}
                  onChange={(v) => updateField('visitedTeacher', v)}
                  placeholder="اسم الأستاذ(ة)"
                  className="w-[125px]"
                  ariaLabel="الأستاذ المعني"
                />
                <EditableText
                  value={report.guidanceIntroSchoolPrefix}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('guidanceIntroSchoolPrefix', v)}
                />
                <DottedInput
                  value={report.visitedSchool}
                  canEdit={canEdit}
                  onChange={(v) => updateField('visitedSchool', v)}
                  placeholder="اسم المدرسة"
                  className="w-[130px]"
                  ariaLabel="المدرسة المعنية"
                />
                <EditableText
                  value={report.guidanceIntroFieldPrefix}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('guidanceIntroFieldPrefix', v)}
                />
                <DottedInput
                  value={report.visitedField}
                  canEdit={canEdit}
                  onChange={(v) => updateField('visitedField', v)}
                  className="w-[105px]"
                  ariaLabel="الميدان"
                />
                <EditableText
                  value={report.guidanceIntroSuffix}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('guidanceIntroSuffix', v)}
                />
                {renderDeleteButton('guidance_intro', 'نص مقدمة الإرشادات')}
              </div>
            )}

            {/* Pedagogical Guidance Bullets */}
            {!isHidden('pedagogical_bullets') && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <EditableText
                      value={report.pedagogicalGuidanceHeading}
                      canEdit={canEdit}
                      onCommit={(v) =>
                        updateField('pedagogicalGuidanceHeading', v)
                      }
                      className="text-[12px] font-bold underline underline-offset-4"
                    />
                    {renderDeleteButton(
                      'pedagogical_bullets',
                      'قسم التوجيهات التربوية'
                    )}
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => addBullet('pedagogicalBullets')}
                      className="no-print inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold text-cyan-800 hover:bg-cyan-50 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      <span>إضافة نقطة</span>
                    </button>
                  )}
                </div>

                <ul className="space-y-1 pr-2">
                  {report.pedagogicalBullets.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-1.5 text-[11px]">
                      <span className="font-bold shrink-0">•</span>
                      <DottedInput
                        value={item}
                        canEdit={canEdit}
                        onChange={(v) =>
                          updateBullet('pedagogicalBullets', idx, v)
                        }
                        placeholder="اكتب توجيهاً تربوياً..."
                        className="flex-1 min-w-0"
                        ariaLabel={`توجيه تربوي ${idx + 1}`}
                      />
                      {showDeleteControls && (
                        <button
                          type="button"
                          onClick={() =>
                            deleteBullet('pedagogicalBullets', idx)
                          }
                          title="حذف السطر"
                          className="no-print inline-flex h-4 w-4 items-center justify-center rounded-full bg-red-100 text-red-700 hover:bg-red-600 hover:text-white cursor-pointer"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Practical Field Guidance Bullets */}
            {!isHidden('practical_bullets') && (
              <div className="space-y-1 pt-0.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <EditableText
                      value={report.practicalGuidanceHeading}
                      canEdit={canEdit}
                      onCommit={(v) =>
                        updateField('practicalGuidanceHeading', v)
                      }
                      className="text-[12px] font-bold underline underline-offset-4"
                    />
                    {renderDeleteButton(
                      'practical_bullets',
                      'قسم الجانب الميداني العملي'
                    )}
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => addBullet('practicalBullets')}
                      className="no-print inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold text-cyan-800 hover:bg-cyan-50 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      <span>إضافة نقطة</span>
                    </button>
                  )}
                </div>

                <ul className="space-y-1 pr-2">
                  {report.practicalBullets.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-1.5 text-[11px]">
                      <span className="font-bold shrink-0">•</span>
                      <DottedInput
                        value={item}
                        canEdit={canEdit}
                        onChange={(v) =>
                          updateBullet('practicalBullets', idx, v)
                        }
                        placeholder="اكتب توجيهاً ميدانياً..."
                        className="flex-1 min-w-0"
                        ariaLabel={`توجيه ميداني ${idx + 1}`}
                      />
                      {showDeleteControls && (
                        <button
                          type="button"
                          onClick={() => deleteBullet('practicalBullets', idx)}
                          title="حذف السطر"
                          className="no-print inline-flex h-4 w-4 items-center justify-center rounded-full bg-red-100 text-red-700 hover:bg-red-600 hover:text-white cursor-pointer"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Bottom Conclusion & Signature Strip */}
          {!isHidden('conclusion_block') && (
            <div className="border-t-[3px] border-double border-slate-900 p-3 space-y-2 text-[11px]">
              <div className="flex items-center gap-1.5">
                <EditableText
                  value={report.conclusionHeading}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('conclusionHeading', v)}
                  className="text-[12px] font-bold underline underline-offset-4"
                />
                {renderDeleteButton('conclusion_block', 'قسم الخلاصة')}
              </div>

              {!isHidden('conclusion_paragraph') && (
                <div className="flex items-start gap-1">
                  {canEdit ? (
                    <textarea
                      rows={2}
                      value={report.conclusionText}
                      onChange={(e) =>
                        updateField('conclusionText', e.target.value)
                      }
                      aria-label="نص الخلاصة"
                      className="report-lined-textarea flex-1 text-[11px] font-semibold"
                    />
                  ) : (
                    <div className="flex-1 text-[11px] font-semibold leading-relaxed whitespace-pre-wrap">
                      {report.conclusionText}
                    </div>
                  )}
                  {renderDeleteButton('conclusion_paragraph', 'نص الخلاصة')}
                </div>
              )}

              <div className="flex items-baseline gap-1.5 pt-0.5">
                <EditableText
                  value={report.generalAppreciationLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('generalAppreciationLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.generalAppreciation}
                  canEdit={canEdit}
                  onChange={(v) => updateField('generalAppreciation', v)}
                  placeholder="............"
                  className="flex-1 min-w-0 font-bold"
                  ariaLabel="التقدير العام"
                />
              </div>

              <div className="flex items-start justify-between gap-4 pt-1">
                {/* Right side: Mark in words & digits */}
                <div className="space-y-1.5 w-[45%]">
                  <div className="flex items-baseline gap-1.5">
                    <EditableText
                      value={report.markInWordsLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('markInWordsLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.markInWords}
                      canEdit={canEdit}
                      onChange={(v) => updateField('markInWords', v)}
                      className="flex-1 min-w-0"
                      ariaLabel="العلامة بالحروف"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <EditableText
                      value={report.markInDigitsLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('markInDigitsLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <div className="report-score-box !w-[76px] !h-[26px]">
                      {canEdit ? (
                        <input
                          type="text"
                          value={report.markInDigits}
                          onChange={(e) =>
                            updateField('markInDigits', e.target.value)
                          }
                          placeholder="////"
                          aria-label="العلامة بالأرقام"
                          className="w-full h-full bg-transparent text-center font-bold tabular-nums outline-none"
                        />
                      ) : (
                        <span className="font-bold tabular-nums">
                          {report.markInDigits}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Left side: Inspector Signature */}
                <div className="space-y-0.5 text-center w-[48%]">
                  <div className="flex items-baseline justify-center gap-1">
                    <EditableText
                      value={report.authorTitleLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('authorTitleLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.authorSubject}
                      canEdit={canEdit}
                      onChange={(v) => updateField('authorSubject', v)}
                      className="w-[130px] font-bold !border-b-transparent"
                      ariaLabel="مادة المفتش"
                    />
                  </div>
                  <div className="flex items-baseline justify-center gap-1">
                    <EditableText
                      value={report.authorNameLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('authorNameLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.authorName}
                      canEdit={canEdit}
                      onChange={(v) => updateField('authorName', v)}
                      align="center"
                      className="w-[140px] font-bold !border-b-transparent"
                      ariaLabel="اسم المفتش"
                    />
                  </div>
                  <div className="flex items-baseline justify-center gap-1">
                    <EditableText
                      value={report.authorDateLabel}
                      canEdit={canEdit}
                      onCommit={(v) => updateField('authorDateLabel', v)}
                      className="font-bold shrink-0"
                    />
                    <DottedInput
                      value={report.authorDate}
                      canEdit={canEdit}
                      onChange={(v) => updateField('authorDate', v)}
                      placeholder="..../..../...."
                      align="center"
                      className="w-[110px] tabular-nums"
                      ariaLabel="تاريخ التقرير"
                    />
                  </div>
                  <EditableText
                    as="div"
                    value={report.signatureLabel}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('signatureLabel', v)}
                    className="font-bold pt-0.5"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
