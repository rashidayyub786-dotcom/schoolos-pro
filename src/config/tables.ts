// One place that lists every Google-Sheet table the app uses (name, id prefix, column names).
// The first column is always the row id. The backend creates a missing tab automatically.
export interface TableDef { name: string; prefix: string; cols: string[] }
const t = (name: string, prefix: string, cols: string[]): TableDef => ({ name, prefix, cols: [...cols, 'updatedBy', 'updatedAt'] });

export const T = {
  feeStructure: t('FeeStructure', 'FS', ['feeId', 'campus', 'className', 'head', 'amount']),
  concessions: t('Concessions', 'CN', ['concessionId', 'studentId', 'studentName', 'campus', 'type', 'value', 'reason']),
  vouchers: t('Vouchers', 'VC', ['voucherId', 'studentId', 'studentName', 'fatherName', 'className', 'section', 'campus', 'month', 'fee', 'transport', 'arrears', 'concession', 'fine', 'total', 'paid', 'status', 'dueDate']),
  payments: t('Payments', 'PY', ['paymentId', 'voucherId', 'studentId', 'studentName', 'campus', 'amount', 'date', 'method', 'note']),
  exams: t('Exams', 'EX', ['examId', 'name', 'term', 'startDate', 'totalMarks']),
  subjects: t('Subjects', 'SB', ['subjectId', 'className', 'name', 'totalMarks']),
  marks: t('Marks', 'MK', ['markId', 'examId', 'studentId', 'studentName', 'className', 'section', 'campus', 'subject', 'obtained', 'total']),
  timetable: t('Timetable', 'TT', ['slotId', 'campus', 'className', 'section', 'day', 'period', 'subject', 'teacher']),
  salaryProfiles: t('SalaryProfiles', 'SP', ['staffId', 'name', 'campus', 'basic', 'allowance', 'deduction']),
  payslips: t('Payslips', 'PS', ['slipId', 'staffId', 'name', 'campus', 'month', 'basic', 'allowance', 'deduction', 'absentDays', 'absentDeduction', 'net', 'status', 'paidOn']),
  leaves: t('Leaves', 'LV', ['leaveId', 'staffId', 'name', 'campus', 'fromDate', 'toDate', 'type', 'reason', 'status']),
  books: t('Books', 'BK', ['bookId', 'campus', 'title', 'author', 'category', 'copies', 'shelf']),
  loans: t('Loans', 'LN', ['loanId', 'bookId', 'title', 'campus', 'borrowerId', 'borrowerName', 'issueDate', 'dueDate', 'returnDate', 'fine', 'status']),
  routes: t('Routes', 'RT', ['routeId', 'campus', 'name', 'vehicle', 'driver', 'driverPhone', 'fee', 'stops']),
  transportAssign: t('TransportAssign', 'TA', ['assignId', 'studentId', 'studentName', 'campus', 'routeId', 'routeName', 'stop']),
  notices: t('Notices', 'NT', ['noticeId', 'campus', 'title', 'body', 'audience', 'date']),
  classes: t('Classes', 'CL', ['classId', 'campus', 'className', 'section', 'classTeacher', 'room']),
  syllabus: t('Syllabus', 'SY', ['sloId', 'className', 'subject', 'term', 'unit', 'slo']),
  coverage: t('Coverage', 'CV', ['coverageId', 'sloId', 'campus', 'section', 'date', 'teacher', 'status', 'mastery']),
  homework: t('Homework', 'HW', ['hwId', 'campus', 'className', 'section', 'subject', 'title', 'details', 'dueDate', 'date']),
  qbank: t('QBank', 'QB', ['qid', 'className', 'subject', 'chapter', 'type', 'marks', 'question', 'answer']),
  inventory: t('Inventory', 'IN', ['itemId', 'campus', 'name', 'category', 'qty', 'unit', 'price', 'minQty']),
  storeTx: t('StoreTx', 'TX', ['txId', 'itemId', 'name', 'campus', 'type', 'qty', 'date', 'party', 'note']),
  visitors: t('Visitors', 'VS', ['visitId', 'campus', 'name', 'phone', 'cnic', 'purpose', 'toMeet', 'date', 'timeIn', 'timeOut']),
} as const;
