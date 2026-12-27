import { useState } from 'preact/hooks'
import { useCopy } from '../Language'
import { courseProgress } from '../lib/course-progress'
import { getLessonSteps } from '../lib/store'
import type { Stage } from '../lib/skills'

// Initial placement is free. A grown-up can explicitly correct the placement
// for this visit without granting credit or changing any saved lessons.
export function usePlacement(current?: Stage) {
  const { tr, gradeName } = useCopy()
  const [override, setOverride] = useState<Stage>()
  const progress = current && courseProgress(current, getLessonSteps())
  const next = progress?.nextLevel
  const allowed = (id: Stage) => !current || id === current || id === next || override === current
  const control = current && <div class="grade-placement">
    <p>{next ? tr(`You can move up to ${gradeName(next)}.`, `Puwede ka nang umakyat sa ${gradeName(next)}.`)
      : progress?.gradeDone ? tr('You finished the final grade!', 'Natapos mo ang huling baitang!')
      : tr(`Current grade · ${gradeName(current)}. Finish every lesson to move up.`, `Kasalukuyang baitang · ${gradeName(current)}. Tapusin ang lahat ng aralin para umakyat ng baitang.`)}</p>
    <label><input type="checkbox" checked={override === current} onChange={e => setOverride(e.currentTarget.checked ? current : undefined)} />
      {tr('I’m a grown-up choosing a different grade for this child.', 'Ako ang nakatatandang pipili ng ibang baitang para sa bata.')}</label>
  </div>
  return { allowed, control }
}
