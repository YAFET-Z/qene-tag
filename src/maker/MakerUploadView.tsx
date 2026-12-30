import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import ThemeToggle, { useTheme } from '../theme'

const indexStyle = 'text-xs font-medium uppercase tracking-[.08em]'
const display = 'font-display font-normal leading-[.98] tracking-[-.02em]'
const fieldStyle = 'block min-h-11 w-full min-w-0 rounded-none border border-control bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted aria-invalid:border-clay'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-none border px-4 py-2 text-sm font-medium transition-colors duration-300 ease-[cubic-bezier(.22,1,.36,1)]'
const secondary = `${button} border-control text-ink hover:border-ink`
const textAction = 'inline-flex min-h-11 items-center gap-2 text-sm font-medium text-clay underline underline-offset-4 hover:text-ink'
const languages = [
  { id: 'am', label: 'አማርኛ' },
  { id: 'om', label: 'Afaan Oromoo' },
  { id: 'ti', label: 'ትግርኛ' },
  { id: 'en', label: 'English' },
] as const
type StoryLanguage = typeof languages[number]['id']
type MakerDraft = { maker: string; craft: string; address: string; days: string; story: string; language: StoryLanguage; photo: File | null; portrait: File | null; video: File | null }
type RecordEntry = MakerDraft & { code: string }
type MediaKey = 'photo' | 'portrait' | 'video'
type Errors = Partial<Record<keyof MakerDraft, string>>
const empty: MakerDraft = { maker: '', craft: '', address: '', days: '', story: '', language: 'am', photo: null, portrait: null, video: null }
const codeFor = (count: number) => `QT-${String(29 + count).padStart(3, '0')}`
const validDays = (days: string) => /^[0-9]+$/.test(days) && Number.isSafeInteger(Number(days)) && Number(days) >= 1

function useFileUrl(file: File | null) {
  const [resource, setResource] = useState<{ file: File; url: string } | null>(null)
  useEffect(() => {
    if (!file) { setResource(null); return }
    const url = URL.createObjectURL(file)
    setResource({ file, url })
    return () => URL.revokeObjectURL(url)
  }, [file])
  return resource?.file === file ? resource?.url : undefined
}

function MediaImage({
  file,
  alt,
  className,
  width,
  height,
}: {
  file: File
  alt: string
  className: string
  width: number
  height: number
}) {
  const src = useFileUrl(file)
  const [failed, setFailed] = useState<string>()
  return src && failed !== src
    ? <img key={src} src={src} width={width} height={height} decoding="async" alt={alt} className={className} onError={() => setFailed(src)} />
    : <span className="grid size-full place-items-center text-center text-sm text-muted" aria-label={src ? 'Photo preview unavailable' : 'Preparing photo preview'}>{src ? '—' : '…'}</span>
}

