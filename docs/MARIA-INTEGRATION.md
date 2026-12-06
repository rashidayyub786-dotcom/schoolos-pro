# Connecting SchoolOS Pro with Maria

Maria (repository `maria`, Apps Script + Gemini Live) today saves staff reports to a Google Sheet and reads parent fee data from a family-wise fee register.

## Plan

1. **Phase 3 (Google Sheet)** creates one database for SchoolOS Pro. All modules write there.
2. **Read-only link for Maria.** A small Google Sheet view per topic (daily staff reports, family fee dues, attendance summary, admissions) exposed through a restricted key that can only read those views. Maria's Apps Script fetches them; no school-wide totals are stored in Maria.
3. **Maria to SchoolOS.** Maria's staff reports and parent complaints are posted by Apps Script into Google Sheet tables (`staff_reports`, `parent_complaints`), so the principal sees them on the SchoolOS dashboard.
4. **Install.** Both stay separate installable phone apps; the dashboard gets a “Maria” card that opens her command center.

## Rules
- Features already working in Maria are never removed or disturbed.
- Nothing paid: free Google Sheet tier, Apps Script and GitHub Pages only.
- Parent-level fee data only; no school-wide fee totals inside Maria.
- Keys are never committed to this repository.
