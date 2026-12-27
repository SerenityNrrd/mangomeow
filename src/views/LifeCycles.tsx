import { Link } from '../Link'
import { Icon } from '../Sketch'
import { Figure } from '../lessons/sci36/figs'
import '../lessons/sci36/s36.css'
import { chapters, recording } from '../lib/life-cycles'
import { ReadAlong } from './ReadAlong'
import './books.css'

function Chart({ animal, stages }: { animal: string; stages: string[] }) {
  return <figure>
    <figcaption>{animal}</figcaption>
    <div role="img" aria-label={stages.join(', then ') + '. The female can lay eggs for a new generation.'}>
      <div aria-hidden="true"><Figure f={{k: 'cycle', stages}} /></div>
    </div>
  </figure>
}

const figures = {
  6: <div class="read-charts">
    <Chart animal="Butterfly" stages={['Egg', 'Caterpillar', 'Pupa', 'Adult butterfly']} />
    <Chart animal="Pond frog" stages={['Egg', 'Tadpole', 'Froglet', 'Adult frog']} />
    <p>The arrow from adult to egg shows the start of a new generation.</p>
  </div>,
}

export default function LifeCycles() {
  return <article class="read-book" lang="en">
    <header class="read-intro">
      <Link href="/deped" class="noprint"><Icon n="back"/> Books and teaching guides</Link>
      <p class="eyebrow">Grade 4 Science · English · 30 minutes</p>
      <h1>Two lives, two cycles</h1>
      <p class="lead">How does a caterpillar get wings? How does a tadpole get legs? Follow Lina from the garden to the pond and draw two life cycles.</p>
      <p class="noprint"><Link href="/read/umbrella"><Icon n="book"/> Try the animated story · Who ate my umbrella? (1:11)</Link></p>
      <p class="noprint">Bring paper and a pencil. Tap a sentence to hear it or use the arrow buttons. Quiet time is for drawing and answering. The five practice questions won’t change your course progress.</p>
    </header>
    <ReadAlong chapters={chapters} recording={recording} duration={1800} figures={figures}/>
    <section class="read-credits">
      <h2>For teachers</h2>
      <p>Ask learners to trace both charts, name a shared stage and show one difference. Check that they explain how the next generation begins.</p>
      <h3>What to look for</h3>
      <ul>
        <li><strong>Sequence.</strong> Check that each chart has four stages in order, with arrows. Ask the learner to start at a different stage and trace the cycle.</li>
        <li><strong>Comparison.</strong> Look for a similarity supported by both charts and a difference. For example, only the butterfly forms a pupa.</li>
        <li><strong>Explanation.</strong> Ask what the last arrow means. If the learner says the adult turns into an egg, ask which animal lays the eggs.</li>
      </ul>
      <p><strong>Practice key.</strong> {chapters.flatMap(c => c.quiz ? ['ABC'[c.quiz.answer]] : []).join(' · ')}. Use the drawings and explanations to check understanding alongside the score.</p>
      <div class="noprint read-links">
        <button class="btn" onClick={() => window.print()}><Icon n="print"/> Print chapter</button>
        <a class="btn alt" href={recording} download="MangoMeow-Life-Cycles.mp3"><Icon n="download"/> Save MP3 (17 MB)</a>
        <Link href="/plan?unit=g4-sci-cycles">Weekly plan</Link>
        <Link href="/worksheet?unit=g4-sci-cycles">More practice</Link>
      </div>
      <h2>Chapter sources</h2>
      <p>MangoMeow PH wrote this original reading and practice quiz. The field notes are fictional. AI narration follows the English text. This draft is awaiting teacher review.</p>
      <ul>
        <li>Department of Education, Philippines. <a href="https://drive.google.com/open?id=1NVMi3WaYjkVumL9jQY05iL7tA_xl8q7C">MATATAG Science curriculum guide</a> (August 2023), p. 34, Grade 4, quarter 2, competency 5. Compare animal life cycles using flow charts.</li>
        <li>DepEd. <a href="https://sites.google.com/deped.gov.ph/deped-lrportal/three-term-budget-of-work-bow/grade-4">Three-term plan</a>, <a href="https://drive.google.com/open?id=1JHJAIvLjxI1tw-ogaIa9vjt466n2DT2B">Grade 4 Science</a> (April 2026), printed p. 4, second term, week 1.</li>
        <li>Florida Museum of Natural History. <a href="https://www.floridamuseum.ufl.edu/discover-butterflies/faq/">Butterfly life stages and metamorphosis</a>.</li>
        <li>San Diego Zoo Wildlife Alliance. <a href="https://animals.sandiegozoo.org/animals/frog-and-toad">Frog and Toad</a>, tadpoles, gills and the changing tail.</li>
        <li>Natural History Museum, London. <a href="https://www.nhm.ac.uk/discover/frogspawn-tadpoles-and-froglets.html">How to find frogspawn, tadpoles and froglets</a>.</li>
      </ul>
      <Link href="/grades" class="noprint">Back to lessons by grade</Link>
    </section>
  </article>
}
