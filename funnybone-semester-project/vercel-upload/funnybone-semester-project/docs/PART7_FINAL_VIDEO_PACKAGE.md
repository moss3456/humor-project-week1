# Funnybone Semester Project Part 7 Final Video Package

Prepared for the final 3–5 minute persona walkthrough. This package uses only the requirements in `cracked app.txt` and does not treat the separate consumer-facing app assignment as part of this submission.

## A. Rubric and full-credit conditions

| Rubric area | Points | Full-credit evidence in the submission |
| --- | ---: | --- |
| Persona, goal, and original problem | 10 | Introduce Jordan as a college student who saves AI-generated captions for group chats and social posts, explain the goal of quickly finding a caption for a specific occasion, and show why one long Favorites list fails that goal. |
| Concrete improvement to the user experience | 15 | Perform the same organizing task in an earlier deployment and the final deployment. Show the repeated one-caption-at-a-time steps in the earlier version, then batch-organize several unorganized captions and show the result in the final version. |
| Explanation of the upgrade and changes | 10 | Explain Collections, collection filters, Unorganized, one-step collection creation from a caption, batch organization, result confirmation, and Undo in user language. |
| Persona walkthrough and working demonstration | 30 | Stay in character as Jordan from the first sentence through the closing. Record the deployed app, narrate each user choice, and complete a realistic Favorites-to-Collection workflow. Do not use slides. |
| PM feedback and iteration | 15 | State only verified PM feedback and connect it to revisions without inventing requests. Five-round full credit requires genuine records for all five rounds; those records are not currently available. |
| Accessible 3–5 minute video | 10 | Use the student's real voice, upload to YouTube or Loom, set YouTube to Unlisted, keep the final cut between 3:00 and 5:00, and verify it in an Incognito window without signing in. |
| Working Vercel deployment | 10 | Submit the latest deployment-specific Vercel URL that exactly matches the version shown in the recording, and verify the reviewer can open it and complete the workflow. |

## B. Current project gap analysis

The working app and the core user-value story are strong enough for the demonstration. The remaining risks are delivery evidence, not a missing product feature.

- The final video has not yet been recorded and uploaded. The previous video is Unlisted and 3:44, but it predates the batch workflow and Undo.
- The latest final deployment-specific URL must be generated after the final commit.
- Only one broad piece of real PM feedback is verified. There is no evidence for five completed PM feedback rounds.
- The recording account needs stable demo data: one existing `Group Chat` collection and at least four unorganized saved captions.
- Both the earlier and final deployment tabs must be signed in before recording so no email address, OAuth screen, or credential appears.

## C. Code decision

No additional product feature is needed. The final app already supports:

- Creating, renaming, and deleting Collections.
- Adding or removing a saved caption from one or more Collections.
- Filtering Favorites by Collection.
- Creating a Collection from a caption and automatically adding that caption.
- Viewing Unorganized favorites.
- Selecting several unorganized captions and adding them to one Collection.
- Viewing the Collection after the batch action or undoing the action.

The only necessary code change is a delivery fix in `next.config.ts`: set the Next.js 16 `turbopack.root` to the app directory so the outer repository lockfile is not treated as the application root. This does not change Supabase, Google OAuth, Collections, or Vercel behavior.

Validation before the final commit:

- Automated tests: 52 passed, 0 failed.
- TypeScript: passed with `npx tsc --noEmit`.
- Next.js 16.2.12 production build: passed after running outside the Windows sandbox that blocked junction creation.

## D. Verified PM feedback record

The only PM feedback that can currently be stated as fact is:

> Elad said the Collections feature and idea were good and did not identify a specific problem.

The following claims must not appear in the video because they are unsupported:

- Elad requested automatic addition when creating a Collection from a caption.
- Elad requested different dialog or empty-state wording.
- Elad requested Unorganized, batch organization, or Undo.
- Five detailed PM feedback rounds were completed.

The accurate connection is that the broad positive response validated the Collections direction. The later reductions in steps, clearer wording, Unorganized filter, batch workflow, and Undo were proactive refinements to the validated user problem.

### Missing evidence needed for five-round full credit

For each of five rounds, provide the date, exact quote or reliable summary, version reviewed, and the revision made afterward. Slack messages, emails, screenshots, or contemporaneous notes are suitable. Git commits prove product iteration, but they do not prove that a PM requested or reviewed each change.

## E. Before-and-after version record

### Earlier version for the video

- Commit: `0884ffbbec82a9661cfdceade393fa6e624131b3`
- Deployment: https://funnybone-semester-project-imcp5toio-moss3456.vercel.app
- Verified status: HTTP 200.
- Demonstration value: Collections and Unorganized exist, but organizing several captions still requires opening each caption's Organize menu separately.

### Current final candidate before this package

- Commit: `510d06f43ea207f8af25494146d0d8b954675cbd`
- Deployment: https://funnybone-semester-project-df6vkjfhe-moss3456.vercel.app
- Verified status: HTTP 200.
- Demonstration value: Unorganized supports multi-select, add-to-Collection in one action, a result summary, View collection, and Undo.

