# SchoolOS Pro – Al-Tarbiyyah School System

Multi-campus school management system (Girls, Boys, Montessori campuses), Haripur, Pakistan.

**Stack:** React + TypeScript + Vite + Tailwind CSS 3.4. Database and login (Supabase) come in Phase 3.

## Status

| Phase | What | State |
|---|---|---|
| 0 | Project setup, Stitch design system (colours, fonts, icons) | Done |
| 1 | Layout: sidebar, header, all 25 menu pages, phone menu | Done |
| 2 | Main Dashboard (converted from the Stitch design, sample data) | Done |
| 3 | Database and login with roles (Supabase) | Waiting |
| 4+ | Modules one by one (see `docs/ROADMAP.md`) | Waiting |

The app is a PWA: on a phone it can be installed to the home screen (“Install App” button, or browser menu).

## Run on a computer

```
npm install
npm run dev
```

## Rules of this project

- Original Stitch designs are never edited or deleted. Components copy their classes exactly.
- One module at a time. Each module reads its own Stitch design first.
- All numbers on the dashboard are sample data until Supabase is connected.
- School name, campus, session and logo come from `src/data/school.ts` and `public/assets/school-logo.png`.
- Menu items come from `src/config/navigation.ts`.

## Folders

```
src/components/layout     sidebar, header, page frame
src/components/ui         small reusable pieces
src/components/dashboard  dashboard sections
src/config                menu list
src/data                  school identity and sample data
src/pages                 one file per page
src/types                 data definitions
docs                      roadmap, pending items, Maria plan
```
