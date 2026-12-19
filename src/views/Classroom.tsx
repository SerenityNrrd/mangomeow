import { useCopy } from '../Language'
import { useEffect, useRef, useState } from 'preact/hooks'
import { Link } from '../app'
import { Drawing } from '../Art'
import { QR } from '../QR'
import { android, catalogError, classroom, installed, loadLessons, transfer, type Result } from '../lib/classroom'
import { STAGES, type Stage } from '../lib/skills'
import { getLearner, learnerStage } from '../lib/store'
import './classroom.css'

interface Scope {
  grade: string; quarter: number; weeks: number[]; bytes: number; voices: number; reused: number; count: number
}
declare const __CLASSROOM_SIZES__: Scope[]
const rows = __CLASSROOM_SIZES__
const id = (r: Scope) => r.grade + '.' + r.quarter
const grade = (stage: Stage) => stage.replace(/^g/, '')
const mb = (n: number) => n < 1e6 ? Math.ceil(n / 1000) + ' KB' : (n / 1e6).toFixed(2) + ' MB'
const invitation = (code: string) => /^MM1\|[a-z0-9]+\.[0-4]\|(?:[0-9.]+:\d{4,5}|ble:(?:12[89]|1[3-9]\d|2[0-4]\d|25[0-5]))(\|[0-9a-f]{64}){3}$/.test(code)
  ? rows.find(r => id(r) === code.split('|')[1]) : undefined

type Space = { free: number; required: number; buffer: number; missing: number; reused: number; enough: boolean }
const spaceLabel = (n: number) => n >= 1e9 ? (n / 1e9).toFixed(2) + ' GB' : mb(n)

// The native bridge checks the signed selection and local files, even when
// offline. Do not request Bluetooth, open a connection or contact the teacher
// until the learner confirms the size and chooses to save.
function StorageButton({ selection, label, start }: { selection: string; label: string; start: () => void }) {
  const { tr, message } = useCopy()
  const [space, setSpace] = useState<Space>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    const timer = setTimeout(async () => {
      try {
        const report = JSON.parse((await transfer('storage', selection)).value) as Space
        if (active) setSpace(report)
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Could not check storage on this phone. Try again before saving.')
      }
    }, 120)
    return () => { active = false; clearTimeout(timer) }
  }, [selection, attempt])
  return <>
    <div class="share-tip" role="status">
      {space ? <>
        <strong>{space.enough ? tr('Enough space on this phone', 'Sapat ang espasyo sa teleponong ito') : tr('More space needed', 'Kailangan ng dagdag na espasyo')}</strong>
        <p>{tr('To transfer', 'Ililipat')} · {spaceLabel(space.missing)}
          {space.reused > 0 && <> · {spaceLabel(space.reused)} {tr('already here', 'narito na')}</>}</p>
        <p>{spaceLabel(space.free)} {tr('free', 'bakante')} · {spaceLabel(space.required)} {tr('needed', 'kailangan')}</p>
        <p>{tr('Includes a safety margin of ', 'May nakalaang reserbang ')}{spaceLabel(space.buffer)}.</p>
        {!space.enough && <p>{tr('Free at least ', 'Magbakante ng hindi bababa sa ')}{spaceLabel(Math.max(1000, Math.ceil((space.required - space.free) / 1000) * 1000))}
          {tr(' and check again. Nothing is deleted automatically.', ' at suriin muli. Walang awtomatikong buburahin.')}</p>}
      </> : error ? message(error) : tr('Checking space on this phone…', 'Sinusuri ang espasyo sa teleponong ito…')}
    </div>
    {(error || (space && !space.enough)) && <button class="btn alt" onClick={() => {
      setError(''); setSpace(undefined); setAttempt(v => v + 1)
    }}>{tr('Check storage again', 'Suriin muli ang espasyo')}</button>}
    <button class="btn" disabled={!space?.enough} onClick={start}>{label}</button>
  </>
}

