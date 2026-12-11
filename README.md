# Vistaar landing page

Landing page for Vistaar's corporate event photo and video work in Bengaluru. Built for Meta ads: no menu and no forms, only WhatsApp and Call.

## Run it locally
Open `index.html` in a browser, or serve the folder:

```
python -m http.server 5500
```

Then go to http://localhost:5500.

## Edit the details
Every `[bracket]` placeholder on the page comes from `CONFIG` at the top of `script.js`. That includes the WhatsApp number, phone, prices, rating, counts, address and GST.

## Match the page to the ad
Add `?event=` to the ad's link: `rr`, `townhall`, `fyend`, `launch`, `founder` or `inauguration`. The headline, the quote builder and the WhatsApp message then use that event.

## Before going live
- Replace the stock photos with real event photos, and add reel video links in each `data-video` attribute.
- Swap the text logo for the real logo.
- Paste the Meta Pixel snippet into the `<head>` of `index.html`. WhatsApp and Call taps already fire `Contact`.
- Fill in `privacy.html`.

## Files
- `index.html`: the page
- `styles.css`: styles; spacing and type sizes are set once in `:root`
- `script.js`: settings and behaviour
- `privacy.html`: privacy policy, which Meta ad review needs
