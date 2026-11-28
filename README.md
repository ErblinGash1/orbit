# Orbit

Orbit is Erblin's full-stack developer portfolio. The landing page moves from nighttime imagery over Europe into a satellite view of Prishtina, then separates the map into four layers of the development stack. Projects, About and Contact follow the scroll scene.

## Run locally

Use Node.js 22.12+ (Node.js 20.19+ is also supported) and npm. Unzip the archive and open Git Bash in the `orbit` folder.

```bash
npm ci
npm run dev
```

Open the local URL displayed by Vite.

```bash
npm run typecheck
npm run build
npm run preview
```

Deploy the contents of `dist/` to a static host after running the build. The Vite base is relative so the site can also be served under a repository subpath.

## Customize

- Change the email, LinkedIn profile, GitHub URL, project repositories and stack descriptions in `src/config.ts`. The initial email uses `example.com`, LinkedIn is hidden until a URL is supplied, and project cards link to the GitHub profile until their repository URLs are set.
- Edit the hero, bio and contact copy in `src/components/`. Change shared palette and sizing values in `src/styles/tokens.css`.
- The scroll timing is in `src/App.tsx`. Four WebP images are composited on a canvas without video. `src/components/EarthCanvas.tsx` sets the image extents and normalized target coordinates. They share a Web Mercator projection around Prishtina to keep the crossfades aligned.
- The desktop project map uses illustrative pin positions. The pins correspond to portfolio entries.
- Reduced motion keeps the city view fixed, removes the reticle and blur, and keeps the map layers readable. On small screens, the stack cards scroll sideways.

## Imagery and typography

- `level-0-earth.webp` uses [NASA Earth Observatory's Black Marble 2016 flat map](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/), reprojected, cropped and color graded for the site. A CSS overlay draws the orbital horizon.
- The remaining imagery uses [Sentinel-2 cloudless by EOX IT Services GmbH](https://s2maps.eu/), containing modified Copernicus Sentinel data. The [original EOX Maps layer](https://qms.nextgis.com/geoservices/2173) is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The tiles were mosaicked, cropped, resized and color graded for this project.
- Space Grotesk and JetBrains Mono are bundled as WOFF2 files with their SIL Open Font Licenses in `public/fonts/`.
# orbit
# orbit
