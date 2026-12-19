# The ComposeCat website

One static page, with no build step, for GitHub Pages to serve from this folder.

- `index.html`: the page, including the list of built-in sequences. The demo reads its sequences from that list, so
  it's the only place to change them.
- `style.css`, `demo.js` (the Compose key demo) and `downloads.js` (the links to the latest release).
- `assets/cat`: the cat.

To see it locally, from this folder:

```bash
python3 -m http.server 8000
```

## Downloads

`downloads.js` asks GitHub for the latest release and links to its files, named `ComposeCat-<tag>-<rid>.zip` for
`win-x64` and `win-arm64`, and `.dmg` for `osx-arm64` and `osx-x64`. A file that isn't there, no release at all, or
GitHub not answering: the links go to the releases page instead. Nothing to change on the page for a new release.

## Changing the cat

Replace the three images in `assets/cat`: `cat-listening.svg`, `cat-happy.svg` and `cat-puzzled.svg`.

- All three have the same size and line up, so that only the face changes.
- The ears are at the top, and the bottom row of pixels is the edge the cat peeks over.
- Transparent background. The page adds the pale outline around the cat.
- Any format works. For PNGs, make them at least 512 pixels wide, and change the file names in `assets/cat/cat.css`.
  Its proportions and where its mouth is are there too.

The icon is separate: `favicon.ico` and `assets/icon.png`.
