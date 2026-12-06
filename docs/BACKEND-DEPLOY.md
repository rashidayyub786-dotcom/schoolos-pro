# Backend deploy (one time, on a PC)
Sheet: "SchoolOS Pro Data" (Users + Admissions tabs already created, in rashidayyub786@gmail.com Drive).
1. Open the sheet > Extensions > Apps Script.
2. Delete the sample code, paste all of `backend/Code.gs`, Save.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy, allow permissions.
4. Copy the web app URL (ends with /exec) into `src/config/backend.ts` (API_URL), commit, push.
5. First login: user name + setup code from the Users tab (setupCode column); the app then asks for a new PIN. Delete nothing in pinHash.
Setup codes are one-time: after the first login the code is erased.

Note: new tabs (Fees, Exams, Library, etc.) are created automatically by the script the first time a module is used. After any app update that changes `backend/Code.gs`, paste it again and use Deploy > Manage deployments > Edit > New version.
