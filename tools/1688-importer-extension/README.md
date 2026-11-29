# Plug HQ 1688 Importer Extension (MV3)

## Install
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this folder: `tools/1688-importer-extension`

## Configure
1. Click extension icon > **Configure app URL / secret**
2. App URL: `http://localhost:3000` (or deployed app URL)
3. Shared secret: value of `IMPORTER_SHARED_SECRET` from app `.env.local`
4. Save

## Use
1. Log into 1688 in Chrome.
2. Open a product page: `https://detail.1688.com/offer/...`
3. Click the extension icon.
4. Click **Send to Plug HQ**.
5. Open Plug HQ admin `/admin/import` and review the draft.

## Notes
- Extraction is heuristic-based because 1688 markup changes frequently. Review all fields before publishing.
- Images are extracted as source URLs; the app should download/store selected images before publish.
- For localhost dev, set `IMPORTER_SHARED_SECRET` in `.env.local` and the same value in extension options.
