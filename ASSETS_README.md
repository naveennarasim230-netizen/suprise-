# Birthday Surprise Website Assets

The website's media is served from `public/assets/` and is copied into the production build. Keep these exact filenames so the pages and music player can load them:

1. **Abi's Photograph (Page 7 - Particle Portrait)**
   - `public/assets/abi-portrait.png`
   - Page 7 automatically loads this project asset, pre-processes it into a high-detail black-and-white charcoal/pencil portrait, and animates thousands of glowing white particles assembling into her face within 3 seconds.

2. **Videos**
   - `public/assets/video1.mp4` is used on Page 8.
   - `public/assets/video2.mp4` is used on Page 9.
   - Both pages keep the video muted, preserve its aspect ratio, and provide playback controls.

3. **Background music**
   - `public/assets/song1.mp3`, `public/assets/song2.mp3`, and `public/assets/song3.mp3` are the only music sources.
   - The persistent player requests Song 1 when the Page 1 countdown begins. If the browser blocks autoplay, it prompts the visitor to press Play.
   - Playback cycles through all three songs and continues across page changes; the controls are Play, Pause, and Next.

4. **Typography**
   - Google Fonts are loaded in `index.html`: Playfair Display for headings, Cormorant Garamond for letters, Bodoni Moda for selected highlights, Allura for signatures and short affectionate lines, and Manrope for supporting text.
   - Font stacks and responsive letter spacing are defined in `src/index.css`, with system fallbacks for offline or blocked font requests.

Deploy the generated `dist/` output to make these assets available to visitors. A local preview cannot verify a remote deployment; check the deployed HTTPS asset URLs after publishing.
