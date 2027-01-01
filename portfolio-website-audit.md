# Portfolio Website Audit

**Site:** https://s1kopath.github.io
**Date:** 29 December 2026
**Viewpoint:** a business owner or founder deciding whether to trust one person with a software budget

## How this was tested

| Area | What was done |
|---|---|
| Pages | Home, `/projects`, `/prototypes`, the 404 page and the CV (PDF). The three main pages matched the repository exactly. |
| Screens | Full scroll-through at 1440 and 390 px wide. First screen and overflow check at 320, 768, 1024 and 1920 px. |
| Interactions | Hero button, mascot, project filter links (`/projects#erp`), opening and closing a project by keyboard, and a no-JavaScript check on `/projects`. |
| Links | Every outbound link on the site, plus four addresses from the CV. 18 linked project sites were opened and looked at. |
| Accessibility and speed | axe scans of the three main pages; one mobile Lighthouse run on the homepage. |

**Not verified**

- No WhatsApp message, email or Telegram message was sent, so delivery and the "24 hours" reply promise are untested.
- LinkedIn blocks automated visits, so that profile was not reviewed.
- Analytics data was not available. Statements about visitor behaviour are professional judgement, not measurements.
- Testing used Chromium with phone emulation, not real devices, Safari or a screen reader.
- Section 4 of the brief (comparison with strong consultant portfolios) uses general professional standards. No specific competitor sites were reviewed.
- Project roles and facts are taken from the site and CV. They were not independently confirmed.
- AI experience (issue 22) was described by you after the audit. It is not visible on the site and was not checked.

---

## 1. Executive Summary

The site looks good, loads fast and opens with a clear, client-focused message. **The hero promises a business partner, but the rest of the page mostly proves a Laravel developer.** That gap is the main problem.

**Strengths**

- A plain-language headline about the client's business, not about code.
- Polished, distinctive and technically solid design.
- Honest statements of role on the three featured projects.
- A clear explanation of how work starts and the ways to hire.

**Weaknesses**

- Featured projects say what was built, but not what problem it solved or what changed for the business.
- There is no client voice anywhere: no testimonial, reference or named contact.
- Planning, requirements and project management, the core of the intended positioning, are barely shown.
- The contact section offers channels but no guidance. On a phone it sits about 14 screens down, with no navigation to reach it.
- Several linked projects now show something different from their description.

**Biggest opportunities**

1. Turn the three featured projects into real case studies.
2. Collect two or three genuine client or manager quotes.
3. Make contact easy to reach and easy to start.
4. Show how you plan a product, not only which tools you use.

None of this needs another redesign. It is mainly content, evidence and structure.

---

## 2. Overall Assessment

| Category | Score | Why |
|---|---:|---|
| Brand positioning | **6/10** | The hero positions you well. Page titles, the job title, the logo strip and the About section then return to "senior Laravel developer". |
| Business messaging | **5/10** | Hero and service text are clear. Project text describes features, and no project states a business problem or result. |
| Visual design | **8/10** | Consistent type, colour and spacing, a strong portrait and a memorable identity. Playful elements compete with the serious message in places. |
| User experience | **6/10** | Fast, accessible and responsive. However, the page is long, has no navigation, and `/projects` hides all explanation behind a click. |
| Trust and credibility | **4/10** | Real projects, employers and a photo help. There are no testimonials, the project context is unclear, and the web address and CV weaken the impression. |
| Portfolio presentation | **5/10** | Good range and three clear role statements. The other 21 projects are thin, and only one of them states your role. |
| Conversion potential | **4/10** | Good button wording and low-pressure options. There is no form, no guidance on what to send, and little contact access mid-page. |
| **Average** | **5.4/10** | A strong shell that needs stronger evidence and a clearer path to contact. |

### First impression: the 5 to 10 second test

