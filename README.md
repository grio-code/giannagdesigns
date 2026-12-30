# giannagdesigns

Portfolio site. Plain HTML, CSS and JavaScript, with no build step.

## Preview

Open `index.html` in a browser, or use the Live Server extension in VS Code.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | Home |
| `work.html` | All projects, with filters |
| `about.html` | About |
| `case-studies/` | One file per project |
| `404.html` | Page not found |
| `css/tokens.css` | Colors, type sizes, spacing, corner radius |
| `css/base.css` | Header, footer, buttons, contact form |
| `css/pages.css` | Sections for individual pages |
| `js/main.js` | Filters, form, case study slider |
| `js/board.js` | Sketch / Design / Code board on the home page |
| `js/curve.js` | Curved services carousel on the home page |
| `js/words.js` | The changing word in the home page headline |
| `js/about.js` | Timeline, name tags and hobbies on the About page |

## Add an image

Save it in `assets/images/`, then put an `<img>` inside the placeholder:

```html
<div class="media"><img src="assets/images/my-cover.webp" alt="Describe the image"></div>
```

From a file in `case-studies/`, start the path with `../assets/images/`.

## Add a project

1. Duplicate a file in `case-studies/` and rename it.
2. Copy an `<article class="work-item">` block in `work.html` and point it at the new file.
3. Set `data-type` to `app`, `web` or `brand` so the filter picks it up.

The header and footer are repeated in each page, so change them in every file (Find in Files in VS Code: Shift + Command + F).

## Before launch

- Search for `Placeholder` and replace each one.
- Replace `hello@example.com` in every page.
- Add the LinkedIn link in the footer.
- The contact form opens the visitor's email app. To send from the page, paste a form service URL into `data-endpoint` on the `<form>`.
