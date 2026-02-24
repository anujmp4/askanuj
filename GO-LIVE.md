# Put ask.anuj live (Vercel)

## Option 1: Deploy from your terminal (fastest)

1. Open **Terminal** and run:

   ```bash
   cd "/Users/anujgupta/Desktop/work folder - ask anuj"
   npx vercel
   ```

2. First time only: when it says **Log in**, it will open your browser — sign in to Vercel (or create a free account).

3. When it asks:
   - **Set up and deploy?** → **Y**
   - **Which scope?** → press Enter (your account)
   - **Link to existing project?** → **N**
   - **Project name?** → press Enter (uses `work-folder-ask-anuj`) or type `ask-anuj`
   - **Directory?** → press Enter (current folder)

4. When it finishes, you’ll see a URL like:
   ```text
   https://work-folder-ask-anuj-xxxx.vercel.app
   ```
   That’s your live link — share it and anyone can send you messages.

---

## Option 2: Deploy from the Vercel website (with GitHub)

1. Push this folder to a **GitHub** repo.
2. Go to [vercel.com/new](https://vercel.com/new).
3. **Import** the repo.
4. Click **Deploy** (no settings needed).
5. Use the URL Vercel gives you.

---

**Important:** Your Supabase keys are in `config.js`. They’re included when you deploy, so the live site will save and load questions from your database. Don’t remove or commit `config.js` to a **public** repo if you don’t want the anon key visible (it’s designed to be public; RLS keeps the DB safe).
