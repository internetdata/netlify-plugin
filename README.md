# [<img src="https://s3.internetdata.io/internetdata-public/brand/mark.svg" alt="InternetData" height="28"/>](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin) InternetData Netlify Template

[![release](https://img.shields.io/github/v/release/internetdata/netlify-plugin)](CHANGELOG.md)
[![license](https://img.shields.io/github/license/internetdata/netlify-plugin)](LICENSE)

The official [InternetData](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin) template for Netlify: an Edge Function that looks up every visitor before your site answers, and hands your functions who's behind the request. It can refuse visitors by country, network, company, or whether they come through a VPN, a proxy or Tor, and it works in front of any framework.

## Getting Started

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/internetdata/netlify-plugin)

1. Create a free API key, with no card, in the [InternetData console](https://app.internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin).
2. Click **Deploy to Netlify** above. Netlify copies this repository into your Git account, asks for the key and deploys the site.
3. Open the site. Its page shows what the lookup says about you. A new Netlify project often starts private, and then everyone but you gets Netlify's login page and a `401`: click **Make public** in the project to let visitors in.
4. Replace `public/` with your own site, and keep `netlify/edge-functions/internetdata.ts` and `lib/`.

To add it to a site you already have, copy `netlify/edge-functions/internetdata.ts` and `lib/` into its repository, run `npm install @internetdata/internetdata zod`, and add `INTERNETDATA_API_KEY` under **Project configuration** > **Environment variables**, with **Functions** among its scopes.

## Read the visitor

`readVisitor` gives a function what the edge function found:

```ts
import { readVisitor } from '../../lib/record.ts';

export default function prices(request: Request): Response {
    const visitor = readVisitor(request.headers);
    return Response.json({ currency: visitor?.result?.location.currency_code ?? 'USD' });
}
```

It travels on the `x-internetdata` request header as JSON, to your functions and to any site you proxy to. The edge function deletes any copy a visitor sends, so your code can trust it. The one exception is a deploy whose edge function can't run at all: Netlify then answers without it, on the request as the visitor sent it.

```json
{"ip":"185.65.134.1","matched":true,"signals":["vpn"],"result":{"ip":"185.65.134.1","is_vpn":true,"location":{"country":"NL","city":"Amsterdam"},"asn":{"asn":39351,"name":"31173 Services AB"}}}
```

`result` is the API's answer with the fields your plan includes, and a field it doesn't include is absent, never `false`. `matched` says whether the visitor matched your rules, and `signals` which ones. `exempt` is `verified-bot` for a crawler let through, and `error` says why a lookup failed.

## Settings

Out of the box no one is refused. Set these under **Project configuration** > **Environment variables**, with **Functions** among their scopes, then deploy again. Netlify doesn't give an edge function the variables in `netlify.toml`.

| Variable | Default | What it does |
| --- | --- | --- |
| `INTERNETDATA_API_KEY` | | Your API key |
| `BLOCK` | | Signals to act on, from the table below, separated by commas |
| `BLOCK_COUNTRIES` | | Countries to act on, as two-letter codes, such as `CU, IR, KP` |
| `ALLOW_COUNTRIES` | | The only countries to let through; set this or `BLOCK_COUNTRIES` |
| `BLOCK_ASNS` | | Networks to act on by AS number, such as `AS9009, AS14061` |
| `BLOCK_COMPANIES` | | Companies to act on by domain or full name, separated by semicolons, such as `example.com; Example Hosting, Inc.` |
| `ACTION` | `block` | `block` answers a visitor who matches with a `403`; `log` lets them through marked |
| `ALLOW_IPS` | | Addresses and ranges never looked up, such as `203.0.113.7, 2001:db8::/32` |
| `ALLOW_PATHS` | | Skip lookups for paths starting with one of these prefixes, such as `/webhooks/, /api/health`. A path that can lead outside the prefix, or a request with `X-Original-URL`, `X-Rewrite-URL`, `X-Script-Name`, `SCRIPT_NAME` or `PATH_INFO`, still gets checked unless the address is in `ALLOW_IPS` |
| `BLOCK_MESSAGE` | | The sentence a refused visitor reads, in place of one naming what was found |
| `FAIL_CLOSED` | `false` | `true` refuses visitors while the API can't be reached, and asks them to try again in a minute |
| `FORWARD` | `true` | Whether the answer reaches your functions |
| `TIMEOUT_MS` | `2500` | How long a lookup may hold a request before the visitor is let through |
| `CACHE_TTL` | `3600` | How long an answer is kept, in seconds |

## Signals

| Signal | Matches | Answered on |
| --- | --- | --- |
| `tor` | Any Tor node | a free key |
| `relay` | iCloud Private Relay and company web gateways, mostly ordinary people | a free key |
| `vpn` | Commercial and self-hosted VPN servers | a paid plan |
| `pubproxy` | Open proxies anyone can connect through | a paid plan that includes it |
| `resproxy` | Home connections rented out as proxies | a paid plan that includes it |
| `mobproxy` | Phone connections rented out as proxies | a paid plan that includes it |
| `dcproxy` | Proxies running in datacenters | a paid plan that includes it |
| `ispproxy` | Datacenter proxies on an internet provider's address space | a paid plan that includes it |
| `hosting` | Servers at hosting and cloud providers | a paid plan |
| `smtp` | Addresses that run a mail server | a paid plan that includes it |

Country and network rules work on a free key, and company rules on a paid plan that includes the company, at the volume you need. The [pricing page](https://internetdata.io/pricing?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin) says which plan answers what. A rule on something your plan doesn't answer never matches, and the edge function logs that once.

A crawler whose operator vouches for its address, such as Googlebot, is never refused, where your plan answers `bot`. Without that, let the ranges your search engines publish through with `ALLOW_IPS` before you act on `hosting` or let in only some countries. The log reminds you once. A privacy relay is judged as a relay alone, even where it runs on a hosting network or its address is also seen in a proxy pool.

## Costs and failures

An address's answer is kept for an hour in Netlify's cache, which every copy of the edge function in a region shares until you deploy again. Every path is checked, your framework's built files too, since many sites answer a path they don't know with a page. To leave a folder of files alone, name it in `ALLOW_PATHS`.

Netlify runs your framework's own edge functions before this one, so a page that one of them answers is never checked.

If the API doesn't answer within `TIMEOUT_MS`, or your quota is used up, the visitor goes through and the header says why, unless `FAIL_CLOSED` is `true`. After a refused key or a used-up quota, the API is asked again every half minute. A setting that's wrong stops the edge function checking anyone until it's fixed, and its log names it.

## What it sends

The visitor's IP address, with your API key, to `https://api.internetdata.io`. Nothing else about the visitor leaves your site.

## Development

`npm install`, then `npx netlify-cli dev`. Every visitor is `127.0.0.1` there, a private address, so nothing is looked up. `npm test` runs the edge function against a stand-in for the API, and `npm run e2e` runs the site under `netlify dev`.

## Other Libraries

There are official InternetData client libraries available for many languages including PHP, Python, Go, Java, and Ruby. See our GitHub at https://github.com/internetdata for more.

## About InternetData

Geolocation, anonymity, ownership, network, service and domain data for any IP address, AS or domain, by API or as databases you download.

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://s3.internetdata.io/internetdata-public/brand/logo-dark.svg"><img src="https://s3.internetdata.io/internetdata-public/brand/logo.svg" alt="InternetData" height="40"/></picture>](https://internetdata.io/?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin)

## License

This project is licensed under the [MIT License](LICENSE).
