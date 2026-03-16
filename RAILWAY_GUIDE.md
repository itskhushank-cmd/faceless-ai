# 🚂 Step-by-Step: Deploying to Railway for Beginners

Since you "know nothing," follow these exact steps. Railway is a website that will take your code and keep it running 24/7 so anyone can visit your app.

### Step 1: Get your code onto GitHub
Railway works best if your code is on GitHub.
1. Look at the top right of this screen (AI Studio).
2. Click the **Settings** (Gear icon).
3. Click **Export to GitHub**.
4. Follow the prompts to create a new "Repository" (name it something like `my-video-app`).

### Step 2: Create a Railway Account
1. Go to [Railway.app](https://railway.app/).
2. Click **Login** and choose **GitHub**. This connects your accounts.

### Step 3: Start the Deployment
1. On your Railway Dashboard, click **+ New Project**.
2. Click **Deploy from GitHub repo**.
3. Select the repository you just created (`my-video-app`).
4. Click **Deploy Now**.

### Step 4: Add your "Secrets" (Very Important!)
Your app won't work unless you give Railway your Gemini API Key.
1. In Railway, click on your project/service.
2. Click the **Variables** tab.
3. Click **+ New Variable**.
4. Add these two:
   - **Variable Name:** `GEMINI_API_KEY`
   - **Value:** (Paste your key from AI Studio here)
5. Add another one:
   - **Variable Name:** `PORT`
   - **Value:** `3000`
6. Railway will automatically restart your app with these keys.

### Step 5: Get your Website Link
1. Click the **Settings** tab in Railway.
2. Look for **Networking** or **Public Networking**.
3. Click **Generate Domain**.
4. You will get a link like `my-video-app.up.railway.app`. **That is your live website!**

---

### Why Railway?
Railway is great because it doesn't "sleep" like some other free sites. It will keep your video engine ready to go whenever you need it.
