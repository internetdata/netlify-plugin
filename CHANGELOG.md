# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 1.0.1 - 2026-12-24

### Fixes

- Never refuse a visitor on iCloud Private Relay, WARP or a company gateway as a proxy: `relay` alone decides about them ([`f8f3e2c`](https://github.com/internetdata/netlify-plugin/commit/f8f3e2cdf1feeaa4fbd6c320efbac3126cdf583c))
- Log a failed lookup and a refused key once a minute, rather than once ([`f8f3e2c`](https://github.com/internetdata/netlify-plugin/commit/f8f3e2cdf1feeaa4fbd6c320efbac3126cdf583c))

## 1.0.0 - 2026-12-23

### Features

- Look up every visitor in a Netlify Edge Function, and refuse the ones your rules match ([`ff8bc39`](https://github.com/internetdata/netlify-plugin/commit/ff8bc39ada0d64a3e97149dc749682c0c38f9ab0))
