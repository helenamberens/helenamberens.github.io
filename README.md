# Helena M. Berens

Personal website with professional experience, a research portfolio, portraits and a public résumé. GitHub Pages serves the root of `main`. The site is plain HTML, CSS and JavaScript with locally hosted fonts. There is no build step.

## Preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the local site](http://127.0.0.1:8000/).

## Editing

- Update the text, photo captions, social links and publications in `index.html`.
- Change the layout in `assets/css/site.css`. The gallery and petal animations live in `assets/js/site.js`.
- The portfolio and demos follow the device's color scheme by default. `assets/js/theme.js` applies a saved Light or Dark choice before the page renders. Choosing System clears that preference. The stylesheets pair colors with `light-dark()`.
- Edit the résumé in `tools/resume.tex`. With [Tectonic](https://tectonic-typesetting.github.io/) installed, run `uv run tools/resume.py`. The script checks that the résumé fits on one page before replacing the PDF in `output/pdf/`. Bump the version on both résumé links in `index.html` and commit the generated PDF with the source.
- To replace the AI-restored commencement photo with the original, export a metadata-free WebP as `assets/img/commencement.webp` and update its dimensions and caption in `index.html`.

## Project demos

Each project links to a standalone browser demo under `demos/` and opens in a dialog on the portfolio. These small JavaScript examples illustrate the original projects linked on GitHub. The library stores favorites and reviews locally. The historical cipher is for learning with sample text. The logic solver waits for the reader to advance each step unless they choose Auto.

## Visualizations

The homepage flower in `assets/js/bloom.js` uses projected curves and points on a canvas. It opens over 4.5 seconds when it enters view, then responds to pointer movement. It stays still when the visitor prefers reduced motion.

The research chart in `assets/js/charts.js` compares server computation times for membership queries over 32,768 subjects. Values are from Table 12 of [HyDia](https://petsymposium.org/popets/2025/popets-2025-0146.pdf#page=18) by Samuel Martin, Nirajan Koirala, Helena Berens, Thomas Rozgonyi, Micah Brody and Taeho Jung, PoPETs 2025, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Lines connect the measured points.

The live site is [helenamberens.github.io](https://helenamberens.github.io/). Update `og:image` in `index.html` if the domain changes.

Font licenses for Nunito, Parisienne and DM Sans are included in `assets/fonts/`.
