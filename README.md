# AI Learning

A course for someone who already chats with AI and wants to understand it: how models work, tokens and context, choosing a model, writing effective prompts, and using AI on real work with good judgment. The learner builds a portfolio along the way.

## Start learning

The app runs on its own. It needs no ChatGPT account or server. The hosted copy is at https://rocketpowerdae.github.io/ai-learning/. To give someone an offline copy instead, run `python3 scripts/portable.py` and send them the `AI-Learning-Mariah.html` file inside the ZIP. It opens in Chrome, Safari or Edge on a computer. Lessons, practice data, fonts and downloads are all inside that one file. Progress saves in the browser, tied to the site address or to where the file sits, so moving or renaming the file can hide it. Download a backup from the M menu now and then. Start with the first lesson or open Jobs to prepare an application immediately.

The lessons and the workbook use the same names: Week 1–8, Lessons 1–3.

## Ways to practice

The key terms from each Learn section also appear in the Glossary. The Setup page (the sliders icon) has three switches:

- **Sample replies.** A pre-written AI exchange with planted mistakes to find. No account needed. On by default.
- **Open in my assistant.** Opens the lesson prompt in the learner’s own ChatGPT or Claude in a new tab. Works with a free account. On by default.
- **Chat here with ChatGPT Plus.** Back-and-forth inside the lesson on the learner’s own Plus or Pro plan, through OpenAI’s Sign in with ChatGPT. Off by default and marked Beta.

In-app chat is not available on the hosted site. It needs the offline copy and the helper in `plus-chat/plus_chat.py`, because the sign-in must return to a program on the learner’s own computer at `http://127.0.0.1:1455`. Start it by double-clicking `Start Plus Chat.command`, which needs Python 3.8 or later (macOS offers to install it with the developer tools). The helper keeps the sign-in in `~/.ai-learning-mariah`, outside the browser, and only accepts requests from the app’s own page. It verifies the sign-in token’s signature and issuer, trusts only the permissions OpenAI’s token response grants, and keeps a separate registration for each ChatGPT account. A returning sign-in must come back as the same account, and switching accounts is an explicit choice in Setup. Disconnecting waits for any renewal in progress, removes the saved sign-in and clears the in-app chats. Saved chats are tied to the sign-in that wrote them and are never sent under a different one. The launcher is for macOS. On Windows, run `python plus-chat\\plus_chat.py` from the folder. It was tested against a local stand-in for OpenAI’s servers and has not yet been tried with a real Plus account.

The eight weeks are How AI works, Tokens and context, Models, Prompt fundamentals, Advanced prompting, AI on real work, Judgment and fluency, and Portfolio and applications. Each of the 24 lessons has a Learn section, three steps, a practice prompt, a sample reply with planted mistakes, a knowledge check and a reflection. Every lesson works without an AI account.

The Portfolio holds five pieces. The AI field guide is filled in across Weeks 1 to 7 (how AI works, token habits, model choices, reusable prompts, one improved prompt, responsible-use rules). Week 6 produces the simulated analyst memo, project plan and marketing campaign from the fictional flights and workshop data in Practice. The event story is the learner’s real experience. Each piece exports as editable RTF or prints to PDF.

Use the moon or sun button in the header to switch between the light and dark palettes. The browser remembers the choice independently of lesson progress. On smaller screens, shortcuts to prompts, the coach, the notebook and course files appear just below the featured lesson.

## Privacy and sharing

- This static app stores progress, bookmarks, notes, portfolio drafts and jobs in the current browser. No API keys, server accounts, external analytics or automatic AI requests are required.
- Open the M menu to export a private JSON backup or import it on a different device. Anyone using the same browser profile can see the data. Clearing browser data may remove it.
- ChatGPT and Claude are optional and open in their own tab. The lesson prompt is passed along in the link, so it contains no personal details. Review the prompt and paste only safe information. This repository is public. The Word templates carry placeholders in place of a name or employer. Never commit a backup, notes or anything a learner has written.
- The job cards are examples from December 15, 2026. Verify current openings, location eligibility and travel directly with the employer.

## Hosted site

The `gh-pages` branch holds the site that GitHub Pages serves. To update it, run `python3 scripts/pages.py <folder> https://rocketpowerdae.github.io/ai-learning/` and push the contents of that folder to `gh-pages`. The script copies `dist/` and adds the link-preview image and tags. The page asks search engines not to list it, but anyone with the address can open it.

## Run locally

Open `dist/index.html` in a modern browser. For a stable local origin, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` from the project root and open [localhost](http://localhost:8000). No package installation or build is needed.

## Check and export

Run `node scripts/check.mjs` with Node 18 or later. To generate the portable app, run `python3 scripts/portable.py` with Python 3.9 or later. Extract the generated ZIP and open the single HTML file in a desktop browser. The ZIP also holds the optional Plus chat helper, its launcher and a short read-me. The export includes the learning materials and starts with no user data. External AI assistants and job listings still require internet access.

## Maintain the app

Edit the lessons in `dist/course.js`. In a lesson’s `sample`, a plain string is a line that holds up and a `[text, why]` pair is a planted problem with its explanation. The main navigation and storage are in `dist/app.js`, with each practice or portfolio module in its matching JS and CSS files. Keep the numeric lesson order stable or migrate saved progress when changing the course. The optional workbook and Word templates are in `dist/downloads/`. The lesson text is generated into `dist/course.js`, and `scripts/check.mjs` confirms that every lesson is complete and each glossary term is defined once. The site uses self-hosted DM Sans and Fraunces fonts with their licenses in `dist/assets/`.