| Question | Answer |
|---|---|
| Is it clear what you do? | **Yes.** Custom business software, with examples. |
| Is the value understandable? | **Mostly.** "Fits how your business works" is clear, but the visitor is not told what improves. |
| Business value or technical skill? | **Business first**, then a strip of 18 technology logos directly below. |
| Different from ordinary developers? | **Partly.** "Work out what to build" is the real differentiator, but nothing later proves it. |
| Is there a clear reason to choose you? | **Not yet.** |

### Against strong consultant and technology-partner portfolios

| They usually show | This site |
|---|---|
| A specific promise to a specific client | Present in the hero |
| Two to four deep case studies | Three short project summaries |
| A way of working, with deliverables | Three brief steps, no deliverables |
| Named client voices | Missing |
| A clear first step and what happens next | Partly present |
| An opinion about how good software gets planned | Missing |

Your realistic advantage is the combination of **planning and hands-on delivery** across commerce, internal systems and SaaS. A pure project manager cannot build it, and a pure developer may not question the requirements. The site should say and prove exactly that.

---

## 3. What's Already Working

Keep these:

- **The headline.** "Software that fits how your business works." is short, clear and about the client.
- **"Work out what to build."** The strongest positioning phrase on the site. Use it more.
- **The hero buttons.** "Discuss your project" and "See selected work" suit two levels of readiness.
- **The portrait.** Professional, human and confident.
- **Service cards linked to filtered projects.** A visitor can go straight from "ERP" to ERP work.
- **Honest role statements.** "I built the whole project alone" and "Lead developer, with two juniors" are credible because they are specific.
- **Honest labels.** "Screens from the public demo, with sample farms and prices" builds trust.
- **"How a project starts" and "Ways to hire me."** These answer real buying questions.
- **The time-zone answer** with live clocks, useful for international clients.
- **The Dhaka skyline.** A distinctive, personal identity.
- **The technical base:**
  - Lighthouse mobile: performance 99, best practices 100, SEO 100. Largest content appeared at 2.1 s.
  - axe found no violations on the three main pages with animations off. Lighthouse gave accessibility 96, flagging text caught in mid-fade.
  - No sideways overflow at 320 to 1920 px.
  - Projects open and close by keyboard, and all 24 stay visible without JavaScript.

---

## 4. Issues & Improvement Opportunities

Issues marked **(preference)** are design judgements. The rest are supported by what was observed.

### Critical

#### 1. Featured projects are not case studies
- **Location:** Home, "Featured Projects"
- **Observation:** Each project has a short description, your role, features and technologies. Text such as "Azure single sign-on and MinIO file storage" takes the space where a business reason should be.
- **Problem:** No project states the original problem, the key decisions or what improved.
- **Business impact:** A client sees that you can build, but not that you understood a business. This is the exact claim the site needs to prove.
- **Recommendation:** Write a page for each of the three projects using the structure in section 5. Keep the current cards as summaries that link to them.
- **Priority:** Critical
- **Effort:** Large

#### 2. No client or colleague vouches for you
- **Location:** Whole site
- **Observation:** There are no testimonials, recommendations or named references.
- **Problem:** Every positive statement comes from you.
- **Business impact:** For someone about to spend serious money, this is probably the largest missing trust signal.
- **Recommendation:** Ask two or three people from the featured projects, or managers and colleagues, for a short quote with name, role and permission. Place each beside the related project. Until then, leave the space out. Do not use anonymous or placeholder quotes.
- **Priority:** Critical
- **Effort:** Medium

#### 3. The inquiry step gives no guidance
- **Location:** Contact section on all three main pages; WhatsApp and email links
- **Observation:** The section has a headline, WhatsApp, a Gmail address, LinkedIn, Telegram and GitHub. It has no supporting text or form. The email link sets only a subject, and WhatsApp only a generic greeting.
- **Problem:** The visitor must decide what to write, and is not told what happens next.
- **Business impact:** Interested but unsure visitors may leave. Those who write may send messages too vague to qualify.
- **Recommendation:** Add a short form: name, email or WhatsApp, what you want to build or fix, preferred start, and an optional budget range. State what happens after sending. Keep WhatsApp and email as alternatives. The site is static, so the form needs an external form service or small backend.
- **Priority:** Critical
- **Effort:** Medium

