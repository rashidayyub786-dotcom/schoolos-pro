# SchoolOS Pro – Al-Tarbiyyah School System, Haripur

React + TypeScript + Vite + Tailwind 3.4. Data lives in a Google Sheet through a Google Apps Script backend (`backend/Code.gs`). Free to run: GitHub Pages + Google Sheets.

## Modules (all working, demo mode until the backend address is set)
Landing page + PIN login (roles: principal / campus admin) • Students (bulk names, Excel import, bulk photos) • Parents • Teachers & Staff • Admissions • Attendance (QR scan, students and staff) • Fees & Finance (structure, vouchers, collection, receipts, defaulters, concessions) • Examinations & Results (marks entry, report cards) • Timetable • Classes • Subjects • Syllabus & SLOs • Homework • Question Bank • Paper Composer • Payroll • HR leaves • Library • Transport • School Store • Visitors • Communication (notices + WhatsApp) • Reports & Analytics • Settings (users).

## Go live (one time, on a PC) – see docs/BACKEND-DEPLOY.md
Paste `backend/Code.gs` into the sheet's Apps Script, deploy as Web app, put the `/exec` address in `src/config/backend.ts`.

## Other schools
Change name/logo in `src/data/school.ts` and the campus names in `src/lib/admissions.ts`; give each school its own sheet + script.
