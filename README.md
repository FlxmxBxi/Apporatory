# Apporatory

The landing page for Apporatory, a place to explore maths and science from Grade 1 to college.

It is a static landing page (`index.html`), the account pages (log in, sign-up, onboarding, teacher classes and
student home) and a "Coming soon" page for links that have nothing behind them yet. Plain HTML, CSS and JavaScript:
no framework and no build step. Accounts run on Supabase (see [Accounts](#accounts)).

## View it locally

Double-click `index.html` to open it straight from disk; everything works that way, sound and backgrounds included.
Or serve the folder and open the address it prints:

```bash
python3 -m http.server 4500
# then visit http://localhost:4500
```

Add `?theme=dark` (or `red-green`, `blue-yellow`, `greyscale`, `high-contrast`), `?bg=vortex` (or `ripple`, `orbitals`,
`signs`, `shuffle`) or `?motion=off` to the address to try a theme, a background or the still version without changing
your saved choice.

## What's on the page

The look is bold and sharp: square corners, heavy edges, hard shadows in colours that clash a little, and type that is
bold through weight rather than size.

- **A shifting background** behind the whole page, after Deltarune's battle screen: two grids of thin lines drift in
  opposite diagonals at different speeds, coloured per theme. Text always sits on solid panels.
- **Other backgrounds:** Themes → Background also offers four EarthBound-style pixel scenes drawn in code (Ripple,
  Orbitals, Vortex and Signs: two tiled patterns each, with slow colour cycling and wavy scanlines) and Shuffle, which
  crossfades to another background about once a minute. Each option has a live preview; the grid stays the default.
- **Hero:** the name, the tagline "Your maths and science lab, from Grade 1 to college." and **Start exploring**.
  Beside it, maths and science symbols drawn in round dots morph into one another: plus, flask, square root, atom, pi
  and a DNA helix, about 4 seconds on each and 1.5 seconds to change.
- **A frosted top bar** with the Apporatory name on the left and compact controls on the right. The bar and the
  hero panel are the only see-through glass (`backdrop-filter`, with the `-webkit-` prefix and a solid fallback).
- **Apporatory in numbers:** 14 levels, 4 subjects, 3 parts to every topic and 300 students per class, all from the
  plan, with a note that the app is still being built.
- **Product sections** that repeat one block (a kicker, a name, one line with a fact, the button pair, then the app
  itself): a topic page, a challenge question, Student home with progress and achievements, a teacher's class page,
  and the theme switcher under **Our goals**. The app isn't built yet, so these are mockups drawn in HTML and CSS and
  labelled "Design preview"; their progress figures belong to an example learner. Two sections sit on full-width
  solid bands.
- **One button pair** in sentence case (filled for the main action, outlined for the second), and fixed colour jobs:
  the first accent for buttons, the second for links and focus, the third for hard shadows and small marks.
- **Ready to explore?**, then a footer with the name, three short link columns and one legal line.
- **Today's explorers. Tomorrow's…**: two slow, endless rows of the jobs explorers grow into. As the section scrolls
  in, stripes in the theme's clashing colours race in, the band opens like a shutter, the rows fly in from opposite
  sides and "Tomorrow's…" slams in once the section holds still.
- **Click shockwave:** clicking or tapping empty space sends out a small diamond ring in the theme's accents.
- **Symbol burst:** clicking or tapping the hero symbol blasts its dots outward; they spring back and the morph carries
  on from where it was.
- **Sound** (off until you turn it on): the Sound button opens a panel with an on/off switch, what is playing, and
  Master, Music and Sound effects sliders. Relaxing music is picked at random from five tracks and fades into a
  different one when each ends; every shockwave and symbol burst makes a soft pop.
- In the top bar: one **pause** control for all motion, a **theme switcher** with six themes, the background choice
  and **Reduce motion**, and **Sound**.

## Themes and accessibility

| Theme | Built for | Clashing accents |
|---|---|---|
| Light | The default on light devices | Vermilion, cobalt, magenta |
| Dark | The default on dark devices | Sunset, cyan, hot pink, on a purple grid |
| Red–green friendly | Protanopia and deuteranopia | Navy and azure against burnt orange |
| Blue–yellow friendly | Tritanopia | Crimson and raspberry against teal |
| Greyscale | No colour vision | Black against paper, and stripes |
| High contrast | Low vision: 7:1 for all text, 3px edges, 4px focus rings | Deep copper, navy, plum |

- Reading text is 7:1 or better in every theme; labels, links, accents and subject colours are at least 4.5:1,
  borders 3:1.
- Nothing relies on colour alone: links are underlined, subjects and jobs always have an icon and a name.
- A first visit follows the device's light or dark and reduced-motion settings; any choice is saved on the device.
- One pause control (top bar, hero and jobs strip) stops the background, the symbols and the jobs together. With
  reduced motion (on the device or in Apporatory) all of it stands still: the symbols show one flask, a pixel scene
  shows a still frame, the jobs become a plain list, the explorers section arrives finished and clicks make no
  shockwave. Everything pauses when the tab is hidden.
- The pixel scenes never flash: colours cycle slowly and stay faint behind the panels, and no pixel swings in
  brightness more than about once every few seconds.
- The page stays at 60 frames a second with Chrome's CPU slowed 4x, on the grid, on a pixel scene and while the
  explorers section scrolls in.
- Keyboard: skip link, visible focus everywhere, the Themes and Sound panels close with Escape and return focus.
- Sound never starts by itself. The on/off switch and the sliders are standard controls with labels and spoken
  percentages; levels and the switch are saved on the device, and when sound was left on, it waits for the first
  click, tap or key on the next visit (browsers only allow sound after one). Sound pauses while the tab is hidden.
  Served from a web address, the music runs through the browser's audio engine so the sliders also work on iPhone
  and iPad; opened from disk, the players' own volume is used, because Chrome mutes local files sent through the
  audio engine.

## Accounts

Accounts live in the Supabase project **Apporatory** (free plan, Singapore). The pages talk to it with the public
publishable key in `js/account-config.js`; the service-role key stays on Supabase's servers.

- **Teachers and Personal use** sign in with Google. Google sign-in needs a Google sign-in client first: see
  `google-sign-in-setup.md` in the project's docs. Until then the button explains that it isn't switched on yet.
  Sign-in only works from a served address (`python3 -m http.server 4500`), not from a file opened from disk.
- **Sign up** asks "How will you use Apporatory?" (Personal use, Teacher or Student), then onboarding asks each path's
  questions: a teacher's curriculum, grades and subjects; a learner's username, level, curriculum and first subject.
- **Classes:** a teacher names a class, picks a grade, pastes up to 300 names and, if needed, a colour theme per
  student. Every class gets a 6-character Class ID without look-alike characters, never reused. Every student gets a
  school-safe username (adjective + animal or science word, checked against a blocklist) and an easy password (a
  nature word and two digits from 2 to 9, with no I, l, 0, O, o or 1).
- **Class page:** the Class ID, the roster sorted A–Z with every username and password (only that class's teacher can
  read them), Copy, one-click Reset, New username, Remove, Add students and **Print login cards** (ten per A4 page,
  dashed lines to cut along).
- **Region and units:** every account picks a region during onboarding (20 regions, from Australia to the United
  States, plus "Somewhere else", which is metric with US dollars) and can change it on **Settings** (`settings.html`).
  The region sets length, weight, capacity, temperature and money for every question; **Custom** lets the learner pick
  each of those five themselves. Teachers give each class a region (it starts as their own and can be changed on the
  class page); class students follow it until they pick their own. Visitors without an account get a guess from the
  browser's language and can change it on the same page, saved on the device. `js/regions.js` holds the lists and
  formats money and measurements for questions.
- **Class students** log in with their card. Five wrong tries pause that username for five minutes, and lots of
  wrong tries from one network pause it for a while; Reset lifts a pause straight away.

```
supabase/migrations/   the database: profiles, classes, rosters, word lists, the login guard and row-level security
supabase/functions/    class-accounts (makes and removes student accounts) and student-login (card logins)
supabase/config.toml   Edge Function settings for the Supabase CLI
```

Both Edge Functions check their callers themselves, so they are deployed with JWT verification off. To redeploy with
the Supabase CLI: `supabase functions deploy class-accounts student-login --project-ref aflbwasnxwwitsojdffe`.

## Files

```
index.html            the landing page
login.html            Log in: Continue with Google, or a class login card
signup.html           Sign up: "How will you use Apporatory?"
onboarding.html       where Google sign-in lands: each path's quick questions
teacher.html          Teacher home: my classes
class-new.html        Create a class
class.html            Class page: Class ID, roster, resets and printable login cards
home.html             Student home, also for Personal use
settings.html         Settings: region and units, for accounts and visitors
privacy.html          the privacy policy, linked from every page's footer
terms.html            the terms of service, linked next to Privacy in every footer
about.html            About: what Apporatory is, who it's for and why
coming-soon.html      where Start exploring goes for now
css/themes.css        the six themes and their clashing accents
css/site.css          page styles, the shifting grid, panels, the explorers entrance and the click shockwave
css/fonts.css         the two fonts
css/fonts-inline.css  the same fonts embedded, used when the page is opened from disk
js/boot.js            applies the saved or device theme and background before the page paints
js/site.js            panels, theme switcher, pause and Reduce motion, the jobs strip and its entrance, shockwave
js/backgrounds.js     the EarthBound-style scenes, their previews and Shuffle
js/morph.js           the round-dot symbol morph and its click burst
js/sound.js           the Sound panel, the music pool and the synthesised pop and ambient chords
js/chrome.js          the top bar, icons and background for the account pages (from coming-soon.html, without Sound)
js/account-config.js  the Supabase address and public key
js/account.js         shared account helpers: the Supabase client, Google sign-in, profiles and routing
js/username-check.js  live username feedback, using the database's username_problem() rules
js/regions.js         regions, units and money: the region picker and the formatting questions use
js/account-bar.js     on the home, About, Privacy, Terms and Coming soon pages: loads the account scripts only for signed-in visitors
js/*.js               one script per account page (login, signup, onboarding, teacher, class-new, class, home, settings)
css/account.css       the account pages, the roster and the A4 login cards
audio/                four music tracks and their licences (audio/LICENSE.txt)
fonts/                Atkinson Hyperlegible Next (body) and Archivo (headings)
vendor/               the scroll-craft engine and supabase-js 2.119.2 (UMD build), both unmodified
```

The line icons are drawn by hand and sit inline at the top of each page, so they show even when the page is opened
from disk.

## Credits

- Scroll engine: [scroll-craft](https://github.com/nateherkai/scroll-craft) by Nate Herk, MIT licence
  (`vendor/scrollcraft-LICENSE.txt`).
- Accounts client: [supabase-js](https://github.com/supabase/supabase-js) by Supabase, MIT licence
  (`vendor/supabase-LICENSE.txt`), kept in the repo so nothing loads from a CDN.
- Body font: [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next) by the Braille
  Institute, SIL Open Font License 1.1 (`fonts/OFL.txt`).
- Heading font: [Archivo](https://github.com/Omnibus-Type/Archivo) by Omnibus-Type, SIL Open Font License 1.1
  (`fonts/Archivo-OFL.txt`).
- Music: "Study And Relax", "Cool Vibes" and "Bossa Antigua" by Kevin MacLeod
  ([incompetech.com](https://incompetech.com)), licensed under
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), trimmed and made quieter; "Morning Coffee" by HoliznaCC0,
  public domain (CC0). The credit is in the site footer; sources and changes are in `audio/LICENSE.txt`.
- "Ambient chords" and the pop: synthesised in the browser, no recordings used.
- Backgrounds: the grid is inspired by the battle screen in Deltarune and the pixel scenes by EarthBound's battle
  backgrounds; all are drawn here in code, and no game assets are used.
- Colours: Light and Dark grew out of AutoEight's palette, adjusted for contrast.
