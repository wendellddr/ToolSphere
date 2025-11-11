---
title: "Directory & Launch Checklist"
goal: "Secure authoritative backlinks and early adopters by listing ToolSphere on curated directories and launch platforms."
---

## Core Launch Platforms

| Platform | URL | Account Type | Notes | Status |
| -------- | --- | ------------ | ----- | ------ |
| Product Hunt | https://www.producthunt.com | Maker account | Prepare assets (screenshots, 60-sec video, tagline). Schedule launch on Tuesday/Wednesday 12:01am PST. | ☐ |
| Indie Hackers | https://www.indiehackers.com | Free | Post in “Products” and “Milestones”. Include roadmap + screenshots. | ☐ |
| BetaList | https://betalist.com/submit | Free / Paid | Need 1-liner + description + founder photo. Lead time ~1–2 weeks. | ☐ |
| AlternativeTo | https://alternativeto.net/add | Free | Register ToolSphere, add features, pricing (Free), platform (Web). | ☐ |
| SaaSHub | https://www.saashub.com/submit | Free | Provide tagline, categories (Design Tools, Productivity). | ☐ |
| NoCode.Tech | https://nocode.tech/submit | Free | Highlight “no-code toolkit”. Provide use cases (image manipulation). | ☐ |
| Looria Tools | https://looria.com/add | Free | Focus on productivity angle. | ☐ |
| There’s An AI For That | https://theresanaiforthat.com/submit | Free | Tag as “Image Editing, Productivity”. Provide brief “100% browser, privacy-first” message. | ☐ |

## Assets to Gather

- 4 screenshots (hub, PrismaCut, Format Switch, landing page).  
- Logo in PNG + SVG (already in `/src/app/layout/logo`). Export high-res version.  
- 1 min product walkthrough video (optional for Product Hunt).  
- Short and long descriptions:
  - **Tagline (60 chars)**: “ToolSphere — AI imaging toolkit in your browser.”  
  - **Short (140 chars)**: “Remove backgrounds and convert images with private, browser-based tools. No uploads, no installs.”  
  - **Long (500 chars)**: Reuse README intro with mention of roadmap.
- Founder bio + headshot (for BetaList, newsletters).

## Submission Checklist

1. Confirm website is live with HTTPS + sitemap accessible.  
2. Run `npm run build:static` → deploy updated version.  
3. Prepare UTM-tagged links for tracking:  
   - `https://toolsphere.example.com/?utm_source=producthunt&utm_medium=launch&utm_campaign=q4`  
   - Duplicate per platform.  
4. Draft platform-specific copy:
   - Product Hunt makers comment.  
   - Indie Hackers milestone story (why built ToolSphere, technical stack).  
   - Reddit post template (`r/webdev`, `r/Design`, `r/SideProject`).  
5. Submit sequentially (no more than 2 platforms per day to manage responses).  
6. Record submission date + URL + status in this table (update ✓).

## Post-Submission Tasks

- Monitor inbox for approvals/feedback.  
- Reply quickly to comments on Product Hunt / Indie Hackers.  
- Share launch across social channels (Twitter, LinkedIn, relevant Discords).  
- Add published links to Search Console “Links” report tracking sheet.  
- After 2 weeks, evaluate referral traffic, conversions and adjust messaging.

