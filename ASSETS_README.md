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

Deploy the generated `dist/` output to make these assets available to visitors. A local preview cannot verify a remote deployment; check the deployed HTTPS asset URLs after publishing.