### High

#### 4. No navigation, and contact is far away
- **Location:** All pages, most clearly Home
- **Observation:** There is no menu on any page. Home is about 11 screens long on desktop and 15.5 on a phone. Contact starts at about screen 10 and screen 14. After the hero, the first visible contact button in the page itself is in "Ways to hire me", at about screen 7 on desktop and 8 on a phone.
- **Problem:** Visitors cannot see what the site contains or jump to it. The mascot is the only constant route to contact, and it can be dismissed permanently.
- **Business impact:** A client convinced by a project has to hunt for the next step.
- **Recommendation:** Add a slim bar with your name as plain text, Work, Services, About and a "Discuss your project" button. The redesign left the header out on purpose, so this reopens that decision. The minimum alternative is a persistent contact button plus a contact link after Featured Projects.
- **Priority:** High
- **Effort:** Small to Medium

#### 5. The positioning changes after the hero
- **Location:** Page title, search description, share card, technology strip, About, FAQ, GitHub bio
- **Observation:** The browser title is "SaaS, E-commerce & ERP Developer". The description starts "I'm a senior Laravel and Vue.js developer". About says "19 run on Laravel and 15 use MySQL". One of the four FAQs is only about Laravel.
- **Problem:** Search results and shared links introduce a developer. The page introduces a partner.
- **Business impact:** Clients may compare you on hourly developer rates, or assume you only suit technical buyers.
- **Recommendation:** Use one description everywhere: *product-minded technical lead who plans and delivers business software*. Mention Laravel as a detail, not as the identity.
- **Priority:** High
- **Effort:** Small

#### 6. Planning and leadership are claimed but not shown
- **Location:** Services, process, About
- **Observation:** The hero promises to work out what to build and plan it. The services are three product types. Technical project management does not appear anywhere on the site.
- **Problem:** Your main differentiator has no service, no example and no deliverable.
- **Business impact:** Clients who need someone to lead a project will not realise you offer it.
- **Recommendation:** Add "Product planning and technical leadership" as a service. Name what a client receives, for example a scope document, feature priorities, user flows and a delivery plan. Show one cleaned-up real example if permission allows. List only what you actually deliver.
- **Priority:** High
- **Effort:** Medium

#### 7. Project context and ownership are unclear
- **Location:** Home and `/projects`
- **Observation:** Five live links use `qtecsolution` addresses, and another project is named Qtec Marketplace. Qtec is your current employer and Nagadhat a former one. The site never says which projects were employment and which were direct clients. Only 4 of 24 projects state your role.
- **Problem:** "One of my past projects" can be read as "my own client".
- **Business impact:** A client who discovers the difference during checks may question everything else.
- **Recommendation:** Add one line per project: role, employer or direct client, team and period. Confirm that you may show each one. Being part of a company team is a strength when stated plainly.
- **Priority:** High
- **Effort:** Medium

#### 8. Your availability is unclear
- **Location:** "Ways to hire me" and About
- **Observation:** About shows a current role since May 2023. The site also offers fixed-price work, contracts, maintenance and full-time work.
- **Problem:** A client cannot tell whether you work evenings, part-time or full-time, alone or with a team behind you.
- **Business impact:** "Will this person have time for my project?" is a serious unanswered risk.
- **Recommendation:** State your real capacity, such as hours per week or next start date, and who else would be involved. First check that your employment terms allow the work.
- **Priority:** High
- **Effort:** Small

#### 9. Some linked projects contradict their descriptions
- **Location:** `/projects`, and Vidmology on Home
- **Observation:** On 29 December 2026:

