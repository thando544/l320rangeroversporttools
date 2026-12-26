import { useState, useEffect, useRef } from 'react'
import type { ReactNode, FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity,
  CarFront,
  PackageCheck,
  FileText,
  Pencil,
  Check,
  Plus,
  Clock3,
  MonitorCheck,
  ClipboardList,
  X,
  Gauge,
  BatteryCharging,
  Fuel,
  ScanLine,
  Copy,
  Printer,
  ChevronRight,
  CircleHelp,
  Download,
  FilePenLine,
  NotebookPen,
  ShieldCheck,
  TriangleAlert,
  BookOpen,
  MessageSquareText,
  History,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import './style.css'
import {
  emptyCase,
  key,
  evidence,
  questions,
  status,
  nextCheck,
  review,
  report,
  type Case,
} from './domain.ts'

const pages = ['Overview', 'Evidence', 'Parts check', 'Case report']
const icons = [ScanLine, BatteryCharging, Fuel, Gauge, FilePenLine]
const chart =
  'https://www.rrsport.co.uk/gallery/albums/userpics/15702/Diagnosis%20and%20Testing~0.pdf'
function read() {
  try {
    const json = localStorage.getItem(key)
    const saved: Case = json ? { ...emptyCase, ...JSON.parse(json) } : emptyCase
    if (
      saved.entries.length !== 5 ||
      saved.answers.length !== 3 ||
      saved.step < 0 ||
      saved.step > 3
    )
      throw new Error()
    return { data: saved, ok: true }
  } catch {
    return { data: emptyCase, ok: false }
  }
}
const initial = read()
function Modal({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-inner">
        <div className="row">
          <h2>{title}</h2>
          <button className="square" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function App() {
  const [c, set] = useState(initial.data)
  const [ok, stored] = useState(initial.ok)
  const [page, show] = useState(0)
  const [modal, open] = useState<number | string>('')
  const [note, notify] = useState('')
  const [draft, edit] = useState(c)
  useEffect(() => {
    if (note) {
      const t = setTimeout(() => notify(''), 2400)
      return () => clearTimeout(t)
    }
  }, [note])
  function save(p: Partial<Case>, label?: string) {
    const data = { ...c, ...p }
    if (label)
      data.timeline = [
        { date: new Date().toISOString(), label },
        ...c.timeline,
      ].slice(0, 100)
    set(data)
    if (initial.ok) {
      try {
        localStorage.setItem(key, JSON.stringify(data))
        stored(true)
      } catch {
        stored(false)
      }
    }
  }
  function go(i: number) {
    show(i)
    edit(c)
    window.scrollTo(0, 0)
  }
  function launch(which: number | string) {
    edit(c)
    open(which)
  }
  function close() {
    open('')
  }
  const count = c.entries.filter((x) => x.trim()).length
  const q = questions[c.step]
  const msg = status(c)
  const handoff = report(c)
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([handoff], { type: 'text/plain;charset=utf-8' }),
    )
    a.download = 'MotorTrace-Case-001.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1500)
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      notify('Copied to clipboard')
    } catch {
      open(text === handoff ? 'Copy report' : 'Copy request')
    }
  }
  const request =
    'Hi, I’m reviewing a Range Rover Sport L320 3.6 TDV8 before purchase. Please send the original scan and test results. ' +
    [
      'The engine cranks but won’t start. Could you confirm cranking speed, low-pressure supply and actual versus requested rail pressure?',
      'The car clicks or stays silent. Could you check battery condition, connections, starter circuit and start authorisation first?',
      'The engine starts then stalls. Could you check the fuel pressure and engine speed signal around the time it stalls?',
    ][c.answers[0]]
  const message =
    (c.answers[0] === -1 || c.answers[0] === 3
      ? 'Hi, I’m reviewing a Range Rover Sport L320 3.6 TDV8. Does the engine turn over and fire? Please send the original scan.'
      : request) +
    ' If you suspect a pump, which one and what test supports that? Please include its reference and an itemised quote. Please consult me before replacing parts.'
  const list = (full = false) => (
    <section className="card checklist">
      <div className="row">
        <h2>Evidence checklist</h2>
        <span className="counter">{count} of 5</span>
      </div>
      <progress value={count} max={5} aria-label="Evidence items recorded" />
      {evidence.map(([title, desc], i) => {
        const Icon = icons[i],
          done = !!c.entries[i].trim()
        return (
          <button
            className={'item ' + (done ? 'done' : '')}
            key={title}
            onClick={() => launch(i)}
          >
            <Icon />
            <span>
              {title}
              {full && <small>{done ? c.entries[i] : desc}</small>}
            </span>
            {done ? <Check className="tick" /> : <Plus className="plus" />}
          </button>
        )
      })}
      {!full && (
        <button className="textlink" onClick={() => go(1)}>
          View all evidence <ChevronRight />
        </button>
      )}
    </section>
  )
  function field(
    k: keyof Case,
    title: string,
    hint = '',
    kind = 'text',
    required = false,
  ) {
    return (
      <label className="field">
        {title}
        <input
          type={kind}
          required={required}
          min={kind === 'number' ? (k === 'year' ? 2005 : 0) : undefined}
          max={k === 'year' ? 2013 : undefined}
          step={['price', 'delivery'].includes(k) ? '0.01' : undefined}
          value={String(draft[k])}
          placeholder={hint}
          maxLength={140}
          onChange={(e) => edit({ ...draft, [k]: e.target.value })}
        />
      </label>
    )
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    if (typeof modal === 'number') {
      const entries = [...c.entries]
      entries[modal] = draft.entries[modal].trim()
      save(
        { entries, outcome: entries[4] ? draft.outcome : 'Unconfirmed' },
        (entries[modal] ? 'Updated ' : 'Cleared ') + evidence[modal][0],
      )
    } else if (modal === 'Vehicle details')
      save(
        { year: draft.year, mileage: draft.mileage, market: draft.market },
        'Updated vehicle details',
      )
    else if (modal === 'Case notes')
      save({ notes: draft.notes }, 'Updated case notes')
    else if (modal === 'Supplier quote') save(draft, 'Updated supplier quote')
    close()
    if (initial.ok) notify('Case updated')
  }
  const entry = typeof modal === 'number' ? modal : -1
  const warnings = review(c)
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => go(0)}>
            <img src="/mark.svg" alt="" />
            MotorTrace
          </button>
          <nav>
            {pages.map((name, i) => (
              <button
                key={name}
                aria-current={page === i ? 'page' : undefined}
                onClick={() => go(i)}
              >
                {name}
              </button>
            ))}
          </nav>
          <button className="device" onClick={() => launch('Device storage')}>
            <MonitorCheck />
            {ok ? 'Local storage' : 'Session only'}
          </button>
          <button
            className="avatar"
            aria-label="Case activity"
            title="Case activity"
            onClick={() => launch('Case activity')}
          >
            TM
          </button>
        </div>
      </header>
      <main className="wrap">
        {!ok && (
          <p role="alert" className="callout">
            Browser storage unavailable. Download your report before leaving.
            Changes are temporary.
          </p>
        )}
        {page === 0 && (
          <section className="vehicle">
            <img
              className="car"
              src="/sport.webp"
              alt="Illustration of a black Range Rover Sport L320"
            />
            <div className="vehicle-text">
              <div className="kicker">
                <CarFront />
                My vehicle
              </div>
              <h1>Range Rover Sport</h1>
              <div className="specs">
                <span>L320</span>
                <span>3.6 TDV8</span>
                <span>Diesel</span>
                {c.year && <span>{c.year}</span>}
              </div>
              <button
                className="btn light"
                onClick={() => launch('Vehicle details')}
              >
                <Pencil />
                Edit vehicle
              </button>
            </div>
          </section>
        )}
        <section className="heading">
          <div>
            <div className="kicker case">
              <i />
              Case 001
            </div>
            <div className="case-title">
              <h1>{page === 0 ? 'Fuel pump investigation' : pages[page]}</h1>
              <span className="pill">
                <Clock3 />
                {msg}
              </span>
            </div>
          </div>
          <div className="actions">
            {page !== 3 ? (
              <>
                <button className="btn" onClick={() => launch('Case notes')}>
                  <NotebookPen />
                  Case notes
                </button>
                <button className="btn dark" onClick={() => go(3)}>
                  <FileText />
                  View report
                </button>
              </>
            ) : (
              <>
                <button className="btn" onClick={() => copy(handoff)}>
                  <Copy />
                  Copy
                </button>
                <button className="btn dark" onClick={download}>
                  <Download />
                  Download
                </button>
              </>
            )}
          </div>
        </section>
        {page === 0 && (
          <div className="grid">
            <section className="card wizard">
              <div className="row">
                <h2>
                  <Activity className="red" />
                  Symptom check
                </h2>
                <span className="muted">
                  {q ? 'Step ' + (c.step + 1) + ' of 3' : 'Review'}
                </span>
              </div>
              {q ? (
                <>
                  <div className="steps">
                    {questions.map((_, i) => (
                      <i key={i} className={i <= c.step ? 'active' : ''} />
                    ))}
                  </div>
                  <fieldset>
                    <legend>{q.title}</legend>
                    {q.options.map((label, i) => (
                      <label key={label} className="choice">
                        <input
                          type="radio"
                          name="symptom"
                          checked={c.answers[c.step] === i}
                          onChange={() => {
                            const answers = [...c.answers]
                            answers[c.step] = i
                            save({ answers })
                          }}
                        />
                        {label}
                      </label>
                    ))}
                  </fieldset>
                  <div className="bottom">
                    {c.step > 0 ? (
                      <button
                        className="plain"
                        onClick={() => save({ step: c.step - 1 })}
                      >
                        Back
                      </button>
                    ) : (
                      <button
                        className="plain"
                        onClick={() => launch('Starting guide')}
                      >
                        <CircleHelp />
                        What does cranking mean?
                      </button>
                    )}
                    <button
                      disabled={c.answers[c.step] < 0}
                      className="btn primary"
                      onClick={() =>
                        save(
                          { step: c.step + 1 },
                          'Recorded symptom check ' + (c.step + 1),
                        )
                      }
                    >
                      {c.step === 2 ? 'Review' : 'Continue'}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3>What to ask next</h3>
                  <p>{nextCheck(c)}</p>
                  {questions.map((item, i) => (
                    <button
                      className="item"
                      key={i}
                      onClick={() => save({ step: i })}
                    >
                      <span>
                        <small>{item.title}</small>
                        {item.options[c.answers[i]]}
                      </span>
                      <Pencil />
                    </button>
                  ))}
                  <div className="bottom">
                    <button className="plain" onClick={() => save({ step: 0 })}>
                      Edit answers
                    </button>
                    <button
                      className="btn primary"
                      onClick={() => copy(message)}
                    >
                      <Copy />
                      Copy request
                    </button>
                  </div>
                </>
              )}
            </section>
            {list()}
          </div>
        )}
        {page === 1 && (
          <div className="grid">
            {list(true)}
            <section className="card side">
              <h2>
                <MessageSquareText />
                Workshop request
              </h2>
              <p>{message}</p>
              <button className="btn dark" onClick={() => copy(message)}>
                <Copy />
                Copy message
              </button>
              <p className="callout">
                Only a qualified technician should test high-pressure diesel
                components. Never loosen a fuel line to check for flow.
              </p>
              <a href={chart} target="_blank" rel="noreferrer">
                <BookOpen />
                TDV8 diagnostic chart (PDF)
              </a>
            </section>
          </div>
        )}
        {page === 2 && (
          <div className="grid">
            <section className="card side">
              <h2>
                <PackageCheck />
                Pump quote
              </h2>
              {c.part ? (
                <>
                  <h3>{c.part}</h3>
                  <span>Pump type · {c.pumpType}</span>
                  <p>
                    {c.supplier || 'Supplier unknown'} ·{' '}
                    {c.newRef || 'Reference pending'}
                  </p>
                  <p>Existing reference · {c.oldRef || 'Unknown'}</p>
                  <p>Written fitment evidence · {c.fitment || 'None'}</p>
                  <p>
                    Item and delivery ·{' '}
                    {c.price && c.delivery
                      ? c.currency + ' ' + (+c.price + +c.delivery).toFixed(2)
                      : 'Awaiting prices'}
                  </p>
                  <small>Excludes labour and import charges.</small>
                </>
              ) : (
                <p>
                  Record one supplier quote for this case. Ask the supplier to
                  confirm the VIN privately and document the exact pump
                  reference.
                </p>
              )}
              <button
                className="btn dark"
                onClick={() => launch('Supplier quote')}
              >
                <FilePenLine />
                {c.part ? 'Edit quote' : 'Add quote'}
              </button>
            </section>
            <section className="card side">
              <h2>
                <ShieldCheck />
                Before you buy
              </h2>
              {warnings.map((w) => (
                <p className="warn" key={w}>
                  <TriangleAlert />
                  {w}
                </p>
              ))}
              {!warnings.length && (
                <p>
                  Checklist complete. Have the workshop verify the fit and
                  diagnosis before ordering.
                </p>
              )}
              <small>
                Manual review only. No live catalogue or VIN verification.
              </small>
            </section>
          </div>
        )}
        {page === 3 && (
          <section className="card side">
            <div className="row">
              <h2>
                <ClipboardList />
                Workshop handoff
              </h2>
              <button className="btn" onClick={() => window.print()}>
                <Printer />
                Print / PDF
              </button>
            </div>
            <div className="report">{handoff}</div>
          </section>
        )}
        <footer>
          <span>MotorTrace · L320 Workshop</span>
          <button className="plain" onClick={() => launch('Case activity')}>
            <History />
            Case activity
          </button>
        </footer>
      </main>
      {modal !== '' && (
        <Modal
          title={entry >= 0 ? evidence[entry][0] : String(modal)}
          close={close}
        >
          {modal === 'Device storage' ? (
            <>
              <p>
                Case 001 is saved only in this browser on this device. Clearing
                site data removes the record. Keep sensitive IDs and full VINs
                out of notes.
              </p>
              <button className="btn dark" onClick={download}>
                <Download />
                Download report
              </button>
            </>
          ) : modal === 'Case activity' ? (
            <>
              {c.timeline.length === 0 && <p>No updates recorded yet.</p>}
              {c.timeline.map((t, i) => (
                <p key={i}>
                  {t.label}
                  <small>{new Date(t.date).toLocaleString()}</small>
                </p>
              ))}
            </>
          ) : modal === 'Starting guide' ? (
            <>
              <p>
                Cranking is the repeated turning sound the starter makes before
                the engine runs on its own. A single click or silence is
                different.
              </p>
              <p>
                Answer from what you already observed. If unsure, choose “Other
                or unsure”.
              </p>
            </>
          ) : String(modal).startsWith('Copy') ? (
            <textarea
              readOnly
              onFocus={(e) => e.target.select()}
              value={modal === 'Copy report' ? handoff : message}
            />
          ) : (
            <form onSubmit={submit}>
              {entry >= 0 ? (
                <>
                  <p>{evidence[entry][1]}</p>
                  <label className="field">
                    Test result or observation
                    <textarea
                      maxLength={4000}
                      value={draft.entries[entry]}
                      onChange={(e) => {
                        const entries = [...draft.entries]
                        entries[entry] = e.target.value
                        edit({ ...draft, entries })
                      }}
                      placeholder="Date, source, readings and units…"
                    />
                  </label>
                  {entry === 4 && (
                    <label className="field">
                      Technician’s conclusion
                      <select
                        value={draft.outcome}
                        onChange={(e) =>
                          edit({ ...draft, outcome: e.target.value })
                        }
                      >
                        {[
                          'Unconfirmed',
                          'Pump fault reported',
                          'Other cause reported',
                          'Inconclusive',
                        ].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <small>
                    Empty notes clear this entry. Recording evidence does not
                    verify a diagnosis.
                  </small>
                </>
              ) : modal === 'Vehicle details' ? (
                <>
                  <p>Range Rover Sport L320 · 3.6 TDV8 diesel</p>
                  {field('year', 'Model year', 'Unknown', 'number')}
                  {field('mileage', 'Odometer (km)', 'Unknown', 'number')}
                  {field('market', 'Original market', 'Unknown')}
                  <small>
                    Leave unknown details blank. The image is an illustration.
                  </small>
                </>
              ) : modal === 'Case notes' ? (
                <label className="field">
                  Owner observations
                  <textarea
                    maxLength={5000}
                    value={draft.notes}
                    onChange={(e) => edit({ ...draft, notes: e.target.value })}
                    placeholder="Last known drive, symptoms, previous repairs…"
                  />
                </label>
              ) : (
                <>
                  {field(
                    'part',
                    'Part description',
                    'Which pump?',
                    'text',
                    true,
                  )}
                  <label className="field">
                    Quoted pump type
                    <select
                      value={draft.pumpType}
                      onChange={(e) =>
                        edit({ ...draft, pumpType: e.target.value })
                      }
                    >
                      <option>Unknown</option>
                      <option>In-tank lift pump</option>
                      <option>High-pressure pump</option>
                    </select>
                  </label>
                  {field('supplier', 'Supplier')}
                  <div className="fields">
                    {field('oldRef', 'Existing reference')}
                    {field('newRef', 'Quoted reference')}
                  </div>
                  <div className="fields">
                    {field('price', 'Item price', '', 'number')}
                    {field('delivery', 'Delivery', '', 'number')}
                    <label className="field">
                      Currency
                      <select
                        value={draft.currency}
                        onChange={(e) =>
                          edit({ ...draft, currency: e.target.value })
                        }
                      >
                        <option>USD</option>
                        <option>ZAR</option>
                        <option>GBP</option>
                        <option>ZWG</option>
                      </select>
                    </label>
                  </div>
                  {field(
                    'fitment',
                    'Fitment evidence',
                    'Quote ID or supplier confirmation, omit VIN',
                  )}
                  <label>
                    <input
                      type="checkbox"
                      checked={draft.agreed}
                      onChange={(e) =>
                        edit({ ...draft, agreed: e.target.checked })
                      }
                    />{' '}
                    Written VIN match received
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={draft.warranty}
                      onChange={(e) =>
                        edit({ ...draft, warranty: e.target.checked })
                      }
                    />{' '}
                    Warranty and returns checked
                  </label>
                </>
              )}
              <div className="bottom">
                <button className="btn" type="button" onClick={close}>
                  Cancel
                </button>
                <button className="btn dark">Save changes</button>
              </div>
            </form>
          )}
        </Modal>
      )}
      {note && (
        <div role="status" className="toast">
          {note}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
