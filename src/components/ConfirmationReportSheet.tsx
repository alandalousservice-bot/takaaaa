import React from 'react';
import { Check, X } from 'lucide-react';
import {
  ConfirmationProposal,
  ConfirmationReportData,
} from '../types/confirmation';
import {
  calcConfirmationTotals,
  clampScoreInput,
} from '../utils/confirmationStorage';
import { formatScore } from '../utils/storage';

interface ConfirmationReportSheetProps {
  report: ConfirmationReportData;
  interactive?: boolean;
  textEditMode?: boolean;
  onChange?: (next: ConfirmationReportData) => void;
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

export const ConfirmationReportSheet: React.FC<ConfirmationReportSheetProps> = ({
  report,
  interactive = true,
  textEditMode = false,
  onChange,
}) => {
  const canEdit = interactive && !report.approved;
  const showDeleteControls = canEdit && textEditMode;
  const totals = calcConfirmationTotals(report);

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

  const updateField = <K extends keyof ConfirmationReportData>(
    key: K,
    value: ConfirmationReportData[K]
  ) => {
    if (!canEdit || !onChange) return;
    onChange({
      ...report,
      [key]: value,
      updatedAt: Date.now(),
    });
  };

  const toggleProposal = (choice: Exclude<ConfirmationProposal, ''>) => {
    if (!canEdit || !onChange) return;
    updateField('proposal', report.proposal === choice ? '' : choice);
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
        <div className="space-y-2">
          {/* Top Republic & Ministry Header */}
          {!isHidden('header_republic') && (
            <div className="relative text-center leading-snug">
              <div className="flex items-center justify-center gap-1.5">
                <EditableText
                  as="div"
                  value={report.republicTitle}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('republicTitle', v)}
                  className="text-[14px] font-bold"
                />
                {renderDeleteButton('header_republic', 'الترويسة الرسمية')}
              </div>
              <EditableText
                as="div"
                value={report.ministryTitle}
                canEdit={canEdit}
                onCommit={(v) => updateField('ministryTitle', v)}
                className="text-[13px] font-bold"
              />
            </div>
          )}

          {/* Two-column Directorate & Inspection Office */}
          {!isHidden('header_admin') && (
            <div className="flex items-start justify-between text-[11.5px] font-bold leading-relaxed px-1">
              <div className="space-y-0.5 text-right w-[44%]">
                <DottedInput
                  value={report.directorate}
                  canEdit={canEdit}
                  onChange={(v) => updateField('directorate', v)}
                  className="w-full font-bold !border-b-transparent hover:!border-b-slate-300"
                  ariaLabel="مديرية التربية"
                />
                <DottedInput
                  value={report.serviceLabel}
                  canEdit={canEdit}
                  onChange={(v) => updateField('serviceLabel', v)}
                  className="w-full font-bold !border-b-transparent hover:!border-b-slate-300"
                  ariaLabel="مصلحة التكوين والتفتيش"
                />
              </div>

              <div className="space-y-0.5 text-right w-[36%]">
                <div className="flex items-center gap-1">
                  <DottedInput
                    value={report.officeLabel}
                    canEdit={canEdit}
                    onChange={(v) => updateField('officeLabel', v)}
                    className="w-full font-bold !border-b-transparent hover:!border-b-slate-300"
                    ariaLabel="مكتب التفتيش"
                  />
                  {renderDeleteButton('header_admin', 'بيانات المديرية ومكتب التفتيش')}
                </div>
                <div className="flex items-center gap-1">
                  <span className="shrink-0">الرقم:</span>
                  <EditableText
                    value={report.reportNumberPrefix}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('reportNumberPrefix', v)}
                    className="shrink-0 tabular-nums"
                  />
                  <DottedInput
                    value={report.reportNumber}
                    canEdit={canEdit}
                    onChange={(v) => updateField('reportNumber', v)}
                    placeholder="...."
                    align="center"
                    className="flex-1 min-w-0 tabular-nums"
                    ariaLabel="رقم المحضر"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Framed Report Title Box */}
          {!isHidden('title_box') && (
            <div className="flex items-center justify-center gap-2 pt-0.5">
              <div className="a4-title-box text-center !py-1.5 !px-8 leading-snug">
                <EditableText
                  as="div"
                  value={report.reportTitle}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('reportTitle', v)}
                  className="text-[15.5px] font-bold"
                />
                <EditableText
                  as="div"
                  value={report.reportSubtitle}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('reportSubtitle', v)}
                  className="text-[13.5px] font-bold"
                />
              </div>
              {renderDeleteButton('title_box', 'إطار العنوان')}
            </div>
          )}

          {/* Official Legal Preamble */}
          {!isHidden('legal_preamble') && (
            <div className="flex items-start gap-1 px-1">
              <EditableText
                as="p"
                value={report.legalPreamble}
                canEdit={canEdit}
                onCommit={(v) => updateField('legalPreamble', v)}
                className="flex-1 text-center text-[10px] font-semibold leading-[1.4] text-slate-900"
              />
              {renderDeleteButton('legal_preamble', 'النص القانوني')}
            </div>
          )}

          {/* Committee Composition Section */}
          {!isHidden('committee_section') && (
            <div className="space-y-1 text-[11px] leading-relaxed">
              <div className="flex items-center gap-1.5">
                <EditableText
                  as="div"
                  value={report.committeeHeading}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('committeeHeading', v)}
                  className="text-[12px] font-bold underline underline-offset-4"
                />
                {renderDeleteButton('committee_section', 'قسم اللجنة')}
              </div>

              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="font-bold shrink-0">بتاريخ:</span>
                <DottedInput
                  value={report.examDate}
                  canEdit={canEdit}
                  onChange={(v) => updateField('examDate', v)}
                  placeholder="..../..../...."
                  align="center"
                  className="w-[100px] tabular-nums"
                  ariaLabel="تاريخ الامتحان"
                />
                <span className="font-bold shrink-0">في ابتدائية:</span>
                <DottedInput
                  value={report.examSchool}
                  canEdit={canEdit}
                  onChange={(v) => updateField('examSchool', v)}
                  placeholder="اسم المدرسة الابتدائية"
                  className="flex-1 min-w-[130px]"
                  ariaLabel="في ابتدائية"
                />
                <span className="font-bold shrink-0">بمدينة:</span>
                <DottedInput
                  value={report.examCity}
                  canEdit={canEdit}
                  onChange={(v) => updateField('examCity', v)}
                  placeholder="عين أزال"
                  className="w-[90px]"
                  ariaLabel="بمدينة"
                />
                <DottedInput
                  value={report.wilaya}
                  canEdit={canEdit}
                  onChange={(v) => updateField('wilaya', v)}
                  className="w-[75px] font-bold !border-b-transparent"
                  ariaLabel="الولاية"
                />
              </div>

              <div className="flex items-baseline gap-x-1.5">
                <span className="font-bold shrink-0">برئاسة السيد(ة):</span>
                <DottedInput
                  value={report.presidentName}
                  canEdit={canEdit}
                  onChange={(v) => updateField('presidentName', v)}
                  placeholder="اسم رئيس اللجنة"
                  className="flex-1 min-w-[150px]"
                  ariaLabel="اسم رئيس اللجنة"
                />
                <span className="font-bold shrink-0">
                  مفتش التعليم الابتدائي لمادة:
                </span>
                <DottedInput
                  value={report.presidentSubject}
                  canEdit={canEdit}
                  onChange={(v) => updateField('presidentSubject', v)}
                  className="w-[175px]"
                  ariaLabel="مادة التفتيش"
                />
              </div>

              <div className="flex items-baseline gap-x-1.5">
                <span className="font-bold shrink-0">وعضوية السيد(ة):</span>
                <DottedInput
                  value={report.member1Name}
                  canEdit={canEdit}
                  onChange={(v) => updateField('member1Name', v)}
                  placeholder="اسم المدير(ة)"
                  className="flex-1 min-w-[150px]"
                  ariaLabel="عضوية المدير"
                />
                <span className="font-bold shrink-0">مدير بابتدائية:</span>
                <DottedInput
                  value={report.member1School}
                  canEdit={canEdit}
                  onChange={(v) => updateField('member1School', v)}
                  placeholder="اسم الابتدائية"
                  className="w-[180px]"
                  ariaLabel="مدرسة المدير"
                />
              </div>

              <div className="flex items-baseline gap-x-1.5">
                <span className="font-bold shrink-0">والسيد(ة):</span>
                <DottedInput
                  value={report.member2Name}
                  canEdit={canEdit}
                  onChange={(v) => updateField('member2Name', v)}
                  placeholder="اسم الأستاذ(ة) العضو"
                  className="flex-1 min-w-[140px]"
                  ariaLabel="اسم العضو الثاني"
                />
                <span className="font-bold shrink-0">أستاذ بـ (</span>
                <DottedInput
                  value={report.member2SchoolType}
                  canEdit={canEdit}
                  onChange={(v) => updateField('member2SchoolType', v)}
                  align="center"
                  className="w-[95px]"
                  ariaLabel="نوع المؤسسة"
                />
                <span className="font-bold shrink-0">)</span>
                <DottedInput
                  value={report.member2School}
                  canEdit={canEdit}
                  onChange={(v) => updateField('member2School', v)}
                  placeholder="اسم المؤسسة"
                  className="w-[155px]"
                  ariaLabel="مؤسسة العضو الثاني"
                />
              </div>
            </div>
          )}

          {/* Candidate Identification Section */}
          {!isHidden('candidate_section') && (
            <div className="space-y-1 text-[11px] leading-relaxed">
              <div className="flex items-center gap-1.5">
                <EditableText
                  as="div"
                  value={report.candidateHeading}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('candidateHeading', v)}
                  className="text-[12px] font-bold underline underline-offset-4"
                />
                {renderDeleteButton('candidate_section', 'بيانات المترشح')}
              </div>

              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="font-bold shrink-0">السيد(ة):</span>
                <DottedInput
                  value={report.candidateName}
                  canEdit={canEdit}
                  onChange={(v) => updateField('candidateName', v)}
                  placeholder="الاسم واللقب"
                  className="flex-1 min-w-[130px] font-bold"
                  ariaLabel="اسم المترشح"
                />
                <span className="font-bold shrink-0">المولود(ة) بتاريخ:</span>
                <DottedInput
                  value={report.birthDate}
                  canEdit={canEdit}
                  onChange={(v) => updateField('birthDate', v)}
                  placeholder="..../..../...."
                  align="center"
                  className="w-[85px] tabular-nums"
                  ariaLabel="تاريخ الميلاد"
                />
                <span className="font-bold shrink-0">بـ</span>
                <DottedInput
                  value={report.birthPlace}
                  canEdit={canEdit}
                  onChange={(v) => updateField('birthPlace', v)}
                  placeholder="مكان الميلاد"
                  className="w-[90px]"
                  ariaLabel="مكان الميلاد"
                />
                <span className="font-bold shrink-0">المحرز(ة) لشهادة:</span>
                <DottedInput
                  value={report.diploma}
                  canEdit={canEdit}
                  onChange={(v) => updateField('diploma', v)}
                  placeholder="الشهادة"
                  className="w-[105px]"
                  ariaLabel="الشهادة"
                />
              </div>

              <div className="flex items-baseline gap-x-1.5">
                <span className="font-bold shrink-0">المتربص(ة) منذ تاريخ:</span>
                <DottedInput
                  value={report.traineeSince}
                  canEdit={canEdit}
                  onChange={(v) => updateField('traineeSince', v)}
                  placeholder="..../..../...."
                  align="center"
                  className="flex-1 min-w-[110px] tabular-nums"
                  ariaLabel="تاريخ التربص"
                />
                <span className="font-bold shrink-0">
                  بمقتضى القرار تحت رقم:
                </span>
                <DottedInput
                  value={report.decisionNumber}
                  canEdit={canEdit}
                  onChange={(v) => updateField('decisionNumber', v)}
                  placeholder="رقم القرار"
                  align="center"
                  className="flex-1 min-w-[120px] tabular-nums"
                  ariaLabel="رقم القرار"
                />
              </div>

              <div className="flex items-baseline gap-x-1.5">
                <span className="font-bold shrink-0">
                  تأشيرة المراقب المالي رقم:
                </span>
                <DottedInput
                  value={report.financialVisaNumber}
                  canEdit={canEdit}
                  onChange={(v) => updateField('financialVisaNumber', v)}
                  placeholder="رقم التأشيرة"
                  align="center"
                  className="flex-1 min-w-[120px] tabular-nums"
                  ariaLabel="رقم تأشيرة المراقب المالي"
                />
                <span className="font-bold shrink-0">بتاريخ:</span>
                <DottedInput
                  value={report.financialVisaDate}
                  canEdit={canEdit}
                  onChange={(v) => updateField('financialVisaDate', v)}
                  placeholder="..../..../...."
                  align="center"
                  className="flex-1 min-w-[110px] tabular-nums"
                  ariaLabel="تاريخ تأشيرة المراقب المالي"
                />
              </div>
            </div>
          )}

          {/* 1/ Practical Exam */}
          {!isHidden('practical_section') && (
            <div className="space-y-1 text-[11px] leading-relaxed pt-0.5">
              <div className="flex items-center gap-1.5">
                <EditableText
                  as="div"
                  value={report.practicalHeading}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('practicalHeading', v)}
                  className="text-[12px] font-bold underline underline-offset-4"
                />
                {renderDeleteButton('practical_section', 'الاختبار التطبيقي')}
              </div>

              {!isHidden('practical_subnote') && (
                <div className="flex items-center gap-1 pr-4">
                  <EditableText
                    as="div"
                    value={report.practicalSubnote}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('practicalSubnote', v)}
                    className="font-bold text-[11px]"
                  />
                  {renderDeleteButton('practical_subnote', 'ملاحظة الدروس')}
                </div>
              )}

              {/* Lesson 1 */}
              {!isHidden('lesson_1') && (
                <div className="space-y-0.5">
                  <div className="flex items-baseline gap-x-1.5">
                    <span className="font-bold shrink-0">* الدرس الأول في</span>
                    <DottedInput
                      value={report.lesson1Topic}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson1Topic', v)}
                      className="w-[110px] font-bold"
                      ariaLabel="موضوع الدرس الأول"
                    />
                    <span className="font-bold shrink-0">: الهدف التعلمي:</span>
                    <DottedInput
                      value={report.lesson1Objective}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson1Objective', v)}
                      placeholder="اكتب الهدف التعلمي للدرس الأول"
                      className="flex-1 min-w-[160px]"
                      ariaLabel="الهدف التعلمي للدرس الأول"
                    />
                    {renderDeleteButton('lesson_1', 'الدرس الأول')}
                  </div>

                  <div className="flex items-center gap-x-2 pr-3">
                    <span className="font-bold shrink-0">القسم:</span>
                    <DottedInput
                      value={report.lesson1Class}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson1Class', v)}
                      placeholder="السنة/الفوج"
                      className="flex-1 min-w-[80px]"
                      ariaLabel="قسم الدرس الأول"
                    />
                    <span className="font-bold shrink-0">الساعة: من</span>
                    <DottedInput
                      value={report.lesson1From}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson1From', v)}
                      placeholder="08:00"
                      align="center"
                      className="w-[56px] tabular-nums"
                      ariaLabel="بداية الدرس الأول"
                    />
                    <span className="font-bold shrink-0">إلى</span>
                    <DottedInput
                      value={report.lesson1To}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson1To', v)}
                      placeholder="08:45"
                      align="center"
                      className="w-[56px] tabular-nums"
                      ariaLabel="نهاية الدرس الأول"
                    />
                    <span className="font-bold shrink-0">
                      العلامة التي أحرزها المترشح:
                    </span>
                    <div className="report-score-box">
                      {canEdit ? (
                        <input
                          type="text"
                          inputMode="decimal"
                          value={report.lesson1Score}
                          onChange={(e) =>
                            updateField(
                              'lesson1Score',
                              clampScoreInput(e.target.value, 20)
                            )
                          }
                          aria-label="علامة الدرس الأول من 20"
                          className="w-full h-full bg-transparent text-center font-bold tabular-nums outline-none"
                        />
                      ) : (
                        <span className="font-bold tabular-nums">
                          {report.lesson1Score}
                        </span>
                      )}
                    </div>
                    <span className="font-bold shrink-0">من 20</span>
                  </div>
                </div>
              )}

              {/* Lesson 2 */}
              {!isHidden('lesson_2') && (
                <div className="space-y-0.5">
                  <div className="flex items-baseline gap-x-1.5">
                    <span className="font-bold shrink-0">* الدرس الثاني في</span>
                    <DottedInput
                      value={report.lesson2Topic}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson2Topic', v)}
                      className="w-[110px] font-bold"
                      ariaLabel="موضوع الدرس الثاني"
                    />
                    <span className="font-bold shrink-0">: الهدف التعلمي:</span>
                    <DottedInput
                      value={report.lesson2Objective}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson2Objective', v)}
                      placeholder="اكتب الهدف التعلمي للدرس الثاني"
                      className="flex-1 min-w-[160px]"
                      ariaLabel="الهدف التعلمي للدرس الثاني"
                    />
                    {renderDeleteButton('lesson_2', 'الدرس الثاني')}
                  </div>

                  <div className="flex items-center gap-x-2 pr-3">
                    <span className="font-bold shrink-0">القسم:</span>
                    <DottedInput
                      value={report.lesson2Class}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson2Class', v)}
                      placeholder="السنة/الفوج"
                      className="flex-1 min-w-[80px]"
                      ariaLabel="قسم الدرس الثاني"
                    />
                    <span className="font-bold shrink-0">الساعة: من</span>
                    <DottedInput
                      value={report.lesson2From}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson2From', v)}
                      placeholder="09:00"
                      align="center"
                      className="w-[56px] tabular-nums"
                      ariaLabel="بداية الدرس الثاني"
                    />
                    <span className="font-bold shrink-0">إلى</span>
                    <DottedInput
                      value={report.lesson2To}
                      canEdit={canEdit}
                      onChange={(v) => updateField('lesson2To', v)}
                      placeholder="09:45"
                      align="center"
                      className="w-[56px] tabular-nums"
                      ariaLabel="نهاية الدرس الثاني"
                    />
                    <span className="font-bold shrink-0">
                      العلامة التي أحرزها المترشح:
                    </span>
                    <div className="report-score-box">
                      {canEdit ? (
                        <input
                          type="text"
                          inputMode="decimal"
                          value={report.lesson2Score}
                          onChange={(e) =>
                            updateField(
                              'lesson2Score',
                              clampScoreInput(e.target.value, 20)
                            )
                          }
                          aria-label="علامة الدرس الثاني من 20"
                          className="w-full h-full bg-transparent text-center font-bold tabular-nums outline-none"
                        />
                      ) : (
                        <span className="font-bold tabular-nums">
                          {report.lesson2Score}
                        </span>
                      )}
                    </div>
                    <span className="font-bold shrink-0">من 20</span>
                  </div>
                </div>
              )}

              {/* Practical Subtotal out of 40 */}
              <div className="flex justify-end items-baseline gap-1.5 pl-4 font-bold text-[11.5px]">
                <span>العلامة:</span>
                <span className="report-dotted-value min-w-[64px] text-center tabular-nums">
                  {totals.hasPractical
                    ? formatScore(totals.practicalTotal)
                    : '\u00A0'}
                </span>
                <span className="tabular-nums">/ 40.</span>
              </div>
            </div>
          )}

          {/* 2/ Oral Exam */}
          {!isHidden('oral_section') && (
            <div className="space-y-1 text-[11px] leading-relaxed">
              <div className="flex items-center gap-1.5">
                <EditableText
                  as="div"
                  value={report.oralHeading}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('oralHeading', v)}
                  className="text-[12px] font-bold underline underline-offset-4"
                />
                {renderDeleteButton('oral_section', 'الاختبار الشفوي')}
              </div>

              {!isHidden('oral_subnote') && (
                <div className="flex items-center gap-1">
                  <EditableText
                    as="div"
                    value={report.oralSubnote}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('oralSubnote', v)}
                    className="font-bold text-[11px]"
                  />
                  {renderDeleteButton('oral_subnote', 'وصف الاختبار الشفوي')}
                </div>
              )}

              {canEdit ? (
                <textarea
                  rows={3}
                  value={report.oralNotes}
                  onChange={(e) => updateField('oralNotes', e.target.value)}
                  placeholder="سجل هنا محاور المساءلة الشفوية وملاحظات اللجنة حول إجابات المترشح(ة)..."
                  aria-label="ملاحظات الاختبار الشفوي"
                  className="report-lined-textarea w-full text-[11px]"
                />
              ) : (
                <div className="report-lined-readonly min-h-[58px] text-[11px] whitespace-pre-wrap">
                  {report.oralNotes}
                </div>
              )}

              <div className="flex justify-end items-center gap-1.5 pl-4 font-bold text-[11.5px]">
                <span>العلامة:</span>
                {canEdit ? (
                  <input
                    type="text"
                    inputMode="decimal"
                    value={report.oralScore}
                    onChange={(e) =>
                      updateField(
                        'oralScore',
                        clampScoreInput(e.target.value, 20)
                      )
                    }
                    placeholder="...."
                    aria-label="علامة الاختبار الشفوي من 20"
                    className="report-dotted-input w-[64px] text-center font-bold tabular-nums"
                  />
                ) : (
                  <span className="report-dotted-value min-w-[64px] text-center tabular-nums">
                    {report.oralScore.trim() ? report.oralScore : '\u00A0'}
                  </span>
                )}
                <span className="tabular-nums">/ 20.</span>
              </div>
            </div>
          )}

          {/* Cultural & Pedagogical Values + Grand Total */}
          {!isHidden('values_section') && (
            <div className="space-y-1.5 text-[11px] pt-0.5">
              <div className="flex items-baseline gap-x-2">
                <EditableText
                  value={report.culturalLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('culturalLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.culturalValue}
                  canEdit={canEdit}
                  onChange={(v) => updateField('culturalValue', v)}
                  placeholder="التقدير الثقافي العام واللغوي للمترشح(ة)"
                  className="flex-1"
                  ariaLabel="قيمة المترشح الثقافية"
                />
                {renderDeleteButton('values_section', 'التقدير الثقافي والتربوي')}
              </div>

              <div className="flex items-baseline gap-x-2">
                <EditableText
                  value={report.pedagogicalLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('pedagogicalLabel', v)}
                  className="font-bold shrink-0"
                />
                <DottedInput
                  value={report.pedagogicalValue}
                  canEdit={canEdit}
                  onChange={(v) => updateField('pedagogicalValue', v)}
                  placeholder="التقدير التربوي والبيداغوجي للمترشح(ة)"
                  className="flex-1"
                  ariaLabel="قيمة المترشح التربوية"
                />
              </div>

              <div className="flex items-center gap-3 pt-0.5">
                <EditableText
                  value={report.grandTotalLabel}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('grandTotalLabel', v)}
                  className="text-[14.5px] font-bold"
                />
                <div className="report-total-box">
                  <span className="font-bold text-[14.5px] tabular-nums">
                    {totals.hasAnyScore ? formatScore(totals.grandTotal) : ''}
                  </span>
                </div>
                <span className="text-[13.5px] font-bold">من 60</span>
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-[10.5px] font-semibold tabular-nums pt-1">
          1
        </div>
      </div>

      {/* ==================== PAGE 2 ==================== */}
      <div className="a4-sheet report-sheet flex flex-col justify-between overflow-hidden">
        <div className="space-y-4 pt-1 flex-1 flex flex-col">
          {/* Remarks Summary */}
          {!isHidden('remarks_section') && (
            <div className="space-y-2 flex-1 flex flex-col">
              <div className="flex items-center justify-center gap-1.5">
                <EditableText
                  as="h3"
                  value={report.remarksHeading}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('remarksHeading', v)}
                  className="text-center text-[14px] font-bold underline underline-offset-4"
                />
                {renderDeleteButton('remarks_section', 'خلاصة الملاحظات والتوجيهات')}
              </div>
              {canEdit ? (
                <textarea
                  value={report.remarksSummary}
                  onChange={(e) =>
                    updateField('remarksSummary', e.target.value)
                  }
                  placeholder="اكتب خلاصة الملاحظات والتوجيهات البيداغوجية المقدمة للأستاذ(ة)..."
                  aria-label="خلاصة الملاحظات والتوجيهات"
                  className="report-box-textarea flex-1 min-h-[200px] w-full text-[12px] leading-[1.8]"
                />
              ) : (
                <div className="report-box-readonly !border-b-0 flex-1 min-h-[200px] text-[12px] leading-[1.8] whitespace-pre-wrap">
                  {report.remarksSummary}
                </div>
              )}
            </div>
          )}

          {/* General Appreciation & Final Evaluation */}
          {!isHidden('final_eval_section') && (
            <div className="space-y-2 flex-1 flex flex-col">
              <div className="flex items-center justify-center gap-1.5">
                <EditableText
                  as="h3"
                  value={report.finalEvalHeading}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('finalEvalHeading', v)}
                  className="text-center text-[14px] font-bold underline underline-offset-4"
                />
                {renderDeleteButton('final_eval_section', 'التقدير العام والتقييم النهائي')}
              </div>
              {canEdit ? (
                <textarea
                  value={report.finalEvaluation}
                  onChange={(e) =>
                    updateField('finalEvaluation', e.target.value)
                  }
                  placeholder="اكتب التقدير العام والتقييم النهائي للجنة..."
                  aria-label="التقدير العام والتقييم النهائي"
                  className="report-box-textarea flex-1 min-h-[180px] w-full text-[12px] leading-[1.8]"
                />
              ) : (
                <div className="report-box-readonly !border-b-0 flex-1 min-h-[180px] text-[12px] leading-[1.8] whitespace-pre-wrap">
                  {report.finalEvaluation}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Decision & Signatures Section */}
        <div className="space-y-3.5 pt-2">
          <hr className="border-t border-slate-800" />

          {!isHidden('proposal_section') && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5">
                <EditableText
                  as="div"
                  value={report.proposalLeadText}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('proposalLeadText', v)}
                  className="text-[12px] font-bold"
                />
                {renderDeleteButton('proposal_section', 'اقتراح اللجنة')}
              </div>

              <div className="flex flex-wrap items-center justify-around gap-4 py-1">
                {(
                  [
                    { id: 'accepted', label: report.proposalAcceptedLabel },
                    { id: 'deferred', label: report.proposalDeferredLabel },
                    { id: 'rejected', label: report.proposalRejectedLabel },
                  ] as const
                ).map((item) => {
                  const isSelected = report.proposal === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!canEdit}
                      onClick={() => toggleProposal(item.id)}
                      className={`flex items-center gap-2 text-[12px] font-bold ${
                        canEdit ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        className={`inline-flex h-[22px] w-[54px] items-center justify-center rounded-full border border-slate-900 transition-colors ${
                          isSelected
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-transparent'
                        }`}
                      >
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!isHidden('signatures_section') && (
            <div className="space-y-2 pt-0.5">
              <div className="flex items-center justify-center gap-1.5">
                <EditableText
                  as="div"
                  value={report.signaturesHeading}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('signaturesHeading', v)}
                  className="text-center text-[12px] font-bold underline underline-offset-4"
                />
                {renderDeleteButton('signatures_section', 'إمضاء أعضاء اللجنة')}
              </div>

              <div className="grid grid-cols-3 gap-4 text-[11.5px] font-bold">
                <div className="flex items-baseline gap-1.5">
                  <span className="shrink-0">الرئيس:</span>
                  <DottedInput
                    value={report.presidentSignatureName}
                    canEdit={canEdit}
                    onChange={(v) => updateField('presidentSignatureName', v)}
                    placeholder="........"
                    className="flex-1 min-w-0"
                    ariaLabel="إمضاء الرئيس"
                  />
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="shrink-0">العضو الأول:</span>
                  <DottedInput
                    value={report.member1SignatureName}
                    canEdit={canEdit}
                    onChange={(v) => updateField('member1SignatureName', v)}
                    placeholder="........"
                    className="flex-1 min-w-0"
                    ariaLabel="إمضاء العضو الأول"
                  />
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="shrink-0">العضو الثاني:</span>
                  <DottedInput
                    value={report.member2SignatureName}
                    canEdit={canEdit}
                    onChange={(v) => updateField('member2SignatureName', v)}
                    placeholder="........"
                    className="flex-1 min-w-0"
                    ariaLabel="إمضاء العضو الثاني"
                  />
                </div>
              </div>
            </div>
          )}

          {!isHidden('director_decision') && (
            <div className="flex items-baseline justify-center gap-2 pt-1.5 text-[12px] font-bold">
              <EditableText
                value={report.directorDecisionLabel}
                canEdit={canEdit}
                onCommit={(v) => updateField('directorDecisionLabel', v)}
                className="shrink-0"
              />
              <DottedInput
                value={report.directorDecision}
                canEdit={canEdit}
                onChange={(v) => updateField('directorDecision', v)}
                placeholder="...................................."
                className="w-[270px]"
                ariaLabel="قرار السيد مدير التربية"
              />
              {renderDeleteButton('director_decision', 'قرار مدير التربية')}
            </div>
          )}

          {!isHidden('footer_sign') && (
            <div className="flex justify-end pt-2 pl-8">
              <div className="text-center space-y-1 text-[11.5px] font-bold min-w-[200px]">
                <div className="flex items-baseline justify-center gap-1.5">
                  <EditableText
                    value={report.signedAtPrefix}
                    canEdit={canEdit}
                    onCommit={(v) => updateField('signedAtPrefix', v)}
                    className="shrink-0"
                  />
                  <DottedInput
                    value={report.signedAtDate}
                    canEdit={canEdit}
                    onChange={(v) => updateField('signedAtDate', v)}
                    placeholder="..../..../...."
                    align="center"
                    className="w-[115px] tabular-nums"
                    ariaLabel="تاريخ الإمضاء"
                  />
                  {renderDeleteButton('footer_sign', 'توقيع مصلحة التكوين والتفتيش')}
                </div>
                <EditableText
                  as="div"
                  value={report.footerLine1}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('footerLine1', v)}
                />
                <EditableText
                  as="div"
                  value={report.footerLine2}
                  canEdit={canEdit}
                  onCommit={(v) => updateField('footerLine2', v)}
                />
              </div>
            </div>
          )}

          <div className="text-center text-[10.5px] font-semibold tabular-nums pt-1">
            2
          </div>
        </div>
      </div>
    </div>
  );
};