| Project | The site says | The link shows |
|---|---|---|
| Plant Shop | Single-page store | "Plantify", selling iPhones and MacBooks |
| Dataghor | Subscription platform for datasets | A Bangla bookshop |
| HireMe | Career portal with job posts and résumés | "Team collaboration and task management platform" |
| Vidmology | General video learning platform | Recruitment training, access by invitation, newer design |
| AIContentPro | Writing and image tool | Works, with an "open source project" banner |
| Cumilla24 | Local news portal | A full-screen photo covered the page when captured |

- **Problem:** Clients who click to verify find a mismatch. You also do not control what these sites publish.
- **Business impact:** Verification should build trust. Here it creates doubt.
- **Recommendation:** Fix the descriptions or remove the links. Where a product has changed since your work, show dated screenshots and say so.
- **Priority:** High
- **Effort:** Small

#### 10. The CV works against the website
- **Location:** "Download CV" in About and in every footer
- **Observation:** The CV:
  - publishes a referee's mobile number and email address;
  - lists `nagadhat.com.bd`, which no longer resolves, and `timeq.io`, which timed out in one test;
  - links to the login page of the audit-firm system that the site calls private;
  - opens with "Committed to driving innovation and aligning technology with organisational goals";
  - includes student contests, basic skills lists and typing errors such as "Archived 1st price".
- **Problem:** It is a generic job application, and it exposes another person's contact details.
- **Business impact:** A careful client may open it and see a junior job seeker.
- **Recommendation:** Remove the referee's details now. For clients, replace the CV with a one-page capability profile. Keep a corrected CV for employers.
- **Priority:** High
- **Effort:** Small to Medium

#### 11. The web address looks unprofessional
- **Location:** `s1kopath.github.io`, the GitHub username and the Gmail address
- **Observation:** The address is a gaming-style handle that can be read as "psychopath". Contact uses a personal Gmail account.
- **Problem:** This is the first thing seen in a proposal, message or search result.
- **Business impact:** It undermines the calm, professional impression of the page.
- **Recommendation:** Buy a domain based on your name and use an address on it. Redirect the old address and update canonical links, the sitemap and share tags.
- **Priority:** High
- **Effort:** Small

#### 22. Your AI experience is almost invisible
- **Location:** Whole site, most clearly services and Featured Projects
- **Observation:** You report working on AI chat, AI features in online stores, and custom AI agents, using Claude, Gemini and other services. The site shows one brief AIContentPro card, and its live demo carries an "open source project" banner. No service, featured project or question mentions AI.
- **Problem:** A relevant and current capability is missing from the offer.
- **Business impact:** Clients who want AI in their store, support or internal tools will not know you can help.
- **Recommendation:** Add AI as a service described by the job it does. The client projects cannot be shown yet, so do not name or hint at them. For public proof, build a small demo of your own, such as a store assistant using sample products, and label it as a demo. Do not add "AI" to the headline or list model names as proof: many developers now make that claim, so something a visitor can try is what will set you apart.
- **Priority:** High
- **Effort:** Small for the service text, Medium for the demo

### Medium

#### 12. `/projects` puts the interaction before the information
- **Location:** `/projects`
- **Observation:** 24 tilted cards hang on strings, showing only a small screenshot and a name. The introduction explains how to pull a card down. Category, description, role and technology appear only after opening it.
- **Problem:** Visitors cannot scan for a similar project. Opening each one takes effort.
- **Business impact:** Your range is hidden, and the novelty may signal "creative developer" more than "business partner".
- **Recommendation:** Always show a one-line description and category. Lead with the strongest 8 to 10 projects and move the rest to a plain archive list. Whether to keep the string is a **(preference)**; the hidden information is the real problem.
- **Priority:** Medium
- **Effort:** Medium