function Scanner({ onCode, cancel }: { onCode: (text: string) => void; cancel: () => void }) {
  const { tr, message } = useCopy()
  const video = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true, stream: MediaStream | undefined, timer = 0
    const close = () => { live = false; clearTimeout(timer); stream?.getTracks().forEach(t => t.stop()) }
    async function start() {
      const { default: decode } = await import('jsqr')
      if (!live) return
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      if (!live) return close()
      const v = video.current!
      v.srcObject = stream
      await v.play()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 640
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!
      function scan() {
        if (!live) return
        const n = Math.min(v.videoWidth, v.videoHeight)
        if (n && !v.paused) {
          ctx.drawImage(v, (v.videoWidth - n) / 2, (v.videoHeight - n) / 2, n, n, 0, 0, 640, 640)
          const qr = decode(ctx.getImageData(0, 0, 640, 640).data, 640, 640, { inversionAttempts: 'dontInvert' })
          if (qr) { close(); onCode(qr.data); return }
        }
        timer = window.setTimeout(scan, 240)
      }
      scan()
    }
    start().catch(() => { if (live) setError('Camera unavailable. Allow camera access or paste the sharing code.'); close() })
    return close
  }, [])
  return <>
    <p>{tr('Center the teacher’s QR code in the square. Camera images stay on this phone.', 'Itapat sa gitna ng parisukat ang QR code ng guro. Sa teleponong ito lang mananatili ang mga larawan.')}</p>
    {error ? <p role="alert">{message(error)}</p> : <video ref={video} muted playsInline aria-label={tr('Camera preview', 'Tanaw ng kamera')} />}
    <button class="btn alt" onClick={cancel}>{tr('Close scanner', 'Isara ang scanner')}</button>
  </>
}

