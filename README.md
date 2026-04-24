# Deal & Structure — Quick Deploy

## The fix

Upload these **7 files** (no folders) to your GitHub repo. Just files, no subfolders, no dragging folders around.

## Steps

### If you already have a failing repo:
1. Go to your GitHub repo (`github.com/YOUR-USERNAME/deals-flashcards`)
2. Delete the repo: **Settings** → scroll to bottom → **"Delete this repository"** → confirm
3. Follow the fresh steps below

### Fresh deploy:
1. Go to [github.com](https://github.com) → **"+"** top-right → **New repository**
2. Name it `deals-flashcards`, keep Public, don't check any init boxes
3. Click **Create repository**
4. Click **"uploading an existing file"**
5. Open the unzipped folder in Finder. You should see exactly 7 files:
   - `App.jsx`
   - `main.jsx`
   - `index.css`
   - `index.html`
   - `package.json`
   - `vite.config.js`
   - `.gitignore`
6. If you don't see `.gitignore`, press **Cmd+Shift+.** in Finder to show hidden files
7. Select all 7 files (Cmd+A), drag into the GitHub upload zone
8. Scroll down, click **Commit changes**
9. Go to [vercel.com](https://vercel.com) → Add New → Project → Import `deals-flashcards`
10. Click **Deploy**. Wait 60 seconds.

Done.

## Adding to iPhone

1. Open the Vercel URL in **Safari** (not Chrome)
2. Tap Share icon → **Add to Home Screen**
