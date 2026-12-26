# MotorTrace • L320 Workshop

An owner’s case file for a reported Range Rover Sport 3.6 TDV8 fuel pump fault in Zimbabwe. Start with the actual starting symptom. Keep a diagnosis separate from a supplier’s offer. This is a manual, rules-based record. It does not read the vehicle, validate VINs or certify parts.

## Start on your Mac

Open this folder in Cursor with Node 24 installed. In the integrated terminal run

```sh
npm ci
npm run dev
```

Open the localhost address Vite prints. Use the same browser profile and origin to revisit the record. To check the build run

```sh
npm test
npm run build
npm run preview
```

## What works

- One editable vehicle, one case and one supplier quote. The model is reported and the illustration is generated. Year, market, mileage, symptoms and workshop evidence start blank.
- Five text evidence records, an activity log, workshop questions, reference mismatch checks and print, copy and download controls.
- The only persistent state is the browser key motortrace.case.001.v1. Local development, a hosted site and a different device each have separate data. Export a report before clearing browser storage. A text export cannot be imported. Avoid saving full VINs or sensitive documents. The most recent tab to save wins.
- React and TypeScript with Vite. Domain rules live in src/domain.ts. React screens and local storage live in src/main.tsx. Tests run in Node without connecting to the car.

## Evidence sources

The diagnostic questions follow the [TDV8 3.6 engine controls workshop extract](https://www.rrsport.co.uk/gallery/albums/userpics/15702/Diagnosis%20and%20Testing~0.pdf) and [fuel system extract](https://www.rrsport.co.uk/gallery/albums/userpics/15702/Diagnosis%20and%20Testing.pdf). These public copies may be outdated. Have a qualified technician check applicability in [JLR TOPIx](https://topix.landrover.jlrext.com/topix/vehicle/lookupForm). Do not attempt high-pressure fuel tests or loosen diesel lines.

## Next web milestone

Use the prompt in NEXT.md with Cursor or Codex. Run one editing agent per working tree. Review changes before merging them. This standalone codebase has no publishing credentials. Changes on your Mac do not automatically update any hosted version.
