export type ConfirmationProposal = 'accepted' | 'deferred' | 'rejected' | '';

export interface ConfirmationReportData {
  id: string;
  updatedAt: number;
  approved: boolean;
  approvedAt?: number;
  hiddenBlocks: string[];

  // Editable Header & Template Texts
  republicTitle: string;
  ministryTitle: string;
  directorate: string;
  serviceLabel: string;
  officeLabel: string;
  reportNumberPrefix: string;
  reportNumber: string;
  reportTitle: string;
  reportSubtitle: string;
  legalPreamble: string;

  // Committee
  committeeHeading: string;
  examDate: string;
  examSchool: string;
  examCity: string;
  wilaya: string;
  presidentName: string;
  presidentSubject: string;
  member1Name: string;
  member1School: string;
  member2Name: string;
  member2SchoolType: string;
  member2School: string;

  // Candidate
  candidateHeading: string;
  candidateName: string;
  birthDate: string;
  birthPlace: string;
  diploma: string;
  traineeSince: string;
  decisionNumber: string;
  financialVisaNumber: string;
  financialVisaDate: string;

  // Practical Exam
  practicalHeading: string;
  practicalSubnote: string;
  lesson1Topic: string;
  lesson1Objective: string;
  lesson1Class: string;
  lesson1From: string;
  lesson1To: string;
  lesson1Score: string;
  lesson2Topic: string;
  lesson2Objective: string;
  lesson2Class: string;
  lesson2From: string;
  lesson2To: string;
  lesson2Score: string;

  // Oral Exam
  oralHeading: string;
  oralSubnote: string;
  oralNotes: string;
  oralScore: string;

  // Values & Totals
  culturalLabel: string;
  culturalValue: string;
  pedagogicalLabel: string;
  pedagogicalValue: string;
  grandTotalLabel: string;

  // Page 2
  remarksHeading: string;
  remarksSummary: string;
  finalEvalHeading: string;
  finalEvaluation: string;
  proposalLeadText: string;
  proposalAcceptedLabel: string;
  proposalDeferredLabel: string;
  proposalRejectedLabel: string;
  proposal: ConfirmationProposal;
  signaturesHeading: string;
  presidentSignatureName: string;
  member1SignatureName: string;
  member2SignatureName: string;
  directorDecisionLabel: string;
  directorDecision: string;
  signedAtPrefix: string;
  signedAtDate: string;
  footerLine1: string;
  footerLine2: string;
}
