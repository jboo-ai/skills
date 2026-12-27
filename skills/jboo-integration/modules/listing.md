# Create and release an app

A page for an app that opens inside Jboo, uses a platform feature and passes review.

| | |
| --- | --- |
| **You add** | One text file on your site |
| **Works in** | Desktop app, Web version |
| **Needs first** | Nothing |
| **People are asked to allow** | Nothing |
| **In the console** | My apps → Add app → Connect an app → Create draft. Verify your address, test embedding and a platform feature, then choose Submit for review. If it returns to Draft, read Sent back, correct the same product and submit it again. |
| **Shortest version** | `/.well-known/jboo-app.txt  →  jboo-app=YOUR-APP-ID` |

Reference, for a fact this file leaves open: https://jboo.ca/docs/listing.md, https://jboo.ca/docs/ownership.md, https://jboo.ca/docs/release.md, https://jboo.ca/docs/checklist.md

---

Task: get this app ready to be listed on Jboo and to run inside Jboo. The app page itself is drafted in Jboo's developer console from the app's address; these are the parts that live in this codebase. Use only public addresses for listings, artwork, redirects and room links. Remove credentials, sign-in codes and temporary signatures before any request. Never transmit source code or environment files to Jboo.

1. In Publishing, check whether the app address is already verified by a site claim. If it is, proceed to step 2. Otherwise claim the domain using DNS or the console’s website proof, or verify this app alone: serve a plain-text file at /.well-known/jboo-app.txt from the app's own origin, answered directly with 200 and no redirect, holding the line:
   jboo-app=YOUR-APP-ID
   If the file exists, add the line and keep the others. On a static host make sure dot-folders are published: GitHub Pages with Jekyll needs include: [".well-known"] in _config.yml or an empty .nojekyll; MkDocs (1.5 or newer) wants the file in docs/.well-known/ and exclude_docs: '!.well-known' in mkdocs.yml, because it leaves dot-folders out too.
   For an app that is not online yet, the developer makes the draft first, to have the App ID: My apps → Add app → Connect an app → I don’t have a URL yet. They save its address in Address & ownership once it is deployed.
2. Check that the final page after redirects opens inside Jboo. Keep Web instant play on. Propose changes for the intended route only and ask before changing its security policy.
   - Every enforced policy with frame-ancestors must allow https://app.jboo.ca. With approval, remove blocking X-Frame-Options and set Content-Security-Policy: frame-ancestors https://app.jboo.ca to allow Jboo alone. Preserve other directives.
   - If the site cannot allow embedding, suggest claiming the website to edit the store page without a connection badge.
   - To release, test one platform feature successfully as a developer or tester (for example Sign in with Jboo). Selecting permissions, displaying widgets, posting announcements or receiving webhooks alone does not count.
   - Add the minimum age and privacy policy. Leave website addresses and QR codes out of descriptions, images, videos and announcements. A domain can be the app name. Use the dedicated support and privacy fields.
3. Make the front page describe itself, because Jboo drafts the app page from it: a <title>, <meta name="description">, og:title, og:description and og:image as a whole https address (1200×630 or larger reads well). If the project has a Web App Manifest, its short_name, name and description are read ahead of those tags, and its landscape screenshots become pictures. The draft takes no icon from the page: the developer adds one under Photos and video, and until then the website's own icon or the cover stands in. If the project has no artwork, say so and leave the picture to the developer rather than inventing one.
4. Inside a frame, do not depend on cookies or browser storage (browsers block or partition them for a framed site), on alert/confirm/prompt, or on navigating the top window.

When you are done, check each of these and say how you checked it:
- [ ] The console shows the deployed app address as verified. For app-file verification, curl -i <app origin>/.well-known/jboo-app.txt answers 200 with the line, as text, with no redirect.
- [ ] The app's pages can be framed by https://app.jboo.ca, and no site that could frame the app before has been shut out without the developer knowing.
- [ ] The front page has a title and a description, and a picture (og:image) or the developer was told it has none.
- [ ] Nothing else about the app changed. This step needs no secret key: do not add one.

Stop here unless the developer asked you to publish: getting an app ready is not a request to submit it. When they did, and the selected integrations have been tested on the draft, finish in the console:
1. Save the deployed public HTTPS entry URL, including its path. A first submission needs a name (a domain is fine), a one-line introduction, a description, an age, a privacy policy and a cover or screenshot: add what Before you submit lists, and check the category. Use Open it and test the real app as its developer.
2. Select Submit for review for the first listing. The app and the website it runs on are reviewed together, with one answer and one note: there is no separate site review to request. Open the same product to follow its status. Withdraw submission takes the app out of the queue.
3. If the app is sent back, read the reviewer’s note under Sent back. Correct the requested field or deploy the fix on the same verified site. Reopen the app to check it, then select Submit for review again on this product. Keep the same App ID and confirm the status returns to In review. Entering the public product queue, including resubmission, is limited to 12 times per developer per hour. On a 429 wait for Retry-After before submitting. To check status, reopen the product.
4. If the website itself was restricted, Site review → Request another review asks again. For an already listed app changing its address or capabilities, submit a revision instead.
5. After a reviewer approves the app, check the status is Listed. With an ordinary non-tester account, find the app in Discover and open its listing. Open the app from there. Give the developer the app page's address and observed status.
(This step uses no secret key: JBOO_SECRET_KEY is not needed for it.)
