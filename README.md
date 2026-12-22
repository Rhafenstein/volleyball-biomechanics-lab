# Volleyball Biomechanics Lab

[Visit the live website](https://rhafenstein.github.io/volleyball-biomechanics-lab/) · [Tomasz Fornal study](https://rhafenstein.github.io/volleyball-biomechanics-lab/athletes/A001/)

A public, static library of volleyball hitting studies. The first study covers five attacks by Tomasz Fornal. The home reel and replays work with relative URLs.

## Preview

Run `python -m http.server 8000 --directory dist --bind 127.0.0.1` and open http://127.0.0.1:8000/ in your browser. No build step is needed to read the guide.

## Maintain

- Serve only `dist/`. Keep research records, personal material, original uploads and credentials outside the repository. No external video host is needed.
- Follow AGENTS.md when adding a study. Run `python scripts/check_site.py` with Pillow, lxml, Node and FFmpeg installed. Rebuild the hero with `python scripts/reel.py` when footage changes.
- Test the phase links, playback, mobile landscape, image viewer and reduced motion. Check subject framing and the seam of the compiled loop.
- GitHub Pages serves the root of `gh-pages`. After validating `main`, publish the contents of `dist/` to the root of `gh-pages` with `.nojekyll`. Changes on `main` alone do not update the site. Verify the live homepage, athlete links and replays after each deployment.
- Inter font licensing is in dist/OFL.txt. No rights to redistribute third-party footage are granted.