export default function Classroom() {
  const { tr, message, gradeName } = useCopy()
  const name = (r: Scope) => gradeName(STAGES.find(s => grade(s.id) === r.grade)!.id)
  const period = (q: number) => q ? tr('Quarter ', 'Markahan ') + q : tr('Whole grade', 'Buong baitang')
  const [receive, setReceive] = useState(location.search.includes('receive') || (classroom && location.pathname === '/'))
  const [level, setLevel] = useState(grade(learnerStage(getLearner())))
  const [quarter, setQuarter] = useState(0)
  const [scan, setScan] = useState(false)
  const [code, setCode] = useState('')
  const [share, setShare] = useState<Result>()
  const [notice, setMessage] = useState('')
  const [error, setError] = useState(catalogError)
  const [working, setWorking] = useState('')
  const [progress, setProgress] = useState(0)
  const [repair, setRepair] = useState(false)
  const [saved, setSaved] = useState(Object.keys(installed).length)
  const turn = useRef(0)
  const year = rows.find(r => r.grade === level && !r.quarter)!
  const selected = rows.find(r => r.grade === level && r.quarter === quarter) ?? year
  const ready = !repair && Object.values(installed).filter(p =>
    String(p.grade) === level && (!quarter || (p.quarter ?? Math.ceil(p.week / 9)) === quarter)
  ).length === selected.count
  const incoming = invitation(code)
  const direct = (share?.value ?? code).includes('|ble:')
  const networkOnly = share?.value === 'network'
  const locked = !!(working || share || scan)
  function clear() { setMessage(''); setError(catalogError) }
  function stop() {
    turn.current++
    setShare(undefined); setScan(false); setWorking(''); setCode('')
    if (classroom) void transfer('stop').catch(() => setError('Close the app to stop sharing.'))
  }
  useEffect(() => {
    if (!classroom) return
    const hide = () => { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', hide)
    return () => { document.removeEventListener('visibilitychange', hide); stop() }
  }, [])
  useEffect(() => {
    if (!working && !share) return
    // Keep the teacher’s invitation visible during a long session when supported.
    let active = true, lock: WakeLockSentinel | undefined
    navigator.wakeLock?.request('screen').then(v => {
      if (active) lock = v
      else void v.release()
    }).catch(() => {})
    return () => { active = false; void lock?.release() }
  }, [share, working])
  useEffect(() => {
    if (!share && !working) return
    const current = turn.current
    const timer = setInterval(async () => {
      try {
        if (networkOnly) {
          const result = await transfer('networkStatus')
          if (turn.current === current && result.value !== 'on') { stop(); setMessage('Offline network stopped.') }
          return
        }
        const state = JSON.parse((await transfer('status')).value)
        if (turn.current !== current) return
        if (share && !state.sharing) { stop(); setMessage('Sharing ended. Start again for a new code.') }
        else if (state.total) setProgress(Math.floor(100 * state.done / state.total))
      } catch { if (turn.current === current) stop() }
    }, 750)
    return () => clearInterval(timer)
  }, [share, working])
  async function run(action: 'prepare' | 'receive' | 'share' | 'hotspot' | 'bluetooth' | 'network') {
    const current = ++turn.current
    clear(); setProgress(0); setWorking(action)
    try {
      const result = await transfer(action, action === 'receive' ? code : id(selected))
      if (current !== turn.current) return
      if (action !== 'prepare' && action !== 'receive') setShare(result)
      else {
        await loadLessons()
        const scope = rows.find(r => id(r) === result.value)!
        setRepair(false)
        setSaved(Object.keys(installed).length)
        setMessage(name(scope) + ' · ' + period(scope.quarter) + tr(' verified and saved. You can learn offline.', ' ay nasuri at naitabi na. Puwede ka nang mag-aral kahit walang internet.'))
        setCode('')
      }
    } catch (e) {
      if (current === turn.current) {
        const message = e instanceof Error ? e.message : 'Check your Wi-Fi and try again.'
        if (message.includes('Prepare these lessons')) setRepair(true)
        setError(message)
      }
    } finally { if (current === turn.current) setWorking('') }
  }
  function read(value: string) {
    setScan(false); clear()
    const text = value.trim()
    if (!invitation(text)) { setCode(''); setError('Use the temporary sharing code shown in your teacher’s app.'); return }
    setCode(text)
  }
  return <section class="band class-share"><div class="wrap">
    <div class="share-title"><div><p class="eyebrow">{tr('MangoMeow classroom', 'Silid-aralan ng MangoMeow')}</p>
      <h1>{tr('Offline lessons', 'Mga aralin kahit walang internet')}</h1>
      <p>{tr('One Wi-Fi download for the teacher. A copy for every learner.', 'Isang download sa Wi-Fi para sa guro. Isang kopya para sa bawat mag-aaral.')}</p>
    </div><Drawing name="tiny" /></div>
    <div class="share-roles" role="group" aria-label={tr('Choose what to do', 'Pumili ng gagawin')}>
      {[true, false].map(r => <button class="btn alt" aria-pressed={receive === r} disabled={locked}
        onClick={() => { setReceive(r); clear(); setCode('') }}>{r ? tr('Get lessons', 'Kumuha ng mga aralin') : tr('Share lessons', 'Magbahagi ng mga aralin')}</button>)}
    </div>
    <div class="card share-body">
      {networkOnly ? <>
        <h2>{tr('Offline Wi-Fi is ready', 'Handa na ang offline na Wi-Fi')}</h2>
        <p class="share-tip">Wi-Fi <b>{share.ssid}</b><br/>Password <b>{share.password}</b></p>
        <p>{tr('Keep this screen open. The teacher and learners join this network, even if it says “No internet.” The teacher then shares the lessons over classroom Wi-Fi.', 'Panatilihing bukas ito. Ikonekta ang guro at mga mag-aaral sa network kahit may nakasulat na “No internet.” Pagkatapos, ibabahagi ng guro ang mga aralin sa Wi-Fi ng klase.')}</p>
        <p>{tr('The network stops after 15 minutes. This phone can get lessons over Bluetooth after you stop the network.', 'Hihinto ang network pagkalipas ng 15 minuto. Pagkatapos nito, makakakuha ng aralin ang teleponong ito gamit ang Bluetooth.')}</p>
        <button class="btn" onClick={stop}>{tr('Stop offline network', 'Ihinto ang offline na network')}</button>
      </> : receive ? <>
        <h2>{tr('Get lessons from your teacher', 'Kumuha ng mga aralin mula sa guro')}</h2>
        <p>{tr('Scan the code your teacher shows you. For Bluetooth, stay nearby. For Wi-Fi, join the classroom network even if it says “No internet.”', 'I-scan ang code ng guro. Kung Bluetooth, manatiling malapit. Kung Wi-Fi, kumonekta sa network ng klase kahit may nakasulat na “No internet.”')}</p>
        {!classroom ? <p class="share-tip">{tr('Use the MangoMeow classroom app on Android or iPhone to scan the teacher’s code. The website can’t receive this transfer.', 'Gamitin ang app na MangoMeow Classroom sa Android o iPhone para i-scan ang code ng guro. Hindi makakatanggap ng ganitong paglilipat sa website.')}</p>
          : scan ? <Scanner onCode={read} cancel={() => setScan(false)} />
          : !working && <>
            <button class="btn" onClick={() => { clear(); setScan(true) }}>{tr('Scan teacher’s QR code', 'I-scan ang QR code ng guro')}</button>
            <details><summary>{tr('Use a sharing code instead', 'Gumamit ng code ng pagbabahagi')}</summary>
              <label for="mm-invite">{tr('Temporary sharing code', 'Pansamantalang code ng pagbabahagi')}</label>
              <input id="mm-invite" type="text" autoComplete="off" spellcheck={false} maxLength={280} value={code}
                onInput={e => { clear(); setCode(e.currentTarget.value.trim()) }} />
              {code && !incoming && <p class="err" role="alert">{tr('Check the complete sharing code.', 'Suriin ang buong code ng pagbabahagi.')}</p>}
            </details>
            {incoming && <p class="share-tip" role="status">{direct
              ? tr('Direct Bluetooth · Turn on Bluetooth and keep both phones close. No Wi-Fi or mobile data needed.', 'Direktang Bluetooth · I-on ang Bluetooth at paglapitin ang mga telepono. Hindi kailangan ng Wi-Fi o mobile data.')
              : tr('Classroom Wi-Fi · Join the teacher’s network first.', 'Wi-Fi ng klase · Kumonekta muna sa network ng guro.')}</p>}
            {incoming && <StorageButton key={code} selection={code} start={() => run('receive')}
              label={tr('Save ', 'Itabi ang ') + name(incoming) + ' · ' + period(incoming.quarter)} />}
            {android && !incoming && <details>
              <summary>{tr('Help an iPhone teacher set up Wi-Fi', 'Tulungan ang gurong may iPhone na maghanda ng Wi-Fi')}</summary>
              <p>{tr('With permission, lend this phone as an offline Wi-Fi hotspot. No mobile data or lessons are shared by this phone. It cannot receive while hosting.', 'Kung pinahihintulutan, gamitin itong offline na Wi-Fi hotspot. Walang mobile data o aralin na ibabahagi nito. Hindi ito makatatanggap habang ginagamit na hotspot.')}</p>
              <button class="btn alt" onClick={() => run('network')}>{tr('Start offline network · Android 13+', 'Simulan ang offline na network · Android 13+')}</button>
            </details>}
          </>}
      </> : <>
        <h2>{share ? tr('Sharing ', 'Ibinabahagi ang ') + name(selected) : tr('Choose lessons to share', 'Pumili ng mga araling ibabahagi')}</h2>
        {!share ? <>
          <div class="share-picks"><div>
            <label for="mm-grade">{tr('Grade', 'Baitang')}</label>
            <select id="mm-grade" value={level} disabled={locked} onChange={e => {
              setLevel(e.currentTarget.value); setQuarter(0); setRepair(false); clear()
            }}>{STAGES.map(s => <option value={grade(s.id)}>{gradeName(s.id)}</option>)}</select>
          </div><div>
            <label for="mm-quarter">{tr('How much to share', 'Dami ng ibabahagi')}</label>
            <select id="mm-quarter" value={quarter} disabled={locked} onChange={e => { setQuarter(+e.currentTarget.value); setRepair(false); clear() }}>
              {[0, 1, 2, 3, 4].map(q => {
                const available = rows.some(r => r.grade === level && r.quarter === q)
                return <option value={q} disabled={!available}>{period(q)}{available ? '' : tr(' · Coming soon', ' · Malapit na')}</option>
              })}
            </select>
          </div></div>
          <div role="status" class="share-tip">
            <strong>{mb(selected.bytes)} · {selected.count} {tr('lesson packs', 'pakete ng aralin')}</strong>
            <p>{tr('Available weeks only ·', 'Mga linggong handa na lang ·')} {selected.weeks.join(', ')}</p>
            {selected.voices > 0 && <p>{mb(selected.voices)} {tr('in recordings.', 'sa mga rekording.')}{selected.reused > 0 && tr(' Reusing files saves ', ' Sa muling paggamit ng mga file, nakatitipid ng ') + mb(selected.reused) + '.'}</p>}
            <p>{name(year)} {tr('uses', 'ay gumagamit ng')} {mb(year.bytes)} {tr('of the 1 GB yearly content budget.', 'ng 1 GB na taunang laan para sa nilalaman.')}</p>
          </div>
          {!classroom ? <p>{tr('Use the MangoMeow classroom app for Android or iPhone to save and share these lessons. Both phones need the same lesson edition.', 'Gamitin ang app na MangoMeow Classroom sa Android o iPhone para itabi at ibahagi ang mga araling ito. Dapat pareho ang edisyon ng aralin sa dalawang telepono.')}</p> : !working && <>
            <p>{ready ? tr('Classroom Wi-Fi is faster for large packs. It works without internet.', 'Mas mabilis ang Wi-Fi ng klase para sa malalaking pakete. Gagana ito kahit walang internet.') : tr('Use unmetered Wi-Fi with internet for this step. Avoid personal hotspots that use someone’s data plan.', 'Gumamit ng Wi-Fi na may internet at walang limitasyon sa data. Iwasang makigamit sa mobile data ng iba.')}</p>
            {!ready ? <StorageButton key={id(selected)} selection={id(selected)} start={() => run('prepare')}
              label={tr('Prepare on Wi-Fi', 'Ihanda sa Wi-Fi')} /> : <>
              <button class="btn" onClick={() => run('share')}>{tr('Share on classroom Wi-Fi', 'Ibahagi sa Wi-Fi ng klase')}</button>
              {!android && <>
                <button class="btn alt" onClick={() => run('bluetooth')}>{tr('Share directly by Bluetooth', 'Direktang ibahagi sa Bluetooth')}</button>
                <p>{tr('No router? Use Bluetooth for nearby iPhones and Android 10+ phones. Start with one learner at a time. A whole grade may take several sessions.', 'Walang router? Gamitin ang Bluetooth para sa kalapit na iPhone at Android 10 pataas. Magsimula sa isang mag-aaral. Maaaring mangailangan ng maraming sesyon para sa buong baitang.')}</p>
                <details>
                  <summary>{tr('Faster option for a large class', 'Mas mabilis na paraan para sa malaking klase')}</summary>
                  <p>{tr('On a spare Android 13+ phone, choose Get lessons and Help an iPhone teacher set up Wi-Fi. Join that offline network with the class, then tap Share on classroom Wi-Fi.', 'Sa ekstrang Android 13 pataas, piliin ang Kumuha ng mga aralin at Tulungan ang gurong may iPhone na maghanda ng Wi-Fi. Ikonekta ang klase sa offline na network at piliin ang Ibahagi sa Wi-Fi ng klase.')}</p>
                </details>
              </>}
              {android && <button class="btn alt" onClick={() => run('hotspot')}>{tr('Start offline hotspot · Android 13+', 'Simulan ang offline hotspot · Android 13+')}</button>}
            </>}
          </>}
        </> : <>
          <p>{period(quarter)} · {mb(selected.bytes)}{tr('. Keep this screen open. Sharing ends after 15 minutes.', '. Huwag isara ang pahinang ito. Matatapos ang pagbabahagi makalipas ang 15 minuto.')}</p>
          {share.ssid && <p class="share-tip">Wi-Fi <b>{share.ssid}</b><br/>{tr('Password', 'Password')} <b>{share.password}</b></p>}
          <p>{direct ? tr('Turn on Bluetooth and stay nearby. Learners choose “Get lessons” and scan this code. No Wi-Fi or mobile data needed.', 'I-on ang Bluetooth at manatiling malapit. Piliin ang “Kumuha ng mga aralin” at i-scan ang code na ito. Hindi kailangan ng Wi-Fi o mobile data.') : tr('Have learners join the same Wi-Fi first. Then choose “Get lessons” and scan this code in MangoMeow.', 'Ikonekta muna sa iisang Wi-Fi ang mga mag-aaral. Piliin ang “Kumuha ng mga aralin” at i-scan ang code na ito sa MangoMeow.')}</p>
          <QR text={share.value} size={300} label={tr('Temporary classroom sharing code', 'Pansamantalang code sa pagbabahagi sa klase')} />
          <details><summary>{tr('Show sharing code as text', 'Ipakita ang code bilang teksto')}</summary><code>{share.value}</code></details>
          <button class="btn" onClick={stop}>{tr('Stop sharing', 'Ihinto ang pagbabahagi')}</button>
        </>}
      </>}
      {working && <>
        <p role="status">{working === 'prepare' ? tr('Preparing lessons', 'Inihahanda ang mga aralin') : working === 'receive' ? direct ? tr('Saving via Bluetooth', 'Itinatabi gamit ang Bluetooth') : tr('Saving lessons', 'Itinatabi ang mga aralin') : tr('Starting sharing', 'Sinisimulan ang pagbabahagi')}…</p>
        <progress max={100} value={progress} aria-label={tr('Verified lesson files', 'Mga nasuring file ng aralin')} />
        <button class="btn alt" onClick={stop}>{tr('Cancel transfer', 'Kanselahin ang paglilipat')}</button>
      </>}
      {error && <p class="err" role="alert">{message(error)}</p>}
      <div role="status">{message(notice)}</div>
    </div>
    <p class="note">{tr('Only lesson files are shared. Your storage details, photos, answers and sign-in details stay on this phone. Anyone nearby with this code and a connection can get the selected lessons.', 'Mga file lang ng aralin ang ibinabahagi. Nananatili sa telepono ang detalye ng espasyo, litrato, sagot at detalye sa pag-sign in. Makukuha ng sinumang malapit na may koneksyon at code ang mga araling ito.')}</p>
    {!locked && <Link class="btn alt" href="/learn">{classroom && saved ? tr('Learn offline · ', 'Mag-aral kahit walang internet · ') + saved + tr(' packs saved', ' pakete ang naitabi') : tr('Go to Learn', 'Pumunta sa Mag-aral')}</Link>}
  </div></section>
}
