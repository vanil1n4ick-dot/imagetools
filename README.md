# ImageTools

A static, browser-based image tools website starter.

## Run locally
No build tools are required. Open `index.html` in a browser, or run a local static server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Current functionality
- Responsive landing page
- English / Ukrainian language toggle
- Dark / light theme toggle
- Working image compressor (JPG, PNG, WebP input; WebP, JPG, PNG output)
- 16 more tools: Resizer, WebP/PNG/JPG converters, Rotator, Flipper, Base64, Color Picker, Aspect Ratio, QR Generator (URL, Text, Wi-Fi, Email, Phone, SMS), QR Decoder (`tools.js`, libraries in `vendor/`)
- Drag-and-drop image selection
- Local browser processing; files are not uploaded
- Privacy and Terms draft pages
- Basic robots.txt and sitemap.xml

## Before publishing
1. Replace every `example.com` with your real domain.
2. Replace `hello@example.com` with a real contact address you control.
3. Review and adapt the legal pages; they are drafts, not legal advice.
4. Add real tool pages and unique SEO content as each tool is implemented.
5. Add analytics only after choosing a provider and implementing appropriate consent/privacy controls.
6. Apply for AdSense only when the site has substantial original content and meets current program policies. Account/payment setup for a publisher under 18 must be handled by a parent or guardian.
7. Do not publish placeholder ad IDs or fake analytics data.

## Deployment
This is a static site. It can be deployed to GitHub Pages or Cloudflare Pages. For a custom domain, update canonical URLs, Open Graph metadata, `robots.txt`, and `sitemap.xml`.
