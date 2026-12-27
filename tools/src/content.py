# Builds site/index.html. Every product here becomes a satellite in the 3D
# scene and an entry in the plain list below it.
import html, pathlib
G = "https://github.com/talhabinjaved"
CO = [
 ("origen", "Origen / UnifiCX", "doha", "An IT, telecom and AI company in Qatar and the US. UnifiCX is its AI product brand. I've been a lead engineer there since September 2022.", [
  ("unificx-platform", "UnifiCX Platform", "Live", "", "One portal where a business gets phone numbers, a cloud phone system and AI agents for calls and chat.",
   "I started it in 2025 and I'm its main author, working with a colleague and a designer.",
   ["Serves 250+ business tenants.", "All voice runs on OpenAI's SIP and WebRTC links, so our servers carry no audio.", "The phone-system list went from 3 to 5 seconds down to under 0.13 seconds.", "Each usage report gets an ID saved before Stripe is called, so a crash can't bill a customer twice."],
   "An AI voice answers a call, books a callback and transfers the caller to a person.",
   "Django, FastAPI, Celery, Next.js, PostgreSQL, Telnyx, Stripe, OpenAI, AWS", ("unificx.com", "https://www.unificx.com")),
  ("screenpilot", "ScreenPilot", "Live", "", "A hiring tool that reads a CV, runs an AI voice interview and builds a candidate profile backed by evidence.",
   "I built almost all of it.",
   ["Covers the whole loop: CV claims, a voice interview in the browser, skill scoring and matching you can explain.", "Vague answers score low, and every score shows how much of the role it covers.", "About 1,260 API tests and 1,340 web tests."],
   "A candidate talks to an AI interviewer with live captions, and the recruiter sees the result with an Advance button.",
   "Next.js, React, FastAPI, PostgreSQL, Redis, OpenAI Realtime, WebRTC", ("screenpilot.unificx.com", "https://screenpilot.unificx.com")),
  ("dev-studio", "Origen Dev Studio", "Live, internal", "", "A workspace where AI drafts the specs, designs and plans for a product idea, and people approve each step.",
   "I built it alone.",
   ["Keeps client companies apart with row-level security in the database.", "Every paid AI run is previewed and approved against the client's budget.", "Syncs with Linear and GitHub, so an AI coder picks up approved tickets."],
   "A lead reads an AI-written spec, clicks Approve, and the ticket appears in Linear.",
   "FastAPI, PostgreSQL, Next.js, Anthropic, OpenAI and Google models", None),
  ("marketing-platform", "UnifiCX Marketing Platform", "In progress", "", "A marketing tool with a CRM, campaigns, cold email, lead sources and ad-spend reports.",
   "I chose the stack and built the infrastructure, the deploy pipeline and a UI refresh. A colleague wrote most of the features.",
   ["Split the tests across workers: 3m47s locally, against about 15 minutes in CI before.", "Hosting on EC2 with deploys from CI and automatic rollback.", "Every setting lives in Terraform and Secrets Manager, so nothing is set by hand."],
   "A marketer queues a cold-email sequence that waits for an admin to approve it.",
   "Django, Celery, PostgreSQL, Valkey, Next.js, Terraform, AWS", None),
  ("ai-ivr", "Origen AI IVR", "Retired", "", "An AI phone menu that answered calls, looked up orders and transferred callers to the right department.",
   "I built it alone in 2025. It led to the voice service inside the UnifiCX Platform.",
   ["Bridged phone calls to OpenAI's Realtime API, with one model listening and speaking.", "Transfers waited until the AI finished its sentence.", "Replaced three chained speech services with one, because the chain was too slow."],
   "You ask where your order is, hear the status, then get put through to sales.",
   "FastAPI, Telnyx, OpenAI Realtime, PostgreSQL, Redis", None),
 ]),
 ("tasmu", "TASMU, Smart Qatar", "doha", "Qatar's smart-nation program, run by the Ministry of Communications and IT. I built these two platforms for it at Origen.", [
  ("aqms", "Air quality for the FIFA World Cup 2022", "Delivered", "", "A dashboard that monitored and forecast the air quality around the World Cup stadiums, to protect players and visitors.",
   "I built the dashboard and the code that reads and prepares the stadium-area data.",
   ["Monitoring and forecasting in one view.", "Built for the 2022 World Cup in Qatar."],
   "A map of the stadiums, each showing the air quality now and the forecast for tomorrow.",
   "Python, Flask, Pandas, Azure, Databricks", None),
  ("flow", "Flow, crowd management", "Delivered", "", "A real-time dashboard that shows crowd levels and who is in the crowd, on a live map.",
   "I engineered the APIs behind the dashboard.",
   ["Handled 10,000+ requests a day.", "Deployed for 3 customers.", "Ran on Azure Functions over Azure Data Explorer, shown on Azure Maps."],
   "A city map where the crowd level at each place rises and falls as people move.",
   "Python, Azure Functions, Azure Data Explorer, Azure Maps", None),
 ]),
 ("scribe", "ScribeRunner", "us", "A US healthcare software company: prior authorization, nursing-home compliance and single sign-on. I've been a full-stack engineer there since September 2025.", [
  ("cap", "Clinical Audit Portal", "Live", "", "A web app that replaces paper compliance audits in nursing homes, with scores and branded PDF reports.",
   "I started it and led it. A second engineer built a large share.",
   ["Loaded 65 audit forms and 435 keywords. Uncategorised keywords fell from 71% to 1.8%.", "Built a clinical rounding workflow: census import, schedules, note drafting and sign-off.", "An import never says complete if a row failed: every row lands in exactly one outcome.", "4,097 backend tests pass."],
   "A director clicks Approve, the score locks, and a PDF on the facility's letterhead downloads.",
   "FastAPI, SQLAlchemy, PostgreSQL, Redis, Next.js, WeasyPrint, AWS", None),
  ("sai-access", "SAI Access", "Live", "", "A portal where staff handle insurance checks and prior authorizations for medical practices.",
   "I set up the first backend, led the move to one repository and new AWS servers, and built the AI features. Others built most of the daily modules.",
   ["Smart Case Creation: drop in a photo or PDF and AI fills only the empty fields. Nothing saves until a person confirms.", "AI appeal letters, with every fact cited to its source page.", "Patient data stays out of logs and error reports."],
   "A staff member drops in a photo of an insurance card, and the form fills itself, marked as filled by AI.",
   "Rails, PostgreSQL, Next.js, React, OpenAI, Twilio, AWS", None),
  ("sai-identity", "SAI Identity", "In progress", "", "One login and one directory of people and practices for every ScribeRunner product.",
   "I built it from scratch.",
   ["An OpenID Connect server with rotating refresh tokens: reusing an old one revokes the whole chain.", "Email codes, authenticator apps and passkeys, with sign-out across every app.", "Tested against the OpenID Foundation's conformance suite."],
   "A nurse signs in with a passkey, opens two products, clicks Sign out everywhere, and both close.",
   "Python, FastAPI, PostgreSQL, Authlib, WebAuthn, React, AWS, Terraform", None),
 ]),
 ("torba", "Torba", "doha", "A food and grocery company in Qatar: a market, cloud kitchens, cafes and a farm. I've been a full-stack engineer there since January 2026.", [
  ("torba-erp", "Torba ERP", "Live", "", "Torba's own system for products, recipes, kitchens, stock and orders.",
   "I started it and I own the store API, the content system, the integrations and performance. Another developer built most of the till and kitchen screens.",
   ["The products list went from 9.2 seconds and 5,832 queries to 1.2 seconds and 13.", "Sorting by price went from 844 queries to 16.", "Linked four delivery apps, so their orders reach the right kitchen.", "Cut the backend checks from about 11m30s to 4m27s."],
   "A new delivery-app order pops onto the right kitchen's board within seconds.",
   "Django, PostgreSQL, Redis, Celery, Next.js, Docker, AWS", None),
  ("torba-store", "Torba online store and app", "Live", "", "The shop where customers browse, pay and track their delivery, on the web and on phones.",
   "I rebuilt the website on an API I wrote, and built the iPhone and Android app alone.",
   ["Replaced the old ERP layer with my own API.", "The whole site works in English and Arabic, right to left included.", "Every server call has a hard 15-second deadline, with the last good copy as a fallback."],
   "A phone shop where an added-with-Undo pill pops up as items go into the basket.",
   "Next.js, React, TypeScript, Tailwind, Expo, AWS Amplify", ("torba.co", "https://torba.co")),
  ("vendor-portal", "Torba vendor portal", "Live", "", "A site where small vendors apply to trade at Torba's markets, pick a table on a map and pay.",
   "I started it and built payments, refunds, payment links and the vendors' online shops. A teammate added many market features.",
   ["The first click holds a table, with a clock running until the vendor pays.", "Card payments and refunds, with bank transfer as a fallback.", "Signed webhooks for every money event.", "Cut the test time from 22 minutes to 2."],
   "A market map where a table turns taken the moment a vendor clicks it, with a countdown to pay.",
   "Django, PostgreSQL, Celery, Next.js, AWS", None),
  ("canteen", "Torba Canteen", "Live at its first school", "", "A school canteen system where parents top up a wallet and children tap a card to collect meals.",
   "I designed and built the base. A teammate took over in September 2026.",
   ["Allergen checks roll up from the ingredients and run on every screen.", "The wallet only charges when a meal is collected, with a cap per child.", "Signed payment webhooks and WhatsApp alerts."],
   "A child taps a card, and their photo, balance and allergy warnings appear at once.",
   "Django, PostgreSQL, Next.js, Tailwind, Docker, AWS", None),
  ("torba-farm", "Torba Farm website", "Live", "", "The farm's public site, with its story, its programmes and paid visit booking.",
   "I built it, replacing a static site where booking was a WhatsApp link.",
   ["Booking runs through the ERP, which holds and prices every place, so nothing is sold twice.", "Sessions, add-ons, codes and online payment in one flow.", "Confirmations go out by email and SMS."],
   "A visitor picks a date and a session, adds extras and pays in one flow.",
   "Next.js, React, TypeScript, Tailwind, Torba ERP API", ("torbafarm.qa", "https://torbafarm.qa")),
 ]),
 ("deal", "Deal Titan", "us", "A US investment-tech startup: AI due diligence on pitch decks for investors, and a sister product for founders. I work with them as an outside collaborator.", [
  ("unicorn-factory", "Unicorn Factory", "Live", "", "A site where founders get their pitch deck scored and practise pitching to an AI investor by voice.",
   "I'm one of two main engineers. The CTO wrote most of the code. I built voice practice, billing, cohorts and the AI connector.",
   ["Founders can use their account from Claude, ChatGPT and Cursor through a connector with 144 tools.", "The AI interviewer's typical reply went from 1.54 seconds to 1.12.", "It waits for 2 seconds of silence, so it no longer talks over a founder who pauses."],
   "A video-avatar investor waits through a founder's pauses, then asks a sharp question about revenue.",
   "Django, React, FastAPI, PostgreSQL, OpenAI, Gemini, Stripe, LiveKit", ("unicornfactory.ai", "https://unicornfactory.ai")),
  ("deal-titan", "Deal Titan", "Live", "", "An AI tool that reads a startup's pitch deck and writes a due-diligence report for investors.",
   "I'm a contributor. The CTO built most of it. I built the link to Unicorn Factory, the metrics and fixes.",
   ["A bridge that shows investors the founders whose decks score well, in signed batches.", "Metrics have a 3-second timeout and a 5-minute cache. An outage shows stale numbers, never zeros.", "One versioned API contract kept in both products, so either side can deploy first."],
   "An investor ticks Fits my mandate and requests a founder's deck in one click.",
   "Django, PostgreSQL, React, Stripe", ("dealtitan.com", "https://dealtitan.com")),
 ]),
 ("syllaby", "Syllaby", "us", "A US AI video company. Its product turns an idea into a finished video for social media.", [
  ("syllaby-video", "Video generation pipelines", "Live", "", "A service that turns an idea into a finished short video, with script, AI voice, visuals and captions.",
   "I worked on the video generation pipelines, the AI voices and the ad-generation pipelines.",
   ["Pipelines that take a video from script to visuals, voice and captions.", "Ad-generation pipelines.", "Added each new AI video and voice model as it came out."],
   "A user types a topic, and a minute later a vertical video with voice-over and captions is ready to post.",
   "FastAPI, Next.js, PostgreSQL, AI video and voice models", ("syllaby.io", "https://syllaby.io")),
 ]),
 ("own", "Freelance and open source", "lahore", "Client work I took on myself, and code anyone can read.", [
  ("boatastic", "Boatastic", "Live", "dubai", "A site where people in Dubai rent a yacht by the hour or browse yachts for sale, and pay online.",
   "I built the site, the API and the admin panel for the client. Another developer did some early pages.",
   ["Booking with add-ons, where each booking moves through 7 statuses from pending to completed.", "Online payment with signed confirmations.", "An admin panel for yachts, add-ons, payment links and suppliers."],
   "A visitor books a 3-hour catamaran trip, pays from an emailed link, and it turns Paid on the staff dashboard.",
   "Next.js, TypeScript, Tailwind, FastAPI, PostgreSQL, Redis", ("boatastic.ae", "https://www.boatastic.ae")),
  ("voice-starter", "Voice AI agent starter", "Public", "", "A template that turns a phone number into an AI receptionist.",
   "I built all of it.",
   ["Streams call audio both ways in the phone's own format, so nothing needs converting.", "Tools to transfer a caller or end a call politely.", "Transfers wait until the AI finishes speaking."],
   "You call, ask for billing, hear that you're being connected, and the line rings through.",
   "Python, FastAPI, WebSockets, OpenAI Realtime, Telnyx", ("GitHub", G + "/voice-ai-agents-openai-telnyx")),
  ("demos", "Smaller AI demos", "Public", "", "Three public demos: a CV shortlister, a customer-service phone agent and a document assistant.",
   "I built them.",
   ["HireMatch shortlists CVs against a job description.", "A phone agent for customer service on RingCentral.", "A document assistant that answers in English, Arabic and French."],
   "You upload a document, ask a question in Arabic, and get the answer with its source.",
   "FastAPI, Flask, Node.js, OpenAI, LangChain", ("GitHub", G)),
 ]),
]
e = html.escape
legend, lst = "", ""
for cid, cname, cplace, about, prods in CO:
    legend += f'<button type="button" class="co-btn c-{cid}" data-co="{cid}"><i></i><span>{e(cname)}</span><b>{len(prods)}</b></button>\n      '
    lst += f'\n  <section class="co c-{cid}" data-co="{cid}" data-place="{cplace}">\n    <h3><i></i>{e(cname)}</h3>\n    <p class="about">{e(about)}</p>\n'
    for pid, name, status, place, what, part, hl, scene, stack, link in prods:
        a = f'<p class="more"><a href="{link[1]}">{e(link[0])}</a></p>' if link else ""
        lst += (f'    <article class="pr" id="{pid}" data-status="{e(status)}"' + (f' data-place="{place}"' if place else "") + f'>\n      <h4>{e(name)} <span class="chip">{e(status)}</span></h4>\n'
                f'      <p class="what">{e(what)}</p>\n      <p class="part"><b>My part.</b> {e(part)}</p>\n      <ul>' + "".join(f"<li>{e(x)}</li>" for x in hl) + "</ul>\n"
                f'      <p class="scene"><b>What you would see.</b> {e(scene)}</p>\n      <p class="stack">Built with {e(stack)}.</p>\n      {a}\n    </article>\n')
    lst += "  </section>\n"
