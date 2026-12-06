import CrudPage from '../../components/common/CrudPage';
import { T } from '../../config/tables';

export const ClassesPage = () => (
  <CrudPage title="Classes & Sections" def={T.classes} addLabel="Add class" filters={['campus', 'className']}
    fields={[{ key: 'campus', label: 'Campus', type: 'campus' }, { key: 'className', label: 'Class', type: 'class' }, { key: 'section', label: 'Section', type: 'section' }, { key: 'classTeacher', label: 'Class teacher' }, { key: 'room', label: 'Room' }]} />
);

export const SubjectsPage = () => (
  <CrudPage title="Subjects" subtitle="Same subjects in every campus" def={T.subjects} addLabel="Add subject" filters={['className']}
    fields={[{ key: 'className', label: 'Class', type: 'class' }, { key: 'name', label: 'Subject', required: true }, { key: 'totalMarks', label: 'Total marks', type: 'number', def: '100' }]} />
);

export const SyllabusPage = () => (
  <CrudPage title="Syllabus & SLOs" subtitle="Pakistan National Curriculum SLOs" def={T.syllabus} addLabel="Add SLO" filters={['className']}
    fields={[{ key: 'className', label: 'Class', type: 'class' }, { key: 'subject', label: 'Subject', required: true }, { key: 'term', label: 'Term', type: 'select', options: ['Term 1', 'Term 2', 'Term 3'] }, { key: 'unit', label: 'Unit / Chapter' }, { key: 'slo', label: 'SLO', type: 'textarea', required: true }]} />
);

export const HomeworkPage = () => (
  <CrudPage title="Homework" def={T.homework} addLabel="Add homework" filters={['campus', 'className', 'section']}
    fields={[{ key: 'campus', label: 'Campus', type: 'campus' }, { key: 'className', label: 'Class', type: 'class' }, { key: 'section', label: 'Section', type: 'section' }, { key: 'subject', label: 'Subject', required: true }, { key: 'title', label: 'Title', required: true }, { key: 'dueDate', label: 'Due date', type: 'date' }, { key: 'details', label: 'Details', type: 'textarea', list: false }, { key: 'date', label: 'Given on', type: 'date', list: false }]} />
);

export const QuestionBankPage = () => (
  <CrudPage title="Question Bank" def={T.qbank} addLabel="Add question" filters={['className']}
    fields={[{ key: 'className', label: 'Class', type: 'class' }, { key: 'subject', label: 'Subject', required: true }, { key: 'chapter', label: 'Chapter' }, { key: 'type', label: 'Type', type: 'select', options: ['MCQ', 'Short', 'Long', 'Fill in the blank', 'True/False'] }, { key: 'marks', label: 'Marks', type: 'number', def: '1' }, { key: 'question', label: 'Question', type: 'textarea', required: true }, { key: 'answer', label: 'Answer / key', type: 'textarea', list: false }]} />
);

export const RoutesPage = () => (
  <CrudPage title="Transport routes" def={T.routes} addLabel="Add route" filters={['campus']}
    fields={[{ key: 'campus', label: 'Campus', type: 'campus' }, { key: 'name', label: 'Route name', required: true }, { key: 'vehicle', label: 'Vehicle no.' }, { key: 'driver', label: 'Driver' }, { key: 'driverPhone', label: 'Driver phone' }, { key: 'fee', label: 'Monthly fee (Rs)', type: 'number' }, { key: 'stops', label: 'Stops', type: 'textarea', list: false }]} />
);

export const LeavesPage = () => (
  <CrudPage title="HR – Staff leaves" def={T.leaves} addLabel="Add leave request" filters={['campus']}
    fields={[{ key: 'campus', label: 'Campus', type: 'campus' }, { key: 'staffId', label: 'Staff ID (ST-0001)' }, { key: 'name', label: 'Staff name', required: true }, { key: 'type', label: 'Type', type: 'select', options: ['Casual', 'Sick', 'Annual', 'Unpaid'] }, { key: 'fromDate', label: 'From', type: 'date' }, { key: 'toDate', label: 'To', type: 'date' }, { key: 'reason', label: 'Reason', type: 'textarea', list: false }, { key: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Rejected'] }]}
    actions={(r, { save }) => r.status === 'Pending' ? (
      <>
        <button className="text-secondary font-semibold font-body-sm text-body-sm" onClick={() => save([{ leaveId: r.leaveId, status: 'Approved' }])}>Approve</button>
        <button className="text-error font-semibold font-body-sm text-body-sm ml-3" onClick={() => save([{ leaveId: r.leaveId, status: 'Rejected' }])}>Reject</button>
      </>
    ) : null} />
);

export const VisitorsPage = () => (
  <CrudPage title="Visitors" def={T.visitors} addLabel="New visitor" filters={['campus']} noDelete
    fields={[{ key: 'campus', label: 'Campus', type: 'campus' }, { key: 'name', label: 'Visitor name', required: true }, { key: 'phone', label: 'Phone' }, { key: 'cnic', label: 'CNIC', list: false }, { key: 'purpose', label: 'Purpose' }, { key: 'toMeet', label: 'Whom to meet' }, { key: 'date', label: 'Date', type: 'date' }, { key: 'timeIn', label: 'Time in', def: new Date().toTimeString().slice(0, 5) }, { key: 'timeOut', label: 'Time out' }]}
    actions={(r, { save }) => !r.timeOut ? (
      <button className="text-secondary font-semibold font-body-sm text-body-sm" onClick={() => save([{ visitId: r.visitId, timeOut: new Date().toTimeString().slice(0, 5) }])}>Check out</button>
    ) : null} />
);

export const NoticesPage = () => (
  <CrudPage title="Communication" subtitle="Notices and circulars" def={T.notices} addLabel="New notice" filters={['campus']}
    fields={[{ key: 'campus', label: 'Campus', type: 'select', options: ['All', 'Girls Campus', 'Boys Campus', 'Montessori Campus'] }, { key: 'audience', label: 'For', type: 'select', options: ['Parents', 'Teachers', 'Students', 'Everyone'] }, { key: 'title', label: 'Title', required: true }, { key: 'date', label: 'Date', type: 'date' }, { key: 'body', label: 'Message', type: 'textarea', required: true, list: false }]}
    actions={(r) => (
      <a className="text-secondary font-semibold font-body-sm text-body-sm" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`*${r.title}*\n${r.body}`)}`}>WhatsApp</a>
    )} />
);