### URLs not recommended for recording

The previous `r5mxzn0f3` and `bmer5ec10` deployment URLs currently return HTTP 500 on the homepage. Do not use them in the final recording.

### Final version to submit

Replace this line after the final deployment:

`FINAL_COMMIT_SPECIFIC_VERCEL_URL`

## F. Final implementation and delivery record

Complete these fields after commit and deployment:

- Final branch: `codex/week11-video-iteration-1`
- Final commit: `FINAL_COMMIT_SHA`
- Final Vercel deployment: `FINAL_COMMIT_SPECIFIC_VERCEL_URL`
- Production alias: https://funnybone-semester-project-peach.vercel.app
- Final automated tests: `FINAL_TEST_RESULT`
- Final TypeScript check: `FINAL_TYPESCRIPT_RESULT`
- Final production build: `FINAL_BUILD_RESULT`

## G. Complete English read-aloud script

Target delivery: approximately 4 minutes. Every spoken line is in Jordan's first-person user perspective. Do not read the bracketed screen directions aloud.

### 0:00–0:30 — Persona, goal, and original problem

[Show the final deployed Favorites page with All favorites selected.]

Hi, I'm Jordan, a college student who uses Funnybone to find AI-generated captions for group chats and social posts. I save anything that might fit a future conversation, but that creates a problem: when all of my saved captions sit in one long Favorites list, I have to scan everything again just to find the right joke for one moment. Today I need a few captions for a group chat, and I want to retrieve them by occasion instead of relying on memory.

### 0:30–1:15 — Earlier-version task

[Switch to the signed-in earlier deployment. Open Favorites, select Unorganized, and organize two prepared captions one at a time into Group Chat.]

This is an earlier deployed version of my experience. It already gives me Collections and an Unorganized view, so I can see which saved captions still need a home. But when I want to organize several captions, I must open Organize on the first caption, choose Group Chat, wait for the update, and then repeat the same menu sequence on the next caption. The feature works, but the repeated clicks interrupt the way I review a backlog. The more captions I save, the more that small cost adds up.

### 1:15–2:55 — Final Collections workflow

[Switch to the final deployment. Open Favorites, select Unorganized, select multiple captions, choose Group Chat, and complete the batch action.]

In the final version, I start from the same goal, but the page now supports the way I actually clean up saved content. Unorganized gathers only the captions that are not in any Collection, so I do not waste time checking items I already handled. I choose Select captions, mark the captions that fit this group-chat situation, select Group Chat once, and add them together.

[Pause on the result message, then choose View collection.]

The result tells me exactly how many captions were organized and where they went. I can open Group Chat immediately and confirm that the captions are now together. I can also switch back to All favorites without losing them, because a Collection organizes my saved captions; it does not replace the Favorites list. A caption can belong to more than one Collection, which matters when the same joke could work for both a group chat and a social post.

[Return to the result or repeat a small batch, click Undo, and then choose View Unorganized. Re-add the captions if needed so the finished Collection remains visible for the closing.]

Batch actions can be easy to misclick, so Undo is important to me. If I choose the wrong set, I can reverse the action and see those captions return to Unorganized instead of repairing them one at a time. I can still use Organize on a single caption, and Create new collection automatically adds that caption, so both quick one-item work and backlog cleanup are covered.

### 2:55–3:35 — PM feedback and honest iteration story

[Keep the finished Group Chat Collection visible.]

The only direct Product Manager feedback I can verify is that Elad said the Collections feature and idea were good and did not identify a specific problem. From my perspective as Jordan, that validated the direction: organizing by occasion really does address the problem of one growing list. The later improvements were proactive refinements, not specific requests from Elad. Unorganized made the next action obvious, batch selection removed repeated work, clearer messages explained the result, and Undo made the faster workflow feel safer.

### 3:35–4:05 — Concrete outcome and closing

[Show Group Chat, its caption count, and the organized captions.]

The before-and-after difference is concrete. In the earlier version, organizing two captions meant repeating the same menu task twice. Here, I can find every unorganized caption, choose several, file them together, verify the destination, and recover from a mistake in one flow. As Jordan, that means my saved captions are useful when the conversation is happening, not buried in a list I promise myself I will sort later. Funnybone now helps me move from saving a joke to actually finding it at the right moment.

## H. Second-by-second screen operation plan