#### 13. The technology strip takes the best space after the hero
- **Location:** Home, bottom of the hero, and "Tools I use"
- **Observation:** 18 logos scroll past in the first screen. Many appear again later in four more moving rows.
- **Problem:** Most business visitors do not know what Inertia.js or Redis means.
- **Business impact:** It moves attention from the client's problem to your tools.
- **Recommendation:** Replace the strip with short proof, such as project types, named organisations you may mention, or a quote. Keep one still, shorter tools list in About.
- **Priority:** Medium
- **Effort:** Small

#### 14. "Ideas into revenue" is an unsupported promise
- **Location:** Hero note
- **Observation:** The note implies financial results. Nothing on the site shows revenue impact.
- **Problem:** It is the most generic phrase in an otherwise careful hero.
- **Business impact:** Experienced buyers discount such claims.
- **Recommendation:** Use a provable line, such as "Planned before it's built".
- **Priority:** Medium
- **Effort:** Small

#### 15. Questions clients ask are missing
- **Location:** "Common questions" and "How a project starts"
- **Observation:** The cost answer is "It depends on the scope". Nothing covers code ownership, payment stages, changes, confidentiality, progress updates, typical timelines or support after launch.
- **Problem:** These are the main worries when hiring a remote individual.
- **Business impact:** Unanswered risk delays or prevents contact, and unsuitable inquiries are not filtered.
- **Recommendation:** Answer them briefly. If you are comfortable, add a minimum project size or explain what drives the price. Decide the real policies first.
- **Priority:** Medium
- **Effort:** Small to Medium

#### 16. The About section is a career timeline
- **Location:** Home, "Building web products since 2021"
- **Observation:** It begins "I started as an intern" and gives large cards to three jobs, then education and tools.
- **Problem:** It explains your history, not how you think or why that helps a client. The intern role gets similar attention to stronger evidence.
- **Business impact:** It lowers perceived seniority just before the contact section.
- **Recommendation:** Lead with how you work with businesses. Reduce the timeline to compact lines and remove the internship from the main view.
- **Priority:** Medium
- **Effort:** Small

#### 17. The mascot competes with the message
- **Location:** Home, bottom right
- **Observation:** Its greeting covers part of the portrait on a phone, including the "Replies within 24 hours" note. It then covers small areas of content while scrolling. It answers three questions already answered on the page. A second cartoon runs through the process section.
- **Problem:** It adds movement without adding new information, and "Ask me" can suggest live chat.
- **Business impact:** Some visitors will find it charming, others less serious. The cover-up on phones is a real defect; the character itself is a **(preference)**.
- **Recommendation:** Do not open the greeting automatically on phones. If you add a persistent contact button, give it that corner. Keep the character for the 404 page or process section.
- **Priority:** Medium
- **Effort:** Small

#### 18. Featured project choice misses part of your range
- **Location:** Home, Featured Projects and services
- **Observation:** Learning platforms, POS and mobile apps are part of your stated experience. On the site they appear as a brief Vidmology card, a mention of POS APIs and "mobile APIs".
- **Problem:** Visitors cannot tell whether you deliver complete mobile apps or learning platforms.
- **Business impact:** Relevant clients may assume you do not.
- **Recommendation:** Name these capabilities only where a project proves them. State clearly whether mobile apps are built by you, by a team or through a partner.
- **Priority:** Medium
- **Effort:** Medium

#### 19. The Nagadhat evidence may not show your work
- **Location:** Home, Nagadhat (Promise Mart)
- **Observation:** You left in April 2023. The screenshot is dated December 2026 and shows a renamed store. Your listed job title was "Full Stack Web Developer", while the project says "Lead developer".
- **Problem:** A visitor cannot tell what you built and what changed later.
- **Business impact:** It weakens one of your strongest examples during a check.
- **Recommendation:** Add the period and what you built, explain the name change, and state how the lead role related to your job title.
- **Priority:** Medium
- **Effort:** Small

### Low

