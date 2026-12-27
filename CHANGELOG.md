# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 1.0.5 - 2026-12-27

### Fixes

- Say in the log when `BLOCK_COMPANIES` reads names with only commas between them, such as `Example Inc, Acme Inc`, as one company. Put a semicolon between two ([`b924c68`](https://github.com/internetdata/netlify-plugin/commit/b924c680eee3407ac232b9925e6542e27abcc398))
- Take an `INTERNETDATA_BASE_URL` with an `@` in its path, which was refused as a login ([`7236144`](https://github.com/internetdata/netlify-plugin/commit/7236144cb8ecccd27819110a80eb8f554d8fa345))
- Take SDK 3.9.1, which recognizes four more crawlers ([`66f331f`](https://github.com/internetdata/netlify-plugin/commit/66f331f2135c627e17c7427ce8e9504de17e1061))

## 1.0.4 - 2026-12-26

### Fixes

- Drop a visitor's own copy of the `X-InternetData` header when its name holds any mark a web server reads as a dash, such as `~` ([`42c74e2`](https://github.com/internetdata/netlify-plugin/commit/42c74e24d8d2b5e11e5ccee2ca5f58a2139ca792))
- Take SDK 3.9.0, and name an `INTERNETDATA_BASE_URL` with a login in it as a wrong setting ([`42c74e2`](https://github.com/internetdata/netlify-plugin/commit/42c74e24d8d2b5e11e5ccee2ca5f58a2139ca792)), ([`39b8d91`](https://github.com/internetdata/netlify-plugin/commit/39b8d916683866a406811063f4d5ab1104dc3cee))

## 1.0.3 - 2026-12-24

### Fixes

- Drop a visitor's own copy of the `X-InternetData` header when its name is spelled with a dot, which PHP reads as the same name ([`1b57149`](https://github.com/internetdata/netlify-plugin/commit/1b57149bb87b7b80b4f31a9893e3fab4b3cc4434))
- Stop holding each new visitor for the whole time limit in an outage where the API answers with an error page, or with headers alone ([`c78607b`](https://github.com/internetdata/netlify-plugin/commit/c78607bfab99a4fc119b80792223f4df4445b5e9))

## 1.0.2 - 2026-12-24

### Fixes

- Go on judging an address whose answer is kept while the API is down, rather than letting it through ([`deafbbd`](https://github.com/internetdata/netlify-plugin/commit/deafbbdacecdd328622b304174a9836238a24078))
- Name the visitor's address in the record and the log of a lookup that failed during an outage, and have one lookup try the API after each rest ([`deafbbd`](https://github.com/internetdata/netlify-plugin/commit/deafbbdacecdd328622b304174a9836238a24078))
- Say in the log that a visitor was refused, not let through, when a lookup fails under `FAIL_CLOSED` ([`deafbbd`](https://github.com/internetdata/netlify-plugin/commit/deafbbdacecdd328622b304174a9836238a24078))
- Take a company whose name holds a domain in `BLOCK_COMPANIES`, such as `Amazon.com, Inc.`, which stopped every check ([`deafbbd`](https://github.com/internetdata/netlify-plugin/commit/deafbbdacecdd328622b304174a9836238a24078))

## 1.0.1 - 2026-12-24

### Fixes

- Never refuse a visitor on iCloud Private Relay, WARP or a company gateway as a proxy: `relay` alone decides about them ([`f8f3e2c`](https://github.com/internetdata/netlify-plugin/commit/f8f3e2cdf1feeaa4fbd6c320efbac3126cdf583c))
- Log a failed lookup and a refused key once a minute, rather than once ([`f8f3e2c`](https://github.com/internetdata/netlify-plugin/commit/f8f3e2cdf1feeaa4fbd6c320efbac3126cdf583c))

## 1.0.0 - 2026-12-23

### Features

- Look up every visitor in a Netlify Edge Function, and refuse the ones your rules match ([`ff8bc39`](https://github.com/internetdata/netlify-plugin/commit/ff8bc39ada0d64a3e97149dc749682c0c38f9ab0))
