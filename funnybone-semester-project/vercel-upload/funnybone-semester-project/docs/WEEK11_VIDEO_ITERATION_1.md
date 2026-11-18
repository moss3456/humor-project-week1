# Week 11: Video and Vercel URL Iteration 1

## Verified starting point (November 16, 2026)

- Public production alias: https://funnybone-semester-project-peach.vercel.app
- Immutable deployment URL currently behind that alias:
  https://funnybone-semester-project-bmer5ec10-moss3456.vercel.app
- Vercel status: Ready (production deployment created November 16, 2026 at 3:17 PM ET)
- Public homepage, Favorites route, and login page are reachable without Vercel Authentication.
- The login page shows Google login and email login options.
- Automated checks: 46/46 tests passed, TypeScript passed, and the production build passed.

Important: the immutable deployment is deployment-specific, but Vercel reports no Git source for it.
The application directory is also not tracked as its own Git repository. Resolve the repository/commit
linkage before recording if the instructor interprets "commit-specific" literally.

## Persona and goal (ready to submit)

Jordan is a college student who saves many AI-generated captions for group chats and social posts.
Jordan wants to quickly find the right caption for a specific occasion instead of scrolling through one
long, unorganized Favorites list.

## Recommended 3-5 minute walkthrough

Use a signed-in test account. Before recording, make sure the account has at least three saved captions,
including one that is not already in the collection used in the demo. Also make sure at least one public
caption is available to vote on.

### 0:00-0:35 — Beginning: persona, goal, and problem

Narration:

> This is Jordan, a college student who uses Funnybone to discover AI-generated captions for group chats
> and social posts. Jordan saves a lot of captions, but a single Favorites list becomes hard to scan when
> they need something for a specific occasion. Today Jordan wants to find and organize a caption for a
> group chat.

Show the signed-in homepage or Top 100 page. Keep browser zoom at 100% and hide unrelated tabs or
notifications.

### 0:35-1:20 — Explore AI-generated media and vote

1. Open a Top 100 time range containing captions.
2. Read one caption briefly from Jordan's perspective.
3. Upvote it and point out the visible vote-state change.
4. Save the same caption if that control is available there; otherwise save a prepared caption from its
   caption page.

Narration:

> Jordan explores captions generated for community images and upvotes the one that best fits the group
> chat. The vote records Jordan's preference and helps surface stronger captions. Jordan also saves it for
> later, but saving is only useful if it can be found again.

If Top 100 is empty, do not record an empty page. First generate or open a caption, make it public, and
verify that the intended voting flow is populated.

### 1:20-2:55 — Demonstrate the Collections improvement

1. Open Favorites.
2. Briefly show that All favorites contains captions for different uses.
3. On the newly saved caption, open **Organize**.
4. Choose **Create new collection**.
5. Name the collection `Group Chat`.
6. Show that the caption is automatically added to the new collection and that the collection is selected.
7. Switch between **All favorites** and **Group Chat** to demonstrate filtering.
8. If time permits, add a second caption through Organize and show the count update.

Narration:

> The meaningful improvement is Collections. Before this change, Jordan had to scan one growing list of
> saved captions. Now Jordan can organize this caption without leaving the caption's Organize menu. Creating
> “Group Chat” also adds the current caption automatically, so the user does not have to create a folder and
> then repeat the organize step. The collection filter narrows Favorites to the captions relevant to this
> occasion. Captions can belong to more than one collection, so this organization does not force Jordan into
> a single category.

### 2:55-3:35 — Accurately connect prior PM feedback

Narration:

> My PM, Elad Tisch, approved the Collections direction and said the feature and idea looked good. He did
> not report a specific problem in the first iteration. I therefore kept the core Collections workflow and
> made a proactive second-pass improvement: fewer steps when creating a collection from a caption, plus
> clearer dialog and empty-state wording to reduce confusion.

