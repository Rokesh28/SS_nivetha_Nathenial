# Shared Guestbook Setup (Google Sheets Backend)

The wishes wall uses the **same Google Sheet** as your Rokesh & Sara wedding invitation (`1eTme-13t-JilixKxIlgXKGdK6IZzqbk5pTin-F3xoJ4`), automatically creating a separate tab named **`NivethaNathanielWishes`** so both invitations stay cleanly separated without touching the existing `Wishes` tab.

## One-time setup (~1 minute)

1. Go to [script.google.com](https://script.google.com/) (signed into the same Google account that owns your wedding sheet) and click **New project**.
2. Name the project `Nivetha & Nathaniel Wishes`, delete the starter code, and paste the full contents of `wishes-apps-script.gs`.
   - `SPREADSHEET_ID` is already set to your existing spreadsheet, and `SHEET_NAME` is set to `'NivethaNathanielWishes'`.
3. Click **Save**, then click **Deploy → New deployment**.
4. Choose type **Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Click **Deploy**, authorize Google Sheets access, and copy the **Web app URL** (ends with `/exec`).
6. Paste that `/exec` URL into `guestbook-config.js`:
   ```js
   window.WEDDING_WISHES_ENDPOINT = 'https://script.google.com/macros/s/YOUR_URL_HERE/exec';
   ```
7. Refresh the page (or push to GitHub for Vercel) — the `NivethaNathanielWishes` tab will be created automatically on first load, and every guest's wish will save there and appear live on the invitation!
