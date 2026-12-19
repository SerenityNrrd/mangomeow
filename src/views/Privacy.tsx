import { useCopy } from '../Language'
// Plain-language privacy policy. DRAFT: needs review by a lawyer before launch (see docs/PRIVACY-NOTES.md).
export function Privacy() {
  const { tr, lang } = useCopy()
  return (
    <section class="band"><div class="wrap doc">
      <h1>Privacy policy</h1>
      <p class="draft"><b>Draft, not yet reviewed by a lawyer.</b> The operator's legal name, address and privacy contact will be added here before launch.</p>
      <p>MangoMeow is a free learning app for children. We collect as little as possible, we never sell data, we show no ads, and we use no trackers or analytics. This policy is written to meet the Philippine Data Privacy Act of 2012, the US Children's Online Privacy Protection Act (COPPA), and the EU General Data Protection Regulation (GDPR).</p>

      <h2>What stays on the phone only</h2>
      <p>A child's nickname, their recent answers, and downloaded lesson packs are stored on the phone itself. If the child does not join a class, nothing is sent to us at all.</p>

      <section lang={lang}>
      <h2>{tr('Offline classroom sharing', 'Pagbabahagi sa klase kahit walang internet')}</h2>
      <p>{tr('The classroom app can prepare lessons from MangoMeow on Wi-Fi. When you share, anyone nearby with a connection and your temporary code can download the selected lessons while sharing is open. Only show the code to your class. Stop sharing when you are done.', 'Puwedeng maghanda ng mga aralin sa MangoMeow gamit ang Wi-Fi sa app ng klase. Habang bukas ang pagbabahagi, mada-download ng sinumang malapit na may koneksyon ang mga piniling aralin gamit ang pansamantalang code. Ipakita lang sa klase ang code. Ihinto ang pagbabahagi kapag tapos na.')}</p>
      <p>{tr('The camera reads the code on the receiving phone. Images stay on that phone. The phones connect using Bluetooth or local Wi-Fi. Android 10 and 11 require location permission for Bluetooth discovery. MangoMeow does not read your location. They exchange lesson requests and verified lesson files. The classroom app keeps learner names, sign-in details and answers out of this exchange.', 'Binabasa ng kamera ng tumatanggap na telepono ang code. Sa teleponong iyon lang ang mga larawan. Bluetooth o lokal na Wi-Fi ang gamit sa pagpapalitan ng kahilingan at nasuring file ng aralin. Sa Android 10 at 11, kailangan ng pahintulot sa lokasyon para sa pagtuklas gamit ang Bluetooth. Hindi binabasa ng MangoMeow ang lokasyon mo. Hindi kasama ang mga pangalan ng mag-aaral, detalye sa pag-sign in at mga sagot.')}</p>
      </section>

      <h2>What we receive when a child joins a class</h2>
      <ul>
        <li>The nickname (we ask for a nickname, not a real name).</li>
        <li>A random learner number made on the phone. It is not linked to the phone, a SIM or an account.</li>
        <li>The class code and a seat number. The teacher's own class list, kept by the school, says which child sits in which seat. We never receive real names.</li>
        <li>For each practice answer: the skill, whether it was right or wrong, and the time.</li>
      </ul>
      <p>We store none of this until the teacher has the child's paper consent form, signed by a parent or guardian, and marks it received in the app. Until then, answers wait on the child's phone. The signed form stays with the school; we never receive it.</p>
      <p>For teachers we keep the class name and a private teacher key. We never collect real names, phone numbers, birthdays, photos, voice recordings, location, contacts or advertising IDs. The server does not record IP addresses.</p>

      <h2>Voice answers (optional)</h2>
      <p>A parent or teacher can turn on voice answers, so a child can say a math answer or read words aloud. It is off until a grown-up turns it on, and the microphone listens only after the child taps the microphone button, for a few seconds.</p>
      <p>The phone's own speech service (Google's on Android and Chrome, Apple's on iPhone and iPad) turns the sound into words, and the sound may be sent to that company to do so, under its own privacy terms. MangoMeow never receives, records or stores a child's voice. We only get the words back on the phone, check the answer and discard them. Read-aloud practice is not scored and is not shared with anyone.</p>

      <h2>Signing in on another phone</h2>
      <p>A child whose progress is saved gets a sign-in card with a short code and a QR code. Anyone holding the card can sign in as that child and see their progress, so keep it like a library card. Teachers can print a new card for their class.</p>
      <p>A child without a class can have their progress saved by a parent or guardian, who types their email and opens the link we send. Opening that link is the parent's consent. We store the email only as a one-way scrambled code (a salted hash). We cannot read it back, and we use it only to send the sign-in links again if the parent asks.</p>

      <h2>Why, and on what basis</h2>
      <p>Only to show the child and their teacher which skills the child has learned and where they need help. The legal basis is consent: a parent or guardian signs a paper consent form that the school keeps, and the school signs an agreement with us for classroom use. We never use children's data for advertising, profiling, selling or training AI.</p>

      <h2>Who can see it</h2>
      <p>Only the class teacher, using their private teacher key, sees nicknames and skill percentages. Whoever holds a child's sign-in card can see that child's progress. Our hosting provider stores the data for us under contract and may not use it, and our email provider only carries the messages a parent asks for. No one else.</p>

      <h2>How long we keep it</h2>
      <p>Until it is deleted, and never longer than 13 months after the child's last lesson. After that it is deleted automatically.</p>

      <h2>Your rights</h2>
      <ul>
        <li><b>See it:</b> in the app, tap "My data" on the learning page.</li>
        <li><b>Delete it:</b> "My data" then "Delete all data" removes it from the phone and our server at once. A teacher can delete a seat's data or a whole class.</li>
        <li><b>Withdraw consent:</b> ask the teacher. Their tap deletes the child's results at once and stops all sharing.</li>
        <li><b>Correct it:</b> change the nickname by deleting and starting again, or ask us.</li>
      </ul>
      <p>You can also complain to a regulator: in the Philippines the National Privacy Commission (privacy.gov.ph), in the US the Federal Trade Commission (ftc.gov), and in the EU your country's data protection authority.</p>

      <h2>Cookies and storage</h2>
      <p>We use no cookies. The app uses the phone's local storage only to work: to remember the nickname, progress and lesson packs.</p>

      <h2>Security</h2>
      <p>All traffic uses HTTPS. Class data needs the teacher's private key. We keep as little as possible, so there is little to lose.</p>

      <h2>Changes</h2>
      <p>If this policy changes, we will say so in the app before the change applies. We will ask again before using data in any new way.</p>
    </div></section>
  )
}