Do not say that Elad requested the automatic-add behavior or specific wording changes. That was not part of
the feedback received.

### 3:35-4:05 — End: outcome and limitation

Narration:

> Jordan can now discover and vote on an AI-generated caption, save it, and retrieve it by occasion instead
> of searching an unstructured list. This iteration focuses on manual Collections; automatic tagging and
> sharing an entire collection are not included yet. I would like feedback on whether the user goal and the
> value of the before-and-after comparison are clear.

Stop after the result is visible. A concise four-minute recording is better than filling all five minutes.

## Focused questions for Elad and the group

1. By the first 30 seconds, is Jordan's goal and the problem with a long Favorites list clear?
2. Does the Organize -> Create new collection example clearly show why Collections saves steps, or should I
   spend more time on the before-and-after explanation?
3. Is any transition between exploring/voting and organizing Favorites confusing or too fast?

Only two questions are required; submitting all three gives the reviewers useful options.

## Recording and submission checklist

- Sign in before recording, but do not show credentials, OAuth screens, email addresses, or secrets.
- Use realistic, classroom-safe images and captions.
- Prepare stable data before recording so no required page is empty.
- Record at 1080p when possible, keep text readable, and use 100% browser zoom.
- Keep the video between 3:00 and 5:00; aim for approximately 4:00.
- Use a clear beginning, middle, and end; pause after each visible state change.
- Mention any limitation that actually affects the demo.
- Upload to YouTube as **Unlisted**, not Private.
- Test the YouTube link in an incognito/private window without signing in.
- Submit the immutable Vercel deployment URL that matches the recording, not only the production alias.
- Test the Vercel URL in an incognito/private window and confirm the reviewer can reach the app and login.
- Do not redeploy after recording. If code must change, redeploy and record again so the links match.
- Submit the persona statement and at least two focused questions with the two URLs.

## Slack message to send when the video is ready

> Hi Elad — I have a reviewable first draft of my Funnybone user-persona walkthrough ready for Week 11.
> The video is 3-5 minutes and follows a frequent caption saver who explores/votes on an AI-generated
> caption, saves it, and uses the new Collections workflow to organize it by occasion.
>
> Unlisted YouTube video: [YOUTUBE URL]
> Matching Vercel deployment: https://funnybone-semester-project-bmer5ec10-moss3456.vercel.app
>
> I would especially appreciate your feedback on: (1) whether the persona's goal is clear in the first
> 30 seconds, (2) whether the Collections before-and-after example makes the user value clear, and (3)
> whether any transition or narration feels confusing or rushed. Thank you!

## English progress update (ready to paste before the feedback session)

> I prepared the first reviewable video iteration for Funnybone around a specific consumer persona: Jordan,
> a college student who saves many AI-generated captions for group chats and social posts and needs a faster
> way to retrieve them by occasion. The walkthrough explores and votes on an AI-generated caption, saves it,
> and demonstrates the PM-approved Collections improvement through a concrete before-and-after example.
> In the refined flow, Jordan can choose “Create new collection” directly from a caption's Organize menu,
> and the current caption is automatically added to the new collection, reducing extra steps and confusion.
>
> The matching production deployment is ready and publicly accessible. I re-ran the project checks on
> November 16: all 46 automated tests passed, TypeScript passed, and the Next.js production build completed
> successfully. My focused review questions are: Is the persona's goal clear in the first 30 seconds? Does
> the demonstration clearly communicate why Collections helps compared with one long Favorites list? Is any
> part of the narration or transition between voting, saving, and organizing confusing or too fast?

## Complete only after the real feedback session

Do not fill this section from assumptions.

- Reviewer(s) and date:
- Main feedback received:
- Effective moment(s), with timestamps when useful:
- Confusing moment(s), with timestamps when useful:
- Revision 1 for the next video, and how it responds to the feedback:
- Revision 2 for the next video, and how it responds to the feedback:
- Any application change needed to make the next demonstration clearer:

