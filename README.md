# Drishti Interiors — website

The website of **Drishti Interiors**, an interior design studio in Ahmedabad.
Plain HTML, CSS and JavaScript — no build step, no frameworks, nothing to install.

## Pages

| Page | File |
|---|---|
| Homepage — walkthrough video, projects, before & after, design details, services, process, studio, contact | `index.html` |
| Before & after — eight transformations | `transformation.html` |
| The Walnut Atelier | `projects/the-walnut-atelier.html` |
| JBR Office | `projects/jbr-office.html` |
| Casa Solace | `projects/casa-solace.html` |
| Quiet Grandeur | `projects/quiet-grandeur.html` |
| House of Hues | `projects/house-of-hues.html` |
| The Art of Continuity | `projects/the-art-of-continuity.html` |
| The Smart Square | `projects/the-smart-square.html` |

Every page works on phones, tablets and laptops.

## Folder layout

```
index.html              homepage
transformation.html     before & after page
projects/               one page per project
css/                    styles (home.css, project.css, transformation.css)
js/                     behaviour (home.js, project.js, transformation.js)
assets/img/             photos, grouped by project
assets/video/           homepage walkthrough video
```

## Put it online with GitHub Pages (free)

1. Create a new repository on GitHub, for example `drishti-interiors`.
2. Upload **everything inside this folder** to the repository (drag the files into
   *Add file › Upload files*, or use `git push`). `index.html` must be at the top level.
3. In the repository, open **Settings › Pages**.
4. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
5. After a minute the site is live at `https://<your-username>.github.io/drishti-interiors/`.

To use your own domain (e.g. `drishtiinteriors.com`), add it under **Settings › Pages › Custom domain**
and point your domain's DNS to GitHub as GitHub explains on that page.

## Preview on your computer

Open `index.html` in a browser. For the scroll-driven walkthrough video to behave exactly as online,
run a small local server from this folder instead:

```
python3 -m http.server 8000
```

then visit `http://localhost:8000`.

## Editing content

- **Text** — edit the HTML files directly.
- **Photos** — replace a file in `assets/img/` with a new one of the same name, or add a new file and
  change the `src` in the HTML.
- **Contact form** — the form opens the visitor's email app with a message addressed to
  parasharyadrishti@gmail.com (GitHub Pages cannot receive form submissions itself). To collect
  enquiries without email apps, connect a form service such as Formspree and set the form's `action`.

## Contact

parasharyadrishti@gmail.com · +91 70168 52266

© 2026 Drishti Interiors. All photos and renders belong to Drishti Interiors.
