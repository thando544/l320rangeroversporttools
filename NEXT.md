# Cursor or Codex • Next implementation prompt

Open the extracted folder in Cursor. Use this prompt in Agent mode or a Codex coding session.

> Continue the MotorTrace web app from this repository. Read README.md, src/domain.ts, src/main.tsx and the tests. Implement a complete second milestone for comparing multiple supplier quotes for Case 001, preserving the existing design and all current workflows. Use React and strict TypeScript. Keep this release browser-local and web-only.
>
> Migrate the existing single quote to a versioned list with stable IDs without losing evidence, notes or answers. Preserve the old record until migration succeeds. Add create, edit, duplicate and archive controls. Capture supplier, date, location, pump type, existing and quoted reference, condition, price, freight to Victoria Falls, duty, labour, currency, availability, warranty and return terms. Distinguish unknown costs from zero. Show comparable totals only when the currency and components match. Show unresolved checks beside each quote. Never mark fitment or diagnosis verified from a checklist. Include all active quotes in the printable and text reports.
>
> Add versioned JSON export and preview-before-import with runtime validation, a confirmation before replacing the browser case, and no data loss on invalid import. Preserve backward compatibility with motortrace.case.001.v1. Add automated tests for migration, malformed input, totals, decimals, currency differences, unknowns, mixed pump types and mismatched references. Run npm test and npm run build, check small and large layouts, and report changed files and verification. Implement the changes now. Leave native mobile, backend sync, AI, live VIN catalogues, OBD and 3D work for later.