#### 20. Practice projects are linked from every footer
- **Location:** `/prototypes`, "Smaller experiments"
- **Observation:** A command-line C++ game store, a quiz and a grocery list sit below two stronger product demos.
- **Problem:** They look like student exercises.
- **Business impact:** They lower perceived seniority for anyone who finds them.
- **Recommendation:** Keep Field Inspector and CNG LGABE, and explain the problem each explores. Leave the experiments on GitHub.
- **Priority:** Low
- **Effort:** Small

#### 21. Small wording and consistency problems
- **Location:** Various
- **Observation:**
  - "Replies within 24 hours" in one place, "usually reply" in another.
  - "Ask me" is used for both the mascot and a contact link.
  - "Contact" as a small label does not add meaning.
  - "Visit site" does not say whether the visitor will see a demo or a live business.
  - The previous projects page remains as a large comment in the source of `projects.html`.
- **Problem:** Small inconsistencies in promises and labels.
- **Business impact:** Minor on its own.
- **Recommendation:** Promise only the reply time you can always keep. Use "Open demo" or "Visit live site". Remove the old comment.
- **Priority:** Low
- **Effort:** Small

---

## 5. Recommended Content & Copywriting

Text in `[brackets]` needs a real fact from you. Do not publish it unfilled.

### Main tagline
> **I plan and deliver software for growing businesses.**

For LinkedIn, GitHub and proposals:
> Product-minded technical lead. I turn business requirements into working software.

### Hero headline
**Recommended: keep the current one.** It is better than most alternatives.

> Software that fits how your business works.

Worth testing later:
- "From business idea to working software."
- "Know what to build. Then get it built."

### Supporting description
> I'm Md. Asaduzzaman, a technical lead who works with business owners and founders. I help you decide what to build, plan it clearly and see it through to launch, from online stores to the systems that run your daily operations.

**Hero notes:** "Planned before it's built" and "Replies within 24 hours".

### CTA wording

| Place | Current | Suggested |
|---|---|---|
| Hero, main | Discuss your project | Keep |
| Hero, second | See selected work | See how I've helped businesses, once case studies exist. Until then, keep. |
| After featured projects | None | Planning something similar? Tell me about it |
| Ways to hire | Ask me | Help me choose |
| Form button | None | Send project details |
| Project links | Visit site | Open demo / Visit live site |

### Page title and search description
> **Md. Asaduzzaman | Business Software Planning & Development**
>
> I help business owners and founders plan and build online stores, SaaS products and internal business systems, from first requirements to launch.

### Services or capabilities
**Heading:** What I can help you with

1. **Plan a new product.** You have an idea or a problem, but no clear scope. We define the users, the essential features and a realistic first version.
2. **Sell or take bookings online.** Online stores, marketplaces and booking platforms, with payments and the tools your staff need to manage them.
3. **Replace spreadsheets and paperwork.** Systems for stock, billing, approvals and reporting, built around how your team already works.
4. **Launch a subscription product.** Accounts, plans, dashboards and administration for SaaS and learning platforms.
5. **Improve a system you already have.** Fixes, upgrades and new features for existing software, especially systems built with Laravel.
6. **Put AI to work in your business.** Chat assistants that answer customer questions, AI features inside your online store, and custom agents that take on repetitive tasks. We start with the task that costs you time, and check that AI is the right tool for it.

*You confirmed service 6 is mostly correct. Check each part before publishing, and keep only what you have delivered.*

### About section
**Heading:** I connect the business side and the technical side

> Software projects often go wrong before anyone writes code. The problem is unclear, the scope keeps growing, or the developers never hear how the business really works.
>
> I work on both sides. I talk through your process, turn it into a clear plan, and then build it myself or lead the developers who do.
>
> Since 2021 I have worked on online marketplaces, booking platforms, inventory systems and internal tools, including a job management system for an audit firm and a cattle marketplace inside the bKash app.

