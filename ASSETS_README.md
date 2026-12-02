# Adding Abi's Photo & Video Assets

Before opening or deploying the website, place Abi's personal media files inside the `public/assets/` folder:

1. **Abi's Photograph (Page 7 - Particle Portrait)**
   - Place the photo at `public/assets/abi-portrait.jpg` (also supports `.png`, `.jpeg`, or `.webp` with the filename `abi-portrait`).
   - Page 7 automatically loads this project asset, pre-processes it into a high-detail black-and-white charcoal/pencil portrait, and animates thousands of glowing white particles assembling into her face within 3 seconds.

2. **Special Birthday Video (Page 8 - A Special Video for Abi)**
   - Place the video file at `public/assets/abi-special-video.mp4` (also checks `public/abi-special-video.mp4`).
   - Page 8 plays the exact uploaded video responsively in its original aspect ratio, muted initially for autoplay compatibility with a sound toggle and replay controls.

> Note: If you want to preview Page 7 or Page 8 immediately before copying the files into `public/assets/`, both pages also provide a subtle local file picker fallback when the project asset file is not yet present.