n = sum(len(c[4]) for c in CO)
page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Talha Javed, Senior Full-Stack &amp; AI Engineer</title>
<meta name="description" content="Everything Talha Javed launched is still in orbit. Explore {n} products across Origen, ScribeRunner, Torba, Deal Titan and Syllaby on an interactive Earth.">
<meta name="theme-color" content="#02030a">
<link rel="canonical" href="https://talhabinjaved.netlify.app/">
<meta property="og:type" content="website">
<meta property="og:url" content="https://talhabinjaved.netlify.app/">
<meta property="og:title" content="Talha Javed. Everything I launched is still in orbit.">
<meta property="og:description" content="{n} products, one satellite each. Drag the Earth and board one.">
<meta property="og:image" content="https://talhabinjaved.netlify.app/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script type="module" src="/app.js"></script>
</head>
<body>
<a class="skip" href="#work">Skip to the list of work</a>

<section class="stage" aria-label="My work, shown as satellites around the Earth">
  <div class="view" aria-hidden="true"></div>
  <div class="labels" aria-hidden="true"></div>

  <header class="top">
    <p class="name">Talha Javed<small>Senior full-stack and AI engineer</small></p>
    <nav aria-label="Site">
      <a href="#about">About</a>
      <a href="#work">List view</a>
      <a class="cta" href="mailto:talhajaved02@gmail.com">Email me</a>
    </nav>
  </header>

  <div class="intro">
    <h1>Everything I launched is still in orbit.</h1>
    <p>Drag to turn the Earth. Click a satellite to board it and see the work behind it.</p>
  </div>

  <nav class="legend" aria-label="Companies">
      {legend}</nav>

  <aside class="panel" id="panel" hidden aria-labelledby="panel-title">
    <button type="button" class="x" id="panel-close" aria-label="Close">Close</button>
    <div id="panel-body"></div>
    <div class="panel-nav"><button type="button" id="prev">Previous</button><button type="button" id="next">Next</button></div>
  </aside>
</section>

<main class="list" id="work">
  <h2>All the work, as a list</h2>
  <p class="lede">{n} products across {len(CO)} groups. This is the same content as the satellites, for when you just want to read.</p>
{lst}
  <section class="me" id="about">
    <h2>About me</h2>
    <p>I'm a senior full-stack and AI engineer with 7+ years of building and running production software end to end. Most of my recent work is real-time AI voice agents and the multi-tenant products around them.</p>
    <p>I work from Lahore, with clients in Qatar and the US. Before Origen I built APIs and React components for an automotive portal at Bayt in Dubai, and web interfaces at Techverx in Lahore. I studied computer science at FAST-NUCES.</p>
    <p class="contact"><a class="cta" href="mailto:talhajaved02@gmail.com">talhajaved02@gmail.com</a> <a href="https://www.linkedin.com/in/talhajaved02/">LinkedIn</a> <a href="{G}">GitHub</a></p>
  </section>
</main>
</body>
</html>
'''
pathlib.Path(__file__).resolve().parents[2].joinpath("site/index.html").write_text(page)
print("products", n)