**Compact facts:** Senior Software Engineer at Qtec Solution Limited since 2023 · MSc in Computer Science · Based in Dhaka, working remotely · Available: `[real capacity and next start date]`

### Case study structure

1. **Summary:** what it is, who it was for, your role, team and period.
2. **The situation:** how things worked before and what was difficult.
3. **The people:** who uses it and what each group needs.
4. **My responsibility:** what you decided, planned, built and led, and what others did.
5. **Key decisions:** two or three, with the reason and trade-off.
6. **The solution:** screenshots following a real task.
7. **What changed:** confirmed results, or an honest operational description.
8. **Client quote**, if you have one.
9. **Technology:** one line at the end.
10. **Next step:** "Planning something similar?"

### Project descriptions

**bKash Cattle Market**
> **Browsing and booking cattle without leaving the bKash app**
>
> Customers can compare animals by farm, weight, size and price, then book or buy with bKash. I built the whole application and supported the bKash team during deployment.

*Collect:* why bKash wanted it, launch period, usage, the hardest constraint, whether it was delivered through an employer.

**Nagadhat (Promise Mart)**
> **One platform for customers, merchants, agents and affiliates**
>
> An online marketplace where each group works in its own panel, connected to the outlet sales system and mobile app. I planned the features and architecture and led two junior developers.

*Collect:* your exact period and scope, what the business used before, number of merchants or outlets if it may be shared, the most difficult rule in the affiliate system.

**Ahmed Mashuque & Co. ERP**
> **Daily work of an audit firm, in one system**
>
> Staff register jobs, record time, submit bills, request approvals and follow delivery dates in one place. As lead developer, I was responsible for planning and architecture.

*Collect:* how this was handled before, number of users, which process improved most, a quote from the firm, permission to use its name and screenshots.

**AI work (client projects cannot be shown yet)**

Use this near the AI service:
> I have worked on AI chat, AI features for online stores and custom AI agents. Those client projects are not public yet, but I'm happy to talk through how I would approach yours.

For your own demo, once it exists:
> **Store assistant (demo)**
>
> Ask about a product in plain language and get an answer from the store's own catalogue. I built this demo with sample products to show how an assistant could work in a real shop.

*Later:* when a client gives permission, replace the demo with a case study using the structure above.

### Process
1. **Tell me the problem.** A few sentences are enough. I reply within 24 hours with questions or a suggested call.
2. **Agree on the plan.** You receive the scope, timeline and price in writing before work starts.
3. **See it grow.** You review working versions `[every week / every two weeks]` and can adjust priorities.
4. **Launch with support.** I handle the launch and handover, followed by `[support period]`.

### Contact section
**Heading:** Tell me what you want to build or fix.

> You don't need a finished specification. Tell me what your business does, what is not working and when you need it. I will reply within 24 hours with questions, an honest first opinion and a suggested next step.

**Form:** Name · Email or WhatsApp · What do you want to build or improve? · When would you like to start? · Budget range (optional)

**Under the button:** No obligation. Your details are used only to answer you.

**WhatsApp starter message:**
> Hi Asaduzzaman, I'd like to discuss a project. My business is: … I need help with: … I'd like to start: …

### FAQs to add
Answer only with policies you will really follow.
- Who owns the code and accounts?
- How are payments divided?
- What happens if the requirements change?
- How will I follow progress?
- Can you sign a confidentiality agreement?
- What happens after launch?
- Will you do the work yourself or involve others?
- Can you add AI to my existing system?
- What happens to my data when AI is used, and what does it cost to run?

---

## 6. Recommended Website Structure

### Homepage

| Order | Section | Change |
|---:|---|---|
| 0 | Slim navigation with contact button | **Add** |
| 1 | Hero | Keep, with small text edits |
| 2 | Proof strip: quotes, named work or project types | **Replace** the logo strip |
| 3 | What I can help you with | **Rewrite** around client needs and add planning |
| 4 | Three featured case studies | **Strengthen** and link to full pages |
| 5 | Contact prompt | **Add** |
| 6 | How a project works | Keep and add deliverables |
| 7 | About and way of working | **Rewrite** and shorten |
| 8 | Ways to work together | Keep and shorten |
| 9 | Common questions | **Expand** with risk questions |
| 10 | Contact with form | **Extend** |

