export const questions = [
  {
    title: 'What happens when you try to start the car?',
    options: [
      'Cranks but won’t start',
      'Clicks or stays silent',
      'Starts then stalls',
      'Other or unsure',
    ],
  },
  {
    title: 'When did the problem first appear?',
    options: [
      'While driving',
      'After being parked',
      'After refuelling or service',
      'I’m not sure',
    ],
  },
  {
    title: 'Which pump did the mechanic suspect?',
    options: [
      'In-tank lift pump',
      'High-pressure pump',
      'Both pumps',
      'They didn’t specify',
    ],
  },
]
export const evidence = [
  [
    'Diagnostic scan',
    'Record the module, full fault codes and any freeze-frame readings before codes are cleared.',
  ],
  [
    'Battery and starter',
    'Ask for the battery test result and whether the engine turned at a normal speed.',
  ],
  [
    'Low-pressure fuel supply',
    'Ask for the measured supply, filter condition and lift pump power and ground checks.',
  ],
  [
    'Fuel rail pressure',
    'If the engine cranks, ask for requested and actual rail pressure with units. Leave high-pressure tests to a diesel specialist.',
  ],
  [
    'Mechanic’s findings',
    'Who assessed the car? Record the tests, alternative causes considered, conclusion and any repair outcome.',
  ],
]
export const emptyCase = {
  year: '',
  mileage: '',
  market: '',
  notes: '',
  answers: [-1, -1, -1],
  step: 0,
  entries: evidence.map(() => ''),
  outcome: 'Unconfirmed',
  pumpType: 'Unknown',
  part: '',
  supplier: '',
  price: '',
  currency: 'USD',
  delivery: '',
  oldRef: '',
  newRef: '',
  fitment: '',
  agreed: false,
  warranty: false,
  timeline: [] as { date: string; label: string }[],
}
export type Case = typeof emptyCase
export const key = 'motortrace.case.001.v1'
export function status(c: Case) {
  return c.entries[4].trim() ? c.outcome : 'Unconfirmed'
}
export function nextCheck(c: Case) {
  switch (c.answers[0]) {
    case 0:
      return 'Ask for a scan, cranking speed and low-pressure fuel supply results. If supply is adequate, compare requested and actual rail pressure. A low reading alone cannot identify a failed pump.'
    case 1:
      return 'Start with the battery, connections, starter circuit and start authorisation. Ask whether the engine actually turns over before considering a fuel pump.'
    case 2:
      return 'Ask for the fault codes and what happens to fuel pressure and the engine speed signal just before it stalls. Avoid driving a vehicle that may stall.'
    default:
      return 'Ask whether the starter actually turns the engine and whether it fires. Request the original scan and a description of the symptoms before ordering a pump.'
  }
}
export function review(c: Case) {
  const warnings: string[] = []
  if (status(c) !== 'Pump fault reported')
    warnings.push(
      'A specific pump failure has no supporting technician conclusion on file.',
    )
  if (c.answers[2] !== 0 && c.answers[2] !== 1)
    warnings.push('Clarify which pump the workshop identified.')
  else if (c.pumpType !== questions[2].options[c.answers[2]])
    warnings.push(
      'Quoted pump type is missing or differs from the workshop’s suspected pump.',
    )
  if (c.answers[0] === 1)
    warnings.push(
      'Resolve the no-crank symptom before attributing it to fuel delivery.',
    )
  if (!c.entries[2].trim() || (c.answers[2] === 1 && !c.entries[3].trim()))
    warnings.push(
      'Request relevant fuel supply test results before making a decision.',
    )
  if (!c.part.trim() || !c.newRef.trim())
    warnings.push('Record the quoted part and its reference number.')
  if (!c.fitment.trim() || !c.agreed)
    warnings.push(
      'Request written VIN and fitment confirmation from the supplier.',
    )
  if (!c.warranty)
    warnings.push('Check the warranty and wrong-part return policy.')
  const normalize = (s: string) => s.toUpperCase().replace(/[ -]/g, '')
  if (
    c.oldRef.trim() &&
    c.newRef.trim() &&
    normalize(c.oldRef) !== normalize(c.newRef)
  )
    warnings.push(
      'References differ. Request proof of a supersession or compatible replacement.',
    )
  return warnings
}
export function report(c: Case) {
  return [
    'MotorTrace / Case 001 / Fuel pump investigation',
    'Range Rover Sport L320 · 3.6 TDV8 (reported)',
    'Model year: ' +
      (c.year || 'Unknown') +
      '   Mileage: ' +
      (c.mileage ? c.mileage + ' km' : 'Unknown') +
      '   Market: ' +
      (c.market || 'Unknown'),
    'Claim: ' + status(c) + ' · Owner records only, no independent diagnosis.',
    '',
    'STARTING SYMPTOMS',
    ...questions.map(
      (q, i) => q.title + ' ' + (q.options[c.answers[i]] || 'Not recorded'),
    ),
    'Notes: ' + (c.notes.trim() || 'None'),
    '',
    'NEXT QUESTION FOR THE WORKSHOP',
    nextCheck(c),
    '',
    'EVIDENCE',
    ...evidence.map(
      ([label, help], i) =>
        label + ' — ' + (c.entries[i].trim() || 'Missing. ' + help),
    ),
    '',
    'SUPPLIER QUOTE',
    [c.supplier, c.part, c.newRef].filter(Boolean).join(' · ') ||
      'No quote recorded',
    'Quoted pump type: ' + c.pumpType,
    'Existing reference: ' + (c.oldRef || 'Unknown'),
    'Item: ' +
      (c.price ? c.currency + ' ' + c.price : 'Unknown') +
      '   Delivery: ' +
      (c.delivery ? c.currency + ' ' + c.delivery : 'Unknown'),
    'Fitment evidence: ' + (c.fitment || 'None'),
    'Written fitment confirmation recorded: ' + (c.agreed ? 'Yes' : 'No'),
    'Return terms checked: ' + (c.warranty ? 'Yes' : 'No'),
    ...review(c),
    'Check all fitment and test results with a qualified workshop before purchase.',
    '',
    'Workshop chart: https://www.rrsport.co.uk/gallery/albums/userpics/15702/Diagnosis%20and%20Testing~0.pdf',
  ].join('\n')
}
