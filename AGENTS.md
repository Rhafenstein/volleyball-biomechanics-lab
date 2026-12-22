# Publishing new athlete studies

Add the public study under dist/athletes/ID/index.html and its silent, text-free replay files under assets/videos/*.mp4. Register new athletes in dist/athletes.js and keep attack counts current. Never include raw private uploads in the public directory.

Before each deployment that adds, removes or changes a replay, run python scripts/reel.py from the project root with FFmpeg, ffprobe and Pillow available. It discovers all MP4s in published study folders, interleaves athletes, writes the cover and looping reel, and leaves study videos untouched. Review the crops and time windows visually. For off-centre subjects or longer recordings use a matched highlight per the script documentation. Keep the loop muted and respect reduced motion.

Run python scripts/check_site.py from the project root after building and before deployment. It requires Python 3, lxml, Pillow, Node and ffprobe. Keep the roster format and seven phases consistent. Check highlights against replacement footage even if the filenames stay the same. Verify the mobile layout and timing separately.
