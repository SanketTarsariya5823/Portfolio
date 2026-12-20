# 🛡️ Sanket Tarsariya | SOC Analyst Portfolio

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![No Dependencies](https://img.shields.io/badge/Dependencies-None-3ddc97?style=for-the-badge)
![Security](https://img.shields.io/badge/Strict-CSP-a78bfa?style=for-the-badge)

<!-- Add your live site link here once it is published, for example: -->
<!-- 🌐 **Live site:** https://your-username.github.io/your-repo/ -->

## 👋 Introduction

I'm **Sanket Tarsariya**, a Cyber Security postgraduate (MSc, FHM Germany) building practical skills in **SOC operations, SIEM monitoring, alert triage and defensive security**. I'm based in Germany and open to entry-level SOC analyst roles.

This repository contains the source code of my personal portfolio website. The site is designed like a **SOC console**: it shows my profile, toolkit, home lab, projects and timeline in a security-operations style.

## ✨ What the website includes

- **Overview:** profile header, key facts and a live event stream with severity counters (simulated sample data, clearly labelled)
- **Analyst profile:** education, experience and areas of study
- **Technical toolkit:** security, systems, programming and data skills, tagged by where I used them (Lab, Academic, Project)
- **Alert triage walkthrough:** an interactive demo of how I approach alerts such as failed logons, suspicious PowerShell and SSH password guessing, mapped to MITRE ATT&CK
- **Home lab:** a data-flow diagram of my Wazuh, Sysmon, Windows and Ubuntu lab
- **Case files:** my projects, including Splunk monitoring, Windows brute-force detection and phishing investigation
- **Timeline and certifications**
- **Contact form** that sends messages straight to my inbox
- **Responsive layout** with a top menu that collapses on phones, plus keyboard and screen-reader support

## 🔒 Security features

- Strict **Content Security Policy** (scripts and styles only from this site)
- **No third-party scripts**, fonts, analytics or trackers, and no cookies or browser storage
- Dynamic content built with `textContent` only (no `innerHTML`), which avoids the usual XSS path
- External links use `rel="noopener noreferrer"`; referrer policy is `no-referrer`
- Contact form input is validated, length-limited and cleaned, with a hidden bot trap
- `_headers` file adds HSTS, `X-Content-Type-Options`, `frame-ancestors` and more on **Netlify / Cloudflare Pages**
- `.well-known/security.txt` provides a security contact

## 📁 Project structure

```
├── index.html            # Page content
├── styles.css            # Styling (SOC console theme)
├── script.js             # Menu, event stream, alert triage, contact form
├── config.js             # Site settings (email, GitHub, form link)
├── favicon.svg           # Site icon
├── _headers              # Security headers (Netlify / Cloudflare Pages)
├── robots.txt
└── .well-known/
    └── security.txt      # Security contact
```

## 🚀 Run locally

No build tools or installation needed.

1. Download or clone this repository.
2. Open `index.html` in your browser.

Or run a small local server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## 🌐 Deploy

**GitHub Pages**
1. Go to the repository **Settings → Pages**.
2. Under *Build and deployment*, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
3. Wait a minute. GitHub shows the live link on the same page.

GitHub Pages can't send custom HTTP headers, so the site relies on the Content Security Policy inside `index.html`. For the full header set, deploy on **Netlify** or **Cloudflare Pages** (both free), which use the included `_headers` file.

## ⚙️ Configuration

Edit `config.js`:

```js
window.SITE_CONFIG = {
  email: "",         // your contact email (fallback if the form service is unavailable)
  github: "",        // your GitHub profile URL (leave "" to hide)
  formEndpoint: ""   // your Formspree form link, e.g. https://formspree.io/f/xxxxxxxx
};
```

## 📬 Contact

- 💼 LinkedIn: [sanket-tarsariya](https://www.linkedin.com/in/sanket-tarsariya-049530320/)

---

<sub>Built with plain HTML, CSS and JavaScript. The live event stream and alert examples on the site are simulated for illustration and are not real alerts.</sub>
