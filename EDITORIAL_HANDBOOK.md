# The Governor: Web Editor's Handbook

For editors-in-chief, section editors and the web editor. No coding needed. Everything happens in Google:
articles in Google Docs, one Google Sheet ("The Governor: Publication") whose **How to publish** tab has the
short version of this page, and the website itself, which the school's Google account runs and the Google Site
shows (<https://sites.google.com/govsacademy.org/thegovernor>). How the pieces fit together:
[google-workspace/SETUP.md](google-workspace/SETUP.md).

## The one rule

**Nothing is marked Published until the editor-in-chief has approved it.** Marking a row Published puts the
article on the public website within about a minute; treat anything published as public for good, even after it
is taken down. Unfinished, sensitive or unapproved stories
stay Draft or Ready for Review: those never leave Google.

## From draft to published

| Status | Who | What it means |
| --- | --- | --- |
| **Draft** | Writer, section editor | Being written or edited. Not public. |
| **Ready for Review** | Section editor | Edited and fact-checked: names spelled right, quotes confirmed, photo permission and photographer known. Waiting for the editor-in-chief. Not public. |
| **Published** | Editor-in-chief | Approved: text, headline, byline, photo and credit. On the website about a minute later. |

Anyone who can edit the Sheet can choose Published, so share the Sheet only with editors and the adviser.
Writers need only their Doc.

## Publishing an article

1. **Write in Google Docs.** Bold, italics, links, headings, lists, tables and pictures carry over; fonts,
   sizes and colours do not (the website uses its own). For a caption, type it in italics on the line right
   under the picture. Pictures next to each other in one paragraph (no Enter between them) are shown side by
   side, at one height, each over its own italic caption line (in the same order); at the very top of the Doc
   they make the cover together. Give each
   picture a description for readers who cannot see it: right-click > Alt text.
2. **Share the Doc** with `nicholas.zhuo@govsacademy.org` (Viewer is enough), or keep it in a shared folder
   that account can open.
3. **Add a row** in the Articles tab:
   - **Title**: the headline, as it should appear.
   - **Author(s)**: names as printed, with class years, separated by commas: `Jane Doe '27, Sam Lee '28`.
     A new name gets a writer page automatically.
   - **Category**: the section of the website.
   - **Google Doc link**: the Doc's address. (No Doc? Paste the text into **Article text (if no Doc)**; every
     line becomes a paragraph.)
   - **Description** (optional): one or two sentences under the headline and on the front page. Empty = the
     opening words.
   - **Image link** (optional): the photo for the top of the article, as a Google Drive link, with its
     **Image description** (what is in the picture, for screen readers: "Seniors in white dresses toss confetti
     outside the chapel"), **caption** and **credit**. Every photo needs a credit unless the editor-in-chief
     says otherwise. Empty = a picture at the very top of the Doc is used.
   - **Publication date** (optional): empty = the day it is published. A future date schedules it.
   - **Type**: *Editorial* only for the editors' shared position. **Print issue** and **Order in issue** only
     if it ran in print.
4. **Set the Status** as above. When it says Published, watch **On the website**: Publishing…, then
   **✓ Live** with the link. Anything missing appears there in plain words, starting with ⚠.

Do not type in **On the website** or **ID**: the Sheet fills them in, and the ID keeps the article's web
address the same.

## Fixing, updating and taking down

- **Fix a typo or update a story:** edit the Google Doc, or the row. The website follows within a minute or two.
  (Writers who can still edit the Doc can change the live article too; make the Doc view-only for them once it
  is published if that matters.)
- **Take a story down:** set its Status to Draft or Ready for Review. Publishing it again later keeps the same
  web address. Tell the editor-in-chief, and treat it as having been public.
- **Corrections:** fix the text, then fill in **Correction** ("An earlier version misstated the score. It was
  3-1."). The note appears at the top of the article and on the Corrections page.

Do not take an article down because someone dislikes it. Talk to the adviser.

## Choosing the front page

The Sheet's **Homepage** tab. Paste an article's web address (from **On the website**, or the **All articles**
tab, which lists everything on the site) into the Value column:

- **Lead story**: the big one. Empty = the newest article with a wide photo.
- **Top story 2–5**: beside the lead. Empty = the newest ones, mixed by section: always one from Arts (an older
  one if the newest issue has none) and never a second one from Sports. The same holds for **Latest** below them.
- **Editors' pick 1–4**: Empty = the block disappears.
- **Print issue to promote**, and an optional **Banner text** and **Banner link** across the top of every page.

> The Editors' Picks currently on the site were chosen as placeholders when the site was built. Replace them.

**At Christmas** (from December 1 to January 1) the website puts up decorations by itself: the snowy masthead with
the lions' Santa hats, lights, a first snow that falls once when a reader arrives and fades, and a Christmas scene
on campus above the footer. They come down by
themselves on January 2. A story about a death or a loss is never decorated (by its title: "Remembering", "Funeral",
"Loss" and so on), and any reader can take the decorations down at the bottom of a page. The dates are at the top of
`google-workspace/site/christmas.js`; they are set for 2026, so change them to bring it back another year.

**Mini Games** (in the menu, and above *In print* on the front page) need no upkeep. *Missing Word* picks its headlines
from the stories on the site, so it grows with every issue; a story about a death or a loss is never used. The history
in *In Order* comes from the school archives' blog, and every moment links to its source. To add one, put a line in
`HISTORY` at the top of `google-workspace/site/games.js`: the year, the moment (without the year), a sentence to show
afterwards, and the address of the post. Never add one without a source.

The **Masthead** tab (one person per row: group, name, optional role) and the **Site** tab (contact emails,
masthead school year) work the same way and update the site within a minute.

## Publishing a whole print issue

1. **Download the issue from Canva as PDF Print.** (PDF Standard shrinks the photos; they would look blurry on
   the website.)
2. **Drop the PDF into the Google Drive folder "The Governor: print issues".** Everyone who can edit the Sheet
   can use it.
3. **Within a few minutes** every article in the PDF is in the **Articles** tab as *Ready for Review*: title,
   writers, a guessed category, the issue's date, the issue and its page order, and a link to a new Google Doc
   holding the article's text, photos and captions (in a folder for the issue, inside the print-issues folder).
   The issue gets a row in the **Issues** tab. Read its **Notes**:
   - **ADD BY HAND** names a photo the page does not tie to one article, such as one printed under an article
     but meant for the one beside it. Put it at the top of the right article's Doc.
   - *Left out of* names a picture that stood in an article's place but looks like a meme or clip art. If it
     does belong there, add it the same way.
   - Puzzles, memes, comics, clip art and a box with no writer stay in the PDF on the website.

   When an article has photos printed about the same size (the cast and the crew, three athletes), none is picked
   over the others: they open its Doc together, in one paragraph, and share the cover on the website, side by side.
4. **Check each article**: open its Doc and compare it with the PDF, fix anything (paragraph breaks, a missing
   photo or one in the wrong article), and choose the right **Category** in its row. A photo can be replaced
   with a sharper one through the row's **Image link**.
5. **Set the issue's Status to Published** in the Issues tab. About a minute later the issue is on the website
   with its PDF (on the Print issues page, and promoted on the front page), and every article of it still
   *Ready for Review* is published with it. An article set back to Draft beforehand stays a draft.

**A special title for an issue.** For an issue with its own version of the nameplate (the Halloween issue's
orange lions and spider), put a picture of it in Drive and its link in the issue's **Nameplate** column in the
Issues tab. The website shows it at the top of every page while that issue is the latest, and goes back to the
usual nameplate by itself when the next issue is published. Clear the cell to go back sooner.

To correct the PDF, replace the file in Drive (right-click > File information > Manage versions) or drop the new
PDF: the website's copy is updated, and only articles not already in the Sheet are added. The articles of the
issues from before October 2026 are in the archive, typed in by hand.

## Photos and privacy

- Use only photos the staff took or has permission to use. Credit the photographer.
- Keep originals in Drive. The website saves its own copy at most 2,000 pixels wide and removes camera data
  such as GPS location.
- No screenshots of private messages, no home addresses or phone numbers, nothing from a draft the writer
  has not agreed to publish.
- A student who asks for their photo or name to be reviewed: tell the editor-in-chief and adviser the same day.

## The review list left by the migration

`migration/review-queue.csv` lists everything the move from WordPress could not settle by itself. Open it in
Google Sheets. In rough priority:

1. **One News post is unaccounted for.** WordPress counts 12 News posts; 11 are public. Ask whoever runs
   the old site to look for a draft, private or trashed News post.
2. **Photo credits (25) and alt text (27).** None existed on the old site. Add them article by article.
3. **Two byline spellings to confirm:** "Jayden Padila" was treated as Jayden Padilla; "Alexandra (Alex)
   Hughey" as Alex Hughey.
4. **Trent DiGiovanni's class year:** three bylines say ’27, one says ’25. The site shows ’27.
5. **Spring Issues 1, 2 and 4** are known only from their editorials. If anyone has the PDFs, add them.
6. **Seven photos** were uploaded to articles on the old site but never displayed. They are in the backup.

## Handing over to next year's board

Each spring the outgoing editor-in-chief and adviser:

- [ ] Share the Sheet with the incoming editors; remove graduating students.
- [ ] If the account that owns the Sheet is graduating, follow "Handing over" in
      [google-workspace/SETUP.md](google-workspace/SETUP.md): the Sheet and the Google Site go to a school account,
      which copies the publisher, deploys it and points the Google Site at it.
- [ ] Give the incoming web editor the code repository (ideally owned by a school-controlled organization, never a
      student's personal account).
- [ ] Walk the new editors through publishing one real article start to finish.
- [ ] Update the **Masthead** and **Site** tabs.
- [ ] Download a copy of the repository (green **Code** button > Download ZIP) to the school's shared drive.

## When something goes wrong

| Problem | What to do |
| --- | --- |
| **On the website** shows ⚠ | Do what it says: the row or the Doc is missing something. If the article was already live, the earlier version stays up meanwhile. |
| It says Publishing… for more than a few minutes | The top of the **How to publish** tab should say "Publishing is ON". If it does not, the publisher's minute-by-minute check has stopped: the Sheet's owner opens the publisher and runs `setUpPublisher` ([SETUP.md](google-workspace/SETUP.md)). Its Executions page shows any error. |
| "The Sheet can't open this Doc" | Share the Doc with `nicholas.zhuo@govsacademy.org`. |
| A picture is missing | Pictures inside the Doc must be ordinary inline pictures (not drawings "in front of text"). The cover picture must be a Drive link the owner account can open, with an Image description. |
| I published something by mistake | Set the Status back to Draft. It disappears within a minute, but treat it as having been public. Tell the editor-in-chief. |
| The Sheet looks broken (columns moved, dropdowns gone) | **The Governor > Set up or repair this Sheet**. It keeps what was typed. |
| Many articles vanished from the Sheet but are still online | On purpose: when several rows disappear at once, nothing is taken down. Put the rows back; to take articles down, set them to Draft. |
| The site is down | Check the Google Workspace status page (google.com/appsstatus). If Google is fine, the publisher's Executions page shows what failed. |
| We lost something | Docs keep their version history (File > Version history). Pictures of taken-down articles stay in the Drive trash for 30 days. The archive's original files are in the code repository. |
