# Deployment Guide: Faceless AI Video Engine

This application is a full-stack Express + Vite app. Here is how to deploy it to dynamic hosting platforms.

## Option 1: Vercel (Serverless)
Vercel is great for the frontend and API routes.
1. **Export Code:** Go to **Settings > Export to GitHub** in AI Studio.
2. **Import to Vercel:** Connect your GitHub repo to Vercel.
3. **Environment Variables:** Add `GEMINI_API_KEY` in the Vercel dashboard.
4. **Build Settings:** 
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

## Option 2: Railway / Render (Persistent Server)
Recommended if you plan to add heavy video processing (FFmpeg) later.
1. **Export Code:** Export to GitHub.
2. **Create New Project:** Select "Deploy from GitHub repo".
3. **Railway** will automatically detect the `package.json` and run `npm run build` followed by `npm start`.
4. **Environment Variables:** Add `GEMINI_API_KEY` and `PORT`.

## Option 3: AI Studio (Built-in)
You are already running on Cloud Run! 
- Click the **Share** button in the top right to get a public URL immediately.
- This is the most "dynamic" and integrated way to host this specific app.

### Critical Note on Video Processing
If you implement real `moviepy` or `ffmpeg` logic on the server, Vercel's 10-second timeout (Hobby plan) might be too short. **Railway** or **Render** are better for long-running video assembly tasks.
