# Volleyball Biomechanics Lab

A private, static library of volleyball hitting studies. The first study covers five attacks by Tomasz Fornal. The home reel and replays work with relative URLs.

## Preview

Run `python -m http.server 8000 --directory dist --bind 127.0.0.1` and open http://127.0.0.1:8000/ in your browser. No build step is needed to read the guide.

## Maintain

- Serve only `dist/`. Keep research records, personal material, original uploads and credentials outside the repository. No external video host is needed.
- Follow AGENTS.md when adding a study. Run `python scripts/check_site.py` with Pillow, lxml, Node and FFmpeg installed. Rebuild the hero with `python scripts/reel.py` when footage changes.
- Test the phase links, playback, mobile landscape, image viewer and reduced motion. Check subject framing and the seam of the compiled loop.
- Hosting and repository access are separate. Verify permission to distribute all footage before changing the audience. This repository does not automatically publish to Pages or sync with ChatGPT.
- Inter font licensing is in dist/OFL.txt. No rights to redistribute third-party footage are granted.
