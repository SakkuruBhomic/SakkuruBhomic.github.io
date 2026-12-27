# Bhomic.dev

[Visit the portfolio](https://sakkurubhomic.github.io/) · [Browse projects](https://sakkurubhomic.github.io/#projects) · [Play Coast Run](https://sakkurubhomic.github.io/arcade/)

My portfolio starts at a pixel-art desk in Visakhapatnam. Browse campus tools and hackathon projects, explore my public GitHub work, or take a break with a mate-in-one puzzle, a SQL question, or a run along the seafront.

## Run locally

With Node.js 18 or newer, run this from the repository root.

```sh
node server.cjs
```

Open [127.0.0.1:4173](http://127.0.0.1:4173) or use the address printed in the terminal. On Windows, **Start Portfolio.cmd** also opens the browser. No package install is needed.

## Where to look

| Area | Files |
| --- | --- |
| Page sections and interactions | [index.html](index.html) and [app.js](app.js) |
| Desk and colour palettes | [desk.js](desk.js), [theme.js](theme.js) and [theme.css](theme.css) |
| GitHub activity | [contributions.js](contributions.js) and [contributions.css](contributions.css) |
| Coast Run | [arcade/](arcade/) |

The local server includes an `/api/repos` route. GitHub Pages serves static files, so check the project explorer on the published site as well as locally.