| Time | Screen action | Recording note |
| --- | --- | --- |
| 0:00–0:05 | Start on the final deployment with Favorites already open and All favorites selected. | Browser zoom 100%. Hide bookmarks bar if it exposes personal information. |
| 0:05–0:30 | Slowly scroll enough to show several saved captions and the Collections bar. | Do not click account menus or show an email address. |
| 0:30–0:36 | Switch to the prepared earlier-version tab. | The address bar may be visible briefly to establish the earlier deployment. |
| 0:36–0:42 | Open Favorites and select Unorganized. | The earlier tab must already be signed in. |
| 0:42–0:55 | On caption A, choose Organize, then Group Chat. | Pause so the menu and selection state are readable. |
| 0:55–1:08 | On caption B, repeat Organize, then Group Chat. | This is the concrete repeated-task evidence. |
| 1:08–1:15 | Pause on the updated Unorganized count. | Narrate the repeated-click cost. |
| 1:15–1:21 | Switch to the final deployment tab. | Use the new final deployment-specific URL, not the old candidate URL. |
| 1:21–1:28 | Open Favorites and select Unorganized. | At least two prepared captions must remain here. |
| 1:28–1:38 | Click Select captions. | Let the batch controls become fully visible. |
| 1:38–1:50 | Select two or three caption cards. | Choose captions that clearly fit the Group Chat scenario. |
| 1:50–2:00 | Open Choose a collection and select Group Chat. | Avoid rapid mouse movement. |
| 2:00–2:08 | Click Add 2 to collection or the displayed count. | Wait for the result message. |
| 2:08–2:20 | Pause on the result summary. | Make the organized count, destination, View collection, and Undo readable. |
| 2:20–2:32 | Click View collection and show the matching captions. | Point out the Collection count and filtered list. |
| 2:32–2:40 | Switch briefly to All favorites, then back to Group Chat. | Demonstrates that Collections organize rather than replace Favorites. |
| 2:40–2:47 | Return to a prepared batch result and click Undo. | If the result is no longer visible, run a one-caption batch first. |
| 2:47–2:55 | Click View Unorganized; optionally re-add the caption to leave the demo tidy. | Pause after each state change. |
| 2:55–3:35 | Keep Group Chat or Collections controls visible while explaining PM feedback. | Do not show Slack, email, or private messages in the recording. |
| 3:35–4:05 | End on Group Chat with its count and captions visible. | Stop cleanly after the last sentence; do not add filler. |

## I. Word document requirement

The final Word version of this package must be generated as a separate file, rendered to page images, and visually inspected page by page. It must not overwrite the existing Week 11 Word draft.

## J. Copy-ready final submission text

### Persona

Jordan is a college student who uses Funnybone to find AI-generated captions for group chats and social posts. Jordan saves many captions but needs a faster way to retrieve the right one for a specific occasion instead of scanning one long Favorites list.

### Video

Unlisted YouTube video: `FINAL_YOUTUBE_OR_LOOM_URL`

### Deployed application

Matching final Vercel deployment: `FINAL_COMMIT_SPECIFIC_VERCEL_URL`

### Copy-ready combined submission

> Persona: Jordan is a college student who uses Funnybone to find AI-generated captions for group chats and social posts. Jordan saves many captions but needs a faster way to retrieve the right one for a specific occasion instead of scanning one long Favorites list.
>
> Final 3–5 minute persona walkthrough: FINAL_YOUTUBE_OR_LOOM_URL
>
> Matching final Vercel deployment: FINAL_COMMIT_SPECIFIC_VERCEL_URL

## K. YouTube Unlisted and Incognito checklist

### Before recording

- Prepare one existing `Group Chat` Collection and at least four unorganized saved captions.
- Sign in to both the earlier and final deployment tabs before recording.
- Close email, Slack, Vercel, Supabase, developer tools, and environment-variable pages.
- Hide notifications, unrelated tabs, bookmarks that expose personal data, and the account menu.
- Use 100% browser zoom and a readable 1080p recording area.
- Confirm the final deployment is the exact version to be submitted.

### During recording

- Use only the student's real voice; do not use an AI voice.
- Stay in character as Jordan from the first word through the closing.
- Record the deployed app, not slides or localhost.
- Show the same task in the earlier and final versions.
- Pause after visible state changes so the reviewer can follow them.
- State the PM feedback accurately and do not attribute proactive changes to Elad.
- Keep the finished video between 3:00 and 5:00.

### YouTube upload

- Upload the final cut and set Visibility to Unlisted, not Private.
- Confirm processing has finished at the intended resolution.
- Check that the title does not expose an email address or private class information.
- Copy the final watch URL into the submission text.

### Incognito verification

- Open a fresh Incognito window with no signed-in Google account.
- Paste the YouTube URL and confirm the video plays without requesting access.
- Confirm the duration is between 3:00 and 5:00 and audio is clear throughout.
- Paste the final Vercel deployment-specific URL and confirm the landing page loads.
- Confirm the login page is reachable and the expected Google sign-in option appears.
- If using a reviewer account, share its credentials separately and never put them in the video or submission text.
- Re-test the complete Collections workflow in the final deployment before submitting.
- Do not redeploy after recording. If the app changes, create a new recording so the video and URL still match.

## Final blockers before submission

1. Supply five real PM feedback-round records if full credit on that rubric item is required.
2. Record the video with the student's real voice using the final deployment.
3. Upload it as Unlisted and provide the final YouTube or Loom URL.
4. Replace all `FINAL_...` placeholders before submission.
