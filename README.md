# UniPass website

Student discount membership for LIU students: sign up, pay $5 per semester with Whish, get a QR pass. English and Arabic.

## Go live: 5 steps

### 1. Create the backend (free)
1. Go to https://supabase.com, sign up, and click **New project** (any name, choose a database password, pick the closest region).
2. When it finishes, open **SQL Editor > New query**, paste all of `schema.sql`, and click **Run**.

### 2. Connect the site
1. In Supabase open **Project Settings > API**.
2. Copy **Project URL** and the **anon public** key into `config.js` (replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY`).
3. Also check `WHISH` in `config.js` is the number students should pay.

### 3. Put it on GitHub
```bash
cd unipass
git init
git add .
git commit -m "UniPass website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/unipass.git   # create the empty repo on github.com first
git push -u origin main
```
The anon key is safe to publish; the database rules in `schema.sql` protect the data. Never commit the `service_role` key.

### 4. Publish the site (free)
Option A, GitHub Pages: repo **Settings > Pages > Deploy from a branch > main / (root)**. Your link will be `https://YOUR_USERNAME.github.io/unipass/`.
Option B, Vercel: import the repo at vercel.com and deploy (no settings needed).

### 5. Final setup (important)
1. In Supabase **Authentication > URL Configuration**, set **Site URL** to your published link (and add it to Redirect URLs).
2. In **Authentication > Providers > Email**, keep **Confirm email** turned ON. This is what proves a student owns their LIU email.
3. Sign up on your live site with your own LIU email, confirm it, then run this in the SQL Editor to make yourself admin:
```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'YOUR_LIU_EMAIL');
```
4. Log in again: an **Admin** link appears. There you approve payments, add partners, and hide the sample brands.

## How it works day to day
- Student signs up, pays via Whish, enters the Whish reference.
- You see it under **Admin > Pending payments**, check it in Whish, press **Approve**. The pass is active for 4 months.
- The student's QR opens the verify page on any phone camera. Partner staff press **Verify** (or type the member code at `#/verify`).

## Test checklist
Sign up > confirm email > log in > submit a payment > approve in Admin > see the QR and the full offers > open the QR link and verify.

## Files
`index.html` page shell and styles, `app.js` all pages and logic, `config.js` your settings, `schema.sql` database, `logo.png`.