function VideoPlayer({ file }: { file: File }) {
  const src = useFileUrl(file)
  const [failed, setFailed] = useState<string>()
  if (failed && failed === src) return <p role="status" className="border border-line p-3 text-sm text-muted">This browser cannot play this file. The attachment is still included in this preview.</p>
  return <video key={src} src={src} width={1280} height={720} controls playsInline preload="metadata" aria-label={`Preview of ${file.name}`} className="block aspect-video w-full rounded-none border border-line bg-black object-contain" onError={() => setFailed(src)} />
}

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  return bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`
}

function Arrow({ back = false }: { back?: boolean }) {
  return <span aria-hidden="true" className="shrink-0">{back ? '←' : '→'}</span>
}

function Section({ number, label, children }: { number: string; label: string; children: ReactNode }) {
  return <section aria-labelledby={`maker-section-${number}`} className="grid gap-4 border-t border-line py-6 sm:grid-cols-[44px_minmax(0,1fr)] sm:gap-4 sm:py-7">
    <span aria-hidden="true" className={`${display} text-3xl text-clay`}>{number}</span>
    <div className="min-w-0">
      <h2 id={`maker-section-${number}`} className={`${indexStyle} mb-4`}>{label}</h2>
      {children}
    </div>
  </section>
}

function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: ReactNode }) {
  return <div className="min-w-0">
    <label className="mb-1.5 block text-sm font-medium" htmlFor={`maker-${name}`}>{label}</label>
    {children}
    {error && <p id={`maker-error-${name}`} className="mt-1.5 text-sm text-clay">{error}</p>}
  </div>
}

function DropField({ kind, file, error, onFile }: { kind: 'photo' | 'video'; file: File | null; error?: string; onFile: (file: File | null) => void }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const dragCount = useRef(0)
  const [dragging, setDragging] = useState(false)
  const photo = kind === 'photo'
  const label = photo ? 'Choose Craft Photograph' : 'Upload Short Video (Optional · MP4 / MOV)'
  return <div aria-describedby={error ? `maker-error-${kind}` : undefined}>
    <div onDragEnter={event => { event.preventDefault(); dragCount.current++; setDragging(true) }}
      onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy' }}
      onDragLeave={event => { event.preventDefault(); if (--dragCount.current <= 0) { dragCount.current = 0; setDragging(false) } }}
      onDrop={event => { event.preventDefault(); dragCount.current = 0; setDragging(false); if (event.dataTransfer.files[0]) onFile(event.dataTransfer.files[0]) }}
      className={`relative border border-dashed ${error || dragging ? 'border-clay' : 'border-control'} ${dragging ? 'bg-recess' : ''} ${photo ? 'min-h-[180px]' : ''}`}>
      {!file || !photo ? <button id={`maker-${kind}`} type="button" aria-describedby={`${id}-hint${error ? ` maker-error-${kind}` : ''}`} onClick={() => input.current?.click()} className={`flex w-full flex-col items-center justify-center gap-2 px-3 py-4 text-center hover:bg-recess ${photo ? 'min-h-[178px]' : 'min-h-[96px]'}`}>
        <svg aria-hidden="true" width="24" height="22" viewBox="0 0 24 22" fill="none" className="text-clay"><path d="M2 15v5.5h20V15M12 15V2m-5 5 5-5 5 5" stroke="currentColor" /></svg>
        <span className="text-sm font-medium">{file ? 'Replace Video' : label}</span>
        <span id={`${id}-hint`} className="text-sm text-muted">{photo ? 'Browse or drop an image here' : 'Optional — skip if no video is available'}</span>
      </button> : <div className="h-48 sm:h-55"><MediaImage file={file} width={800} height={600} alt="Selected craft photograph" className="block size-full object-cover" /></div>}
      <input ref={input} id={id} type="file" hidden accept={photo ? 'image/*' : 'video/*'} onChange={event => { const next = event.target.files?.[0]; if (next) onFile(next); event.target.value = '' }} />
    </div>
    {file && <div className="mt-2">
      <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-line">
        <p className="min-w-0 break-all py-2 text-sm text-muted">{file.name} <span className="whitespace-nowrap">· {fileSize(file.size)}</span></p>
        <div className="flex flex-wrap gap-3">
          {photo && <button type="button" id="maker-photo" onClick={() => input.current?.click()} className={textAction}>Replace Photo</button>}
          <button type="button" onClick={() => { onFile(null); requestAnimationFrame(() => document.getElementById(`maker-${kind}`)?.focus()) }} className={textAction}>{photo ? 'Remove' : 'Remove Video'}</button>
        </div>
      </div>
      {!photo && <div className="mt-3"><VideoPlayer file={file} /></div>}
    </div>}
    {error && <p id={`maker-error-${kind}`} role="status" className="mt-2 text-sm text-clay">{error}</p>}
  </div>
}

function MakerPortrait({ file, name }: { file: File | null; name: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase()
  return <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-control bg-recess text-xs font-medium" aria-hidden="true">
    {file ? <MediaImage file={file} width={40} height={40} alt="" className="block size-full object-cover" />
      : initials || <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="m11 3 8 8-8 8-8-8 8-8Zm0 4 4 4-4 4-4-4 4-4Z" stroke="currentColor" /></svg>}
  </span>
}

function PhotoPlaceholder() {
  return <div className="flex size-full flex-col items-center justify-center gap-4 bg-recess px-4 text-center text-muted">
    <svg aria-hidden="true" width="125" height="92" viewBox="0 0 125 92" fill="none">
      <path d="M10 21V10h11m83 0h11v11m0 50v11h-11m-83 0H10V71M62.5 4v84M4 46h117" stroke="var(--color-line)" strokeDasharray="3 4" />
      <path d="M22 23h81v46H22zM22 23l81 46m0-46L22 69" stroke="var(--color-control)" />
      <path d="M58 46h9m-4.5-4.5v9" stroke="var(--color-clay)" />
    </svg>
    <span className="text-sm">Awaiting craft photograph</span>
  </div>
}

function TagSheet({ work, code }: { work: MakerDraft; code: string }) {
  const language = languages.find(entry => entry.id === work.language)!
  return <article aria-label={`Qine Tag preview for ${code}`} className="min-w-0 border border-line bg-paper">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
      <span className={`${indexStyle} text-clay`}>ETTE × ቅኔ TAG</span>
      <span className={`${indexStyle} text-muted`}>Artifact record</span>
    </div>
    <div className="flex items-center gap-3 px-4 py-3">
      <MakerPortrait file={work.portrait} name={work.maker} />
      <div className="min-w-0 break-words">
        <p className="text-sm font-semibold" dir="auto">{work.maker.trim() || 'Maker name'}</p>
        <p className="text-sm text-muted" dir="auto">{work.address.trim() || 'Workshop location'}</p>
      </div>
    </div>
    <figure>
      <div className="aspect-[4/3] overflow-hidden border-y border-line">
        {work.photo ? <MediaImage file={work.photo} width={800} height={600} alt={work.craft.trim() || 'Craft photograph'} className="block size-full object-cover" /> : <PhotoPlaceholder />}
      </div>
      <figcaption className={`${display} border-b border-line px-4 py-3 text-3xl break-words`} dir="auto">{work.craft.trim() || 'Untitled handmade piece'}</figcaption>
    </figure>
    <dl className="grid grid-cols-2 border-b border-line">
      <div className="min-w-0 border-r border-line p-4"><dt className={indexStyle}>Crafting time</dt><dd className={`${display} mt-2 text-3xl break-words tabular-nums`}>{validDays(work.days) ? `${Number(work.days)} ${Number(work.days) === 1 ? 'Day' : 'Days'}` : '— Days'}</dd><dd className="mt-2 text-sm leading-snug text-muted">Handcrafted studio duration</dd></div>
      <div className="min-w-0 p-4"><dt className={indexStyle}>Origin</dt><dd className="mt-2 text-sm break-words text-muted" dir="auto">{work.address.trim() || 'Awaiting workshop location'}</dd></div>
    </dl>
    <section className="border-b border-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className={indexStyle}>Story &amp; myth</h3><span className="border border-line px-2 py-1 text-xs font-medium text-muted" lang={language.id}>{language.label}</span></div>
      <p className="mt-3 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-muted" dir="auto" lang={work.story.trim() ? language.id : 'en'}>{work.story.trim() || 'The piece’s story will appear here as you write.'}</p>
    </section>
    <section className="p-4">
      <h3 className={indexStyle}>Video attachment</h3>
      {work.video ? <details className="mt-1"><summary className="min-h-11 cursor-pointer py-3 text-sm break-all text-clay">Video ready · {work.video.name}</summary><VideoPlayer file={work.video} /></details> : <p className="mt-2 text-sm text-muted">No video attached (optional)</p>}
    </section>
  </article>
}

export default function MakerUploadView({ active, onBack }: { active: boolean; onBack: () => void }) {
  const { isDark, toggle } = useTheme()
  const [draft, setDraft] = useState<MakerDraft>(empty)
  const [records, setRecords] = useState<RecordEntry[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [confirmation, setConfirmation] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const heading = useRef<HTMLHeadingElement>(null)
  const previewHeading = useRef<HTMLHeadingElement>(null)
  const scrollPanel = useRef<HTMLDivElement>(null)
  const portrait = useRef<HTMLInputElement>(null)
  const nextCode = codeFor(records.length)
  const saved = records.find(row => row.code === selected)
  const preview = saved || draft
  const previewCode = saved?.code || nextCode

  useEffect(() => {
    if (!active) return
    const previous = document.title
    document.title = 'Maker Studio — Submit a Craft | ቅኔ Tag'
    heading.current?.focus({ preventScroll: true })
    return () => { document.title = previous }
  }, [active])

  function update<K extends keyof MakerDraft>(key: K, value: MakerDraft[K]) {
    setDraft(previous => ({ ...previous, [key]: value }))
    setErrors(previous => ({ ...previous, [key]: undefined }))
    setSelected(null)
    setConfirmation('')
  }

  function pick(kind: MediaKey, file: File | null) {
    if (file) {
      const video = kind === 'video'
      const declared = file.type.startsWith(video ? 'video/' : 'image/')
      const ext = video ? /\.(mp4|mov|webm|m4v|ogv|avi|mkv)$/i : /\.(png|jpe?g|webp|gif|avif|bmp|tiff?|heic|heif|svg)$/i
      const ambiguousType = !file.type || file.type === 'application/octet-stream'
      if (!file.size || !(declared || (ambiguousType && ext.test(file.name)))) {
        setErrors(previous => ({ ...previous, [kind]: video ? 'Choose a video file, such as MP4 or MOV.' : 'Choose a non-empty image file.' }))
        return
      }
    }
    update(kind, file)
  }

  function inputProps(key: 'maker' | 'craft' | 'address' | 'days' | 'story') {
    return { id: `maker-${key}`, name: key, required: true, value: draft[key], 'aria-invalid': !!errors[key], 'aria-describedby': errors[key] ? `maker-error-${key}` : undefined, onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(key, event.target.value) }
  }

  function review(code: string | null) {
    setSelected(code)
    requestAnimationFrame(() => {
      previewHeading.current?.focus({ preventScroll: true })
      previewHeading.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const missing: Errors = {}
    if (!draft.photo) missing.photo = 'Add a craft photograph.'
    if (!draft.maker.trim()) missing.maker = 'Enter the maker’s full name.'
    if (!draft.craft.trim()) missing.craft = 'Enter the name of the craft or product.'
    if (!draft.address.trim()) missing.address = 'Enter the workshop location.'
    if (!validDays(draft.days)) missing.days = 'Enter a whole number of days, at least 1.'
    if (!draft.story.trim()) missing.story = 'Add the story or cultural meaning of this piece.'
    setErrors(missing)
    const first = Object.keys(missing)[0]
    if (first) {
      setConfirmation('')
      requestAnimationFrame(() => document.getElementById(`maker-${first}`)?.focus())
      return
    }
    const record = { ...draft, maker: draft.maker.trim(), craft: draft.craft.trim(), address: draft.address.trim(), days: String(Number(draft.days)), story: draft.story.trim(), code: nextCode }
    setRecords(previous => [...previous, record])
    setSelected(record.code)
    setConfirmation(`Craft registered as ${record.code} in this browser session preview. No files were uploaded to an external server.`)
    scrollPanel.current?.scrollTo({ top: 0, behavior: 'instant' })
  }

  function reset() {
    setDraft(empty)
    setErrors({})
    setSelected(null)
    setConfirmation('')
    requestAnimationFrame(() => document.getElementById('maker-photo')?.focus())
  }

  return <div lang="en" className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-paper text-ink leading-normal">
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-line bg-paper px-4 sm:px-8 lg:px-12">
      <span className={`${indexStyle} min-w-0`}><span className="text-clay">ቅኔ TAG</span> — MAKER STUDIO</span>
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle isDark={isDark} onToggle={toggle} className="border-x border-line xl:px-3" />
        <button type="button" onClick={onBack} className={`${secondary} shrink-0 px-2 sm:px-4`}><Arrow back /> Back to Live Artifact</button>
      </div>
    </header>
    <main className="grid min-h-[calc(100dvh-3.5rem)] lg:grid-cols-[1.15fr_0.85fr]">
      <div className="min-w-0 px-5 pt-9 pb-10 sm:px-9 sm:pt-12 lg:px-12 xl:px-16">
        <p className={`${indexStyle} text-clay`}>Onboarding / New Artifact Record</p>
        <h1 ref={heading} tabIndex={-1} className={`${display} mt-4 max-w-[14ch] text-[clamp(3.05rem,6.1vw,5.3rem)]`}>Register a handmade piece.</h1>
        <p className="mt-4 mb-8 max-w-[54ch] text-base text-muted">Enter the maker’s details, craft days, and story to generate a Qine Tag preview.</p>
        <form noValidate onSubmit={submit}>
          <Section number="01" label="Craft Photograph (Required)">
            <DropField kind="photo" file={draft.photo} error={errors.photo} onFile={file => pick('photo', file)} />
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-2">
              {draft.portrait && <MakerPortrait file={draft.portrait} name={draft.maker} />}
              <span className="min-w-0 flex-1 text-sm font-medium">Maker Portrait (Optional)</span>
              <input ref={portrait} type="file" accept="image/*" hidden onChange={event => { const file = event.target.files?.[0]; if (file) pick('portrait', file); event.target.value = '' }} />
              <button type="button" onClick={() => portrait.current?.click()} className={textAction}>{draft.portrait ? 'Replace portrait' : 'Choose portrait'}</button>
              {draft.portrait && <button type="button" onClick={() => pick('portrait', null)} className={textAction}>Remove portrait</button>}
            </div>
            {errors.portrait && <p role="status" className="mt-2 text-sm text-clay">{errors.portrait}</p>}
          </Section>
          <Section number="02" label="Maker & Location Details (Required)">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="maker" label="Maker Full Name" error={errors.maker}><input {...inputProps('maker')} className={fieldStyle} placeholder="Abebe Tadesse" autoComplete="name" /></Field>
              <Field name="craft" label="Craft / Product Name" error={errors.craft}><input {...inputProps('craft')} className={fieldStyle} placeholder="Dorze Handwoven Cotton Wrap" /></Field>
              <div className="sm:col-span-2"><Field name="address" label="Address / Workshop Location" error={errors.address}><input {...inputProps('address')} className={fieldStyle} placeholder="Dorze Village, Gamo Zone / Shiro Meda, Addis Ababa" /></Field></div>
              <Field name="days" label="Number of Days to Make" error={errors.days}>
                <div className="relative"><input {...inputProps('days')} type="number" min="1" step="1" inputMode="numeric" className={`${fieldStyle} pr-16 tabular-nums`} /><span aria-hidden="true" className={`${indexStyle} pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted`}>Days</span></div>
              </Field>
            </div>
          </Section>
          <Section number="03" label="Story, Myth & Cultural Meaning (Required)">
            <fieldset className="mb-4"><legend className="mb-2 text-sm font-medium">Story Language</legend>
              <div className="grid grid-cols-2 gap-px border border-control bg-control sm:grid-cols-4">
                {languages.map(({ id, label }) => <label key={id} className={`relative flex min-h-11 cursor-pointer items-center justify-center px-2 py-1.5 text-center text-sm font-medium focus-within:z-10 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-clay ${draft.language === id ? 'bg-ink text-paper' : 'bg-paper hover:bg-recess'}`}>
                  <input type="radio" name="story-language" value={id} checked={draft.language === id} onChange={() => update('language', id)} className="sr-only" /><span lang={id}>{label}</span>
                </label>)}
              </div>
            </fieldset>
            <Field name="story" label="Product Story, Myth & Heritage" error={errors.story}>
              <textarea {...inputProps('story')} rows={5} maxLength={800} dir="auto" className={`${fieldStyle} resize-y`} placeholder="Share the myth, traditional pattern meaning, family lineage, or inspiration behind this piece..." />
            </Field>
            <p aria-label={`${draft.story.length} of 800 characters`} className="mt-1.5 text-right text-sm tabular-nums text-muted">{draft.story.length} / 800</p>
          </Section>
          <Section number="04" label="Artisan Video (Optional)"><DropField kind="video" file={draft.video} error={errors.video} onFile={file => pick('video', file)} /></Section>
          <div className="border-t border-line pt-5">
            <div className="flex flex-wrap gap-2.5">
              <button type="submit" className={`${button} border-ink bg-ink text-paper hover:border-clay hover:bg-clay`}>Generate Qine Tag Record <Arrow /></button>
              <button type="button" onClick={reset} className={secondary}>Reset Form</button>
            </div>
            <div role="status">{confirmation && <p className="mt-4 border-s border-clay bg-recess px-3 py-3 text-sm">{confirmation}</p>}</div>
          </div>
        </form>
      </div>

      <aside aria-label="Live tag preview and submitted works" className="min-w-0 border-t border-line bg-recess lg:border-t-0 lg:border-l">
        <div ref={scrollPanel} className="px-5 py-7 sm:px-9 lg:sticky lg:top-14 lg:max-h-[calc(100dvh-3.5rem)] lg:overflow-y-auto lg:px-10 lg:py-10 xl:px-14">
          <div className="mx-auto max-w-[34rem]">
            <header className={`${indexStyle} mb-3 flex items-center justify-between gap-3`}><h2 ref={previewHeading} tabIndex={-1} className="scroll-mt-16 lg:scroll-mt-0">Live Qine Tag Preview</h2><span className="text-clay tabular-nums">{previewCode}</span></header>
            <TagSheet key={previewCode} work={preview} code={previewCode} />
            <section className="mt-6 border-t border-line pt-4" aria-labelledby="maker-submitted">
              <div className="flex items-baseline justify-between gap-2"><h2 id="maker-submitted" className={`${display} text-3xl`}>Submitted Works <span className="whitespace-nowrap">(This Session)</span></h2><span className={`${indexStyle} text-clay tabular-nums`}>{String(records.length).padStart(2, '0')}</span></div>
              {records.length ? <ul className="mt-3 border-y border-line">{records.map(record => <li key={record.code} className="border-b border-line last:border-b-0">
                <button type="button" aria-pressed={selected === record.code} onClick={() => review(record.code)} className={`flex min-h-12 w-full items-center gap-3 px-2 py-2 text-left text-sm hover:bg-paper ${selected === record.code ? 'bg-paper' : ''}`}>
                  <span className={`${indexStyle} shrink-0 text-clay tabular-nums`}>{record.code}</span><span className="min-w-0 flex-1 break-words" dir="auto">{record.craft}</span><Arrow />
                </button>
              </li>)}</ul> : <p className="mt-2 text-sm text-muted">No works submitted in this preview yet.</p>}
              {saved && <button type="button" onClick={() => review(null)} className={textAction}>Return to live draft <Arrow /></button>}
              <p className="mt-2 text-sm leading-relaxed text-muted">Records and files stay in this preview and clear when the page is refreshed.</p>
            </section>
          </div>
        </div>
      </aside>
    </main>
  </div>
}
