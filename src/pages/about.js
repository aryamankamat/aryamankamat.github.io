import { layout } from '../layout.js';
import { esc, each, newTab, spot, role } from '../helpers.js';

function spoken(languages) {
  const names = languages.map((l) => (l.level === 'Intermediate' ? `${l.name} (intermediate)` : l.name));
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

export default (content, draft) => {
  const { person, experience, education, video } = content;

  return layout(content, {
    file: 'about.html',
    title: 'About Aryaman Kamat | From IT to Event Coordination',
    description:
      'How Aryaman Kamat moved from IT support and cybersecurity into event coordination and guest experience, and how this website was built.',
    body: `<section class="head">
  <div class="wrap">
    <h1>I trained in IT. I kept choosing the busy room.</h1>
  </div>
</section>
<section class="wrap story">
  <p>While I was studying in Pune, I worked behind a bar in a venue that hosted live events. That is where I first saw how much preparation sits behind a good night.</p>
  <p>I finished my degree in computer applications, trained in IT support and cybersecurity, and came to Canada for a diploma in full-stack software development. Alongside it, I worked part-time at Swiss Chalet, where I was promoted to Shift Supervisor in about six months. Every Thursday, I volunteered at student events.</p>
  <p>The degree was in software. The work I kept returning to was looking after guests and helping a busy night run well. So I’m moving into events, and it’s a deliberate choice.</p>
  <p>Outside work, I practise DJing and follow techno and live music. It has taught me to notice how sound, timing and a crowd shape a night.</p>
  <p>I speak ${esc(spoken(person.languages))}.</p>
  ${video ? `<video controls preload="metadata" src="${esc(video)}"></video>` : spot(draft, 'A short introduction video')}
</section>
<section class="it" id="it">
  <div class="wrap">
    <h2>My IT background</h2>
${each(experience.filter((e) => e.group === 'it'), role)}
  </div>
</section>
<section class="wrap">
  <h2>Education</h2>
${each(education, (e) => `<article class="job">
  <p class="when">${esc(e.dates)}<br>${esc(e.place)}</p>
  <div><h3>${esc(e.award)}</h3><p class="org">${esc(e.school)}</p><p>${esc(e.note)}</p></div>
</article>`)}
</section>
<section class="built" id="built">
  <div class="wrap">
    <h2>How this site is built</h2>
    <p class="lead">It applies the same things I studied: web development, testing and security.</p>
    <dl>
      <div><dt>One source of facts</dt><dd>Dates, roles and certificates live in one JSON file. A small editor updates it, and every page is rebuilt from it.</dd></div>
      <div><dt>No frameworks</dt><dd>Plain HTML, CSS and JavaScript. The build script uses Node and no packages.</dd></div>
      <div><dt>Tested</dt><dd>Automated checks cover the planner’s maths, every internal link, image descriptions and page titles.</dd></div>
      <div><dt>Secure by default</dt><dd>A content security policy blocks outside scripts. Planner inputs are checked before use. No cookies and no tracking.</dd></div>
      <div><dt>Built for everyone</dt><dd>Works with a keyboard and a screen reader, and respects reduced-motion settings.</dd></div>
    </dl>
    ${newTab(`${person.github}/aryamankamat.github.io`, 'Read the code on GitHub', 'btn')}
  </div>
</section>`,
  });
};
