# EPGP-18 Planner — isolated staging

This repository hosts a separate GitHub Pages staging copy of the EPGP-18 Planner.

- Staging URL: https://ahtaysham.github.io/EPGP-18-Staging/
- Source: isolated staging snapshot from EPGP-18 branch `deploy/github-pages-staging`
- Production Netlify deployment and production Supabase configuration are not managed here.

## Deployment
GitHub Actions deploys this static site to GitHub Pages on pushes to `main`, manual dispatch, and hourly PostHog aggregate refreshes. Enable **Settings → Pages → Build and deployment → GitHub Actions** for this repository only.

## Authentication and data
The frontend uses the existing Supabase project URL and public publishable key. A publishable key is intended for browser use; security depends on correctly configured Row Level Security policies. Before testing sign-in, add this staging URL to Supabase Auth's allowed redirect URLs. Do not change the production Site URL or remove existing redirect URLs.

## Exclusions
The V2 preview page containing embedded WhatsApp group invitation URLs, Netlify Functions, and Supabase migration/setup files are intentionally not copied into this public staging repository. The cohort planner entry page remains available. Privileged API keys must never be placed in this repository.