Remove "More projects" from Home; `/projects` already covers it. Move education and tools to a compact part of About.

### Other pages

| Page | Purpose |
|---|---|
| `/work/bkash-cattle-market`, `/work/nagadhat`, `/work/audit-firm-erp` | **Add** full case studies |
| `/projects` | **Simplify:** 8 to 10 described projects, then an archive list |
| `/prototypes` | **Reduce** to the two product concepts, or merge into `/projects` |
| Client profile (PDF) | **Replace** the public CV for clients |

A separate services or About page is not needed yet. Consider a page per service later, once each has its own proof.

---

## 7. Prioritized Action Plan

### Phase 1: High-impact improvements
1. Remove the referee's details from the CV and fix its links. *(10)*
2. Correct or remove mismatched project links. *(9)*
3. Add navigation or a persistent contact button, and a contact prompt after the projects. *(4)*
4. Improve the contact text and starter messages, then add the form. *(3)*
5. Align the title, description, share card and profile bios. *(5)*
6. Ask for testimonials now, because replies take time. *(2)*
7. Register a domain and professional email. *(11)*

### Phase 2: Content and positioning improvements
1. Collect project facts and permissions.
2. Write the three case studies. *(1, 19)*
3. State role, context and period on every project shown. *(7)*
4. Add the planning and leadership service. *(6)*
   Add the AI service at the same time, without naming client projects. *(22)*
5. Rewrite About and state availability. *(8, 16)*
6. Expand the FAQs with real policies. *(15)*

### Phase 3: UX and visual refinements
1. Replace the technology strip and the "Ideas into revenue" note. *(13, 14)*
2. Make `/projects` easy to scan. *(12)*
3. Stop the mascot covering content on phones. *(17)*
4. Shorten the homepage as described in section 6.
5. Fix labels and small inconsistencies. *(21)*

### Phase 4: Additional enhancements
1. Prune the prototypes page. *(20)*
2. Add proof for learning platforms, POS and mobile work. *(18)*
   Build a small public AI demo with sample data. *(22)*
3. Publish one or two practical articles for business owners, such as "What to prepare before asking for a software quote".
4. Offer a call-booking link, if you want calls as a first step.
5. Review contact clicks and form submissions monthly. GoatCounter click tracking is already installed.

### Information only you can provide
- [ ] Employer or direct client, period and team for each project
- [ ] Permission to show names, screenshots and roles
- [ ] The problem before each featured project, and any confirmed result
- [ ] Two or three quotes with name, role and consent
- [ ] Real availability, and whether your employment allows outside work
- [ ] Preferred project types and a minimum size, if any
- [ ] Policies on payment, ownership, changes and support
- [ ] What you personally deliver in mobile, POS and learning projects
- [ ] When each AI project may be shown, and what your part was

---

## 8. Final Strategic Recommendations

1. **Prove the promise already in the hero.** "Work out what to build" is the right position. Three honest case studies will do more than any visual change.
2. **Let someone else vouch for you.** Two real, named quotes would be the strongest trust improvement.
3. **Make the first step small and clear.** Keep contact always within reach and tell people what to write and what happens next.
4. **Be open about context and availability.** Say what was employment, what was teamwork and how much time you have.
5. **Remove doubts before adding features.** Fix the CV, the mismatched links and the web address first.
6. **Sell planning and leadership, not only building.** This is what separates a technology partner from a developer.
7. **Keep the design.** Its quality is already an advantage. Reduce the playful parts only where they hide information or cover content.

**If you do only three things:** publish one complete case study, add one real testimonial, and put a guided contact form within one click of every page.
