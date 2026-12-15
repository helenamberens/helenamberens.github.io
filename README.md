# Helena M. Berens

Personal website with a research portfolio, graduate photos and a public résumé. GitHub Pages serves the root of `main`. The site is plain HTML, CSS and JavaScript with locally hosted fonts. There is no build step.

## Preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the local site](http://127.0.0.1:8000/).

## Editing

- Update the text, photo captions, social links and publications in `index.html`.
- Change the layout in `assets/css/site.css`. The gallery and petal animations live in `assets/js/site.js`.
- Update the résumé text in `tools/resume.py`, then run `uv run tools/resume.py` and commit the resulting PDF in `output/pdf/`.
- To replace the AI-restored commencement photo with the original, export a metadata-free WebP as `assets/img/commencement.webp` and update its dimensions and caption in `index.html`.

## Visualizations

The homepage plots the joint probability density of two standard normal variables as their correlation varies. The grid spans three standard deviations in each direction. Vertical scaling adapts to show the peak. The graphic uses no customer or market data.

The research chart in `assets/js/charts.js` compares server computation times for membership queries over 32,768 subjects. Values are from Table 12 of [HyDia](https://petsymposium.org/popets/2025/popets-2025-0146.pdf#page=18) by Samuel Martin, Nirajan Koirala, Helena Berens, Thomas Rozgonyi, Micah Brody and Taeho Jung, PoPETs 2025, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Lines connect the measured points.

Font licenses for Nunito, Parisienne and DM Sans are included in `assets/fonts/`.
