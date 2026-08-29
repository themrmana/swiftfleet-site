# swiftfleet.ca

Marketing site for Swift Fleet, a commercial fleet and equipment disposal service
operating in Canada and the United States.

Plain HTML, CSS and JavaScript. No build step, no framework, no package manager.

## Run it locally

```bash
python -m http.server 8123
```

Then open `http://localhost:8123`.

## Deploy it

The whole repo is the site. Any static host will serve it as it is.

- **Render.** New, Static Site, connect this repo. Build command: leave empty.
  Publish directory: `.`
- **Cloudflare Pages.** Connect the repo, no build command, output directory `/`.
  Picks up `_headers` automatically.
- **Netlify.** Same, and it also reads `_headers`.
- **GitHub Pages.** Serve from the branch root.

`functions/api/enquiry.js` is a Cloudflare Pages Function for the contact form.
It is inert on every other host and can be deleted if you deploy elsewhere.

## Before this goes live on the real domain

**`robots.txt` currently blocks all search engines.** That is correct for a
preview URL and wrong for production. Read the comment at the top of the file
and replace it before launch.

The site also still shows placeholder text where real details are needed. Find
them with:

```bash
grep -rn "REPLACE" --include="*.html" .
```

## Layout

```
index.html            Home
how-it-works.html     The process, step by step
what-we-buy.html      Categories, condition, identifiers, ownership documents
large-lists.html      Sending a large disposal list
contact.html          Enquiry form
privacy.html          Privacy notice
thanks.html           Form confirmation
404.html              Not found

assets/css/site.css   The whole design system, one file, commented by section
assets/js/site.js     Progressive enhancement only, nothing depends on it
tools/make_og.py      Regenerates the social card
functions/            Cloudflare Pages Function for the form
```

Colours, type and spacing are custom properties at the top of `site.css`. Light
and dark are two blocks of the same tokens.

---

&copy; Swift Holdings. All rights reserved. Not open source.
