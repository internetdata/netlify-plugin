# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 1.0.18 - 2027-01-02

### Fixes

- Take `s.r.l`, `s.p.a` or `b.v` in lowercase behind a company's name in `BLOCK_COMPANIES`, as in `Example Hosting, s.r.l`. It was refused as a wrong setting, and then every visitor got in ([`f102959`](https://github.com/internetdata/netlify-plugin/commit/f1029593035ad41f59926d0de627891b5997dbf2))
- Check the visitor at more spellings of a path out of `/assets`, such as `/assets/img..%E9/admin` and `/assets/img..%00x` ([`9fd1d24`](https://github.com/internetdata/netlify-plugin/commit/9fd1d24320c75529863040de4934f082419595e8))

## 1.0.17 - 2027-01-02

### Fixes

- Check the visitor at a path such as `/assets../admin` when `/assets` is allowed. A server that puts a folder in the prefix's place could open a folder beside it with no check ([`7d91c10`](https://github.com/internetdata/netlify-plugin/commit/7d91c103616331b4ae76d3d7f5c3d5b6cf0546d9), [`d7f372e`](https://github.com/internetdata/netlify-plugin/commit/d7f372ebac1c4e85237950bec81c09acf580fbe1))
- After an allowed prefix that ends in a dot, check the visitor where a server could stop reading the path behind a space or a stray byte too ([`7d91c10`](https://github.com/internetdata/netlify-plugin/commit/7d91c103616331b4ae76d3d7f5c3d5b6cf0546d9))

## 1.0.16 - 2027-01-01

### Fixes

- Check the visitor when an allowed prefix ends in a dot and the server can stop reading the path there. ([`187a842`](https://github.com/internetdata/netlify-plugin/commit/187a8422d4aad8082930ace1a0c2c9a7c89a3d5e))
- File names that start with a dot and a space still match, even with a percent sign in the name ([`916fe52`](https://github.com/internetdata/netlify-plugin/commit/916fe5262f90afe88f81c173d986871ba45673f3))

## 1.0.15 - 2026-12-31

### Fixes

- Check visitors when the server can strip an allowed prefix using `X-Script-Name` ([`10292b0`](https://github.com/internetdata/netlify-plugin/commit/10292b02c2450bcaad5f5d94ccc1ccfadcf0f995))
- Check the last part of an allowed prefix for a dot even when it is encoded, without looking up ordinary files deeper in that folder ([`10292b0`](https://github.com/internetdata/netlify-plugin/commit/10292b02c2450bcaad5f5d94ccc1ccfadcf0f995))

## 1.0.14 - 2026-12-31

### Fixes

- Check the visitor when a header can send a request for an allowed path to a different page. An address you allowed still gets through ([`8fbb5ba`](https://github.com/internetdata/netlify-plugin/commit/8fbb5ba7e3284ce773806dbbdb4e0807aac6e6d4))
- Check more paths that can leave an allowed directory and leave file names with a dot beside an emoji alone ([`8fbb5ba`](https://github.com/internetdata/netlify-plugin/commit/8fbb5ba7e3284ce773806dbbdb4e0807aac6e6d4))

## 1.0.13 - 2026-12-31

### Fixes

- Look up more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/.%C2.%E9admin` and `/webhooks/%c0%ae%c0%ae%c0%c0admin` ([`c3f7e21`](https://github.com/internetdata/netlify-plugin/commit/c3f7e215511981037ba6cfaebf6c63311ffb47e0), [`587945c`](https://github.com/internetdata/netlify-plugin/commit/587945cd3db1b3a3436c45e38d1317009ce3295a))
- Leave names such as `%8A.%8A.%8Akoda.pdf` alone under `ALLOW_PATHS`, where every initial is an accent in an old encoding ([`c3f7e21`](https://github.com/internetdata/netlify-plugin/commit/c3f7e215511981037ba6cfaebf6c63311ffb47e0))

## 1.0.12 - 2026-12-30

### Fixes

- Check a visitor whose path under `ALLOW_PATHS` is more than some 100,000 characters long. The check failed on one, so whoever sent it got in ([`d1dc015`](https://github.com/internetdata/netlify-plugin/commit/d1dc01538977dd8db0ec6267515989390e4b25d0))
- Look up more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/%u00c0%ud841%u00ae%u00c0%ud841%u00ae/admin`, and `/files/..%00x` where the allowed path is `/files/.` ([`d1dc015`](https://github.com/internetdata/netlify-plugin/commit/d1dc01538977dd8db0ec6267515989390e4b25d0), [`5d17827`](https://github.com/internetdata/netlify-plugin/commit/5d17827bc19cf20ffc26243fbbaa712685a25aee))
- Leave names such as `%C9.%C9.%C9tude.pdf` alone under `ALLOW_PATHS`, where every initial is an accent in an old encoding ([`d1dc015`](https://github.com/internetdata/netlify-plugin/commit/d1dc01538977dd8db0ec6267515989390e4b25d0))
- Stop saying to write the `@` in an `INTERNETDATA_BASE_URL` as `%40`. Where a password holds a slash, that sent your key to another host ([`d1dc015`](https://github.com/internetdata/netlify-plugin/commit/d1dc01538977dd8db0ec6267515989390e4b25d0))
- Take the InternetData library's 3.11.0, which recognizes more crawlers. It refuses every `INTERNETDATA_BASE_URL` with an `@` past its host, so one with an `@` in its path is a wrong setting now ([`d1dc015`](https://github.com/internetdata/netlify-plugin/commit/d1dc01538977dd8db0ec6267515989390e4b25d0))

## 1.0.11 - 2026-12-29

### Fixes

- Read any path under `ALLOW_PATHS` in milliseconds. One request with a crafted path could keep the function busy until the platform stopped it ([`4e8bf1b`](https://github.com/internetdata/netlify-plugin/commit/4e8bf1bbe60f35c7f8be3c352659426e75b743e7), [`1866082`](https://github.com/internetdata/netlify-plugin/commit/1866082a109d33c842e2847ac694cf5f509db302))
- Leave long ordinary paths alone under `ALLOW_PATHS`. One past 4096 characters was looked up, such as a signed token, and its visitor could be refused ([`4e8bf1b`](https://github.com/internetdata/netlify-plugin/commit/4e8bf1bbe60f35c7f8be3c352659426e75b743e7), [`1866082`](https://github.com/internetdata/netlify-plugin/commit/1866082a109d33c842e2847ac694cf5f509db302))
- Look up more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/%c0%c0%ae%c0%c0%ae/admin` ([`4e8bf1b`](https://github.com/internetdata/netlify-plugin/commit/4e8bf1bbe60f35c7f8be3c352659426e75b743e7), [`1866082`](https://github.com/internetdata/netlify-plugin/commit/1866082a109d33c842e2847ac694cf5f509db302))
- Take an `INTERNETDATA_BASE_URL` with an `@` in its path wherever the InternetData library takes it. 1.0.10 called every one a wrong setting, and then checked nobody ([`1866082`](https://github.com/internetdata/netlify-plugin/commit/1866082a109d33c842e2847ac694cf5f509db302))
- Take `s.as, example.com; example.net` in `BLOCK_COMPANIES` as the three domains it names ([`1866082`](https://github.com/internetdata/netlify-plugin/commit/1866082a109d33c842e2847ac694cf5f509db302))

## 1.0.10 - 2026-12-29

### Fixes

- Leave ordinary file names alone under `ALLOW_PATHS`. One with a full-width sign, a percent sign or an accent in an old encoding, such as `50％.pdf`, was looked up, and its visitor could be refused ([`7107df7`](https://github.com/internetdata/netlify-plugin/commit/7107df7c5d12207236671a3a8744fcb84eb9a45f), [`b9f1c9e`](https://github.com/internetdata/netlify-plugin/commit/b9f1c9e8d12c685b3a4b8d93d93dd486c0347c9c), [`afef983`](https://github.com/internetdata/netlify-plugin/commit/afef98346a5bec465c034bd4615f1f2eb0a41736))
- Look up more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/%ef%b8%b0/admin`, and any that is too long or too tangled to read through ([`7107df7`](https://github.com/internetdata/netlify-plugin/commit/7107df7c5d12207236671a3a8744fcb84eb9a45f), [`b9f1c9e`](https://github.com/internetdata/netlify-plugin/commit/b9f1c9e8d12c685b3a4b8d93d93dd486c0347c9c), [`afef983`](https://github.com/internetdata/netlify-plugin/commit/afef98346a5bec465c034bd4615f1f2eb0a41736))
- Name an `INTERNETDATA_BASE_URL` with an `@` in its path as a wrong setting. The InternetData library refuses one from this version on, and every visitor would have been let through ([`b9f1c9e`](https://github.com/internetdata/netlify-plugin/commit/b9f1c9e8d12c685b3a4b8d93d93dd486c0347c9c))
- Take `Example.com, S.R.L;` as one company in `BLOCK_COMPANIES`, as the semicolon after it says ([`b9f1c9e`](https://github.com/internetdata/netlify-plugin/commit/b9f1c9e8d12c685b3a4b8d93d93dd486c0347c9c), [`afef983`](https://github.com/internetdata/netlify-plugin/commit/afef98346a5bec465c034bd4615f1f2eb0a41736))
- Take the InternetData library's 3.10.1, which recognizes three more crawlers ([`7107df7`](https://github.com/internetdata/netlify-plugin/commit/7107df7c5d12207236671a3a8744fcb84eb9a45f))

## 1.0.9 - 2026-12-28

### Fixes

- Look up more paths that can step out of `ALLOW_PATHS`: ones with a dot or slash encoded twice in part (`/webhooks/..%e0%2580%25afadmin`), in broken UTF-8, or written as a look-alike such as the full-width dot. A visitor you refuse could get in with one on a server that still takes it for one ([`c453c37`](https://github.com/internetdata/netlify-plugin/commit/c453c37c4aec88a885ae5ffa2a3a151297fb300a), [`9b959da`](https://github.com/internetdata/netlify-plugin/commit/9b959da32e5ceba5264e613e859853b393022ca3), [`e320d8c`](https://github.com/internetdata/netlify-plugin/commit/e320d8c29581227827322dae6afc453114125650))
- Take a domain and a legal form with dots, such as `Example.com, S.R.L`, in `BLOCK_COMPANIES` again. It switched every check off since the last release ([`9b959da`](https://github.com/internetdata/netlify-plugin/commit/9b959da32e5ceba5264e613e859853b393022ca3), [`e320d8c`](https://github.com/internetdata/netlify-plugin/commit/e320d8c29581227827322dae6afc453114125650))
- Leave `INTERNETDATA_BASE_URL` out of the log when an address with a zone, such as `fe80::1%x`, is answered as a bad request. A visitor can write one where the app runs off its platform ([`c453c37`](https://github.com/internetdata/netlify-plugin/commit/c453c37c4aec88a885ae5ffa2a3a151297fb300a))

## 1.0.8 - 2026-12-28

### Fixes

- Look up every path that can step out of `ALLOW_PATHS`, whatever is written between or in place of its dots. `/webhooks/..%20x`, `/webhooks/%2%00e%2%00e%00x` and `/webhooks/%c0%ae%c0%ae/admin` got past, so a visitor you refuse could get in that way ([`4755f7e`](https://github.com/internetdata/netlify-plugin/commit/4755f7e6779ef0a59a73c3b59ceec3e25b6ad1a4), [`04b779d`](https://github.com/internetdata/netlify-plugin/commit/04b779d0a1c5508746fa3088246a194480496172))
- Rest the lookups for half a minute when a gateway answers three in a row with a refusal page of its own. Each visitor waited for one ([`4755f7e`](https://github.com/internetdata/netlify-plugin/commit/4755f7e6779ef0a59a73c3b59ceec3e25b6ad1a4))
- Say in the log when every lookup is answered as a bad request, as with a wrong `INTERNETDATA_BASE_URL`. Nobody was checked and nothing said so ([`04b779d`](https://github.com/internetdata/netlify-plugin/commit/04b779d0a1c5508746fa3088246a194480496172))
- Take a company that ends in a legal form with dots, such as `Example Hosting, S.R.L`, in `BLOCK_COMPANIES`. It switched every check off ([`04b779d`](https://github.com/internetdata/netlify-plugin/commit/04b779d0a1c5508746fa3088246a194480496172))

## 1.0.7 - 2026-12-28

### Fixes

- Look up a path that steps out of `ALLOW_PATHS` in front of a `%00`, such as `/webhooks/..%00x`. A server that stops reading there takes it for `/`, and it was taken for one under `/webhooks/` ([`96d2806`](https://github.com/internetdata/netlify-plugin/commit/96d2806e6d7376d5fb2a0bed7d4024866088274f), [`0252178`](https://github.com/internetdata/netlify-plugin/commit/025217845633ff31edbf6ffdb1e20ce06f03664d))
- Cut a name in the `X-InternetData` header only where leaving out the rest isn't enough, and never in the middle of a character. PHP refused the whole header over half of one ([`96d2806`](https://github.com/internetdata/netlify-plugin/commit/96d2806e6d7376d5fb2a0bed7d4024866088274f))
- Go on looking visitors up after one lookup is refused by a gateway's own page, where every lookup stopped for half a minute ([`0252178`](https://github.com/internetdata/netlify-plugin/commit/025217845633ff31edbf6ffdb1e20ce06f03664d))
- Keep a login out of the log when it's written into `INTERNETDATA_BASE_URL` with no `https://` in front ([`0252178`](https://github.com/internetdata/netlify-plugin/commit/025217845633ff31edbf6ffdb1e20ce06f03664d))

## 1.0.6 - 2026-12-27

### Fixes

- Check every path. `/_astro/*`, `/_next/static/*`, `/_nuxt/*` and `/_app/immutable/*` were left out, and on a site that answers every path with its page a visitor you refuse got in there. Name a folder in `ALLOW_PATHS` to leave it alone ([`a48c765`](https://github.com/internetdata/netlify-plugin/commit/a48c7651b4ef6b1270668ab6afd7c16b3ff03a67))
- Look up a path that can step out of `ALLOW_PATHS`, such as `/webhooks/..%252Fadmin`, which was taken for one under `/webhooks/`. A visitor you refuse could get in that way ([`a48c765`](https://github.com/internetdata/netlify-plugin/commit/a48c7651b4ef6b1270668ab6afd7c16b3ff03a67), [`eb13318`](https://github.com/internetdata/netlify-plugin/commit/eb1331800055674f9866744d5358293a5e9336a3))
- Ask a visitor no answer came for to try again in a minute, where `FAIL_CLOSED` showed them your `BLOCK_MESSAGE` ([`a48c765`](https://github.com/internetdata/netlify-plugin/commit/a48c7651b4ef6b1270668ab6afd7c16b3ff03a67))
- Stop holding each request for another refusal once your key is refused or your quota is used up. The API is asked again every half minute ([`a48c765`](https://github.com/internetdata/netlify-plugin/commit/a48c7651b4ef6b1270668ab6afd7c16b3ff03a67))
- Use an answer for no longer than `CACHE_TTL` and a minute, where it could be twice `CACHE_TTL`, and don't hold the visitor while it's cached ([`a48c765`](https://github.com/internetdata/netlify-plugin/commit/a48c7651b4ef6b1270668ab6afd7c16b3ff03a67))
- Send a lookup once more when its connection had closed while the platform kept the code paused ([`a48c765`](https://github.com/internetdata/netlify-plugin/commit/a48c7651b4ef6b1270668ab6afd7c16b3ff03a67))
- Leave `/webhooks/group%2Fproject` alone with `ALLOW_PATHS=/webhooks/`, since it steps out of nothing ([`a48c765`](https://github.com/internetdata/netlify-plugin/commit/a48c7651b4ef6b1270668ab6afd7c16b3ff03a67))
- Keep the `X-InternetData` header within 7,000 characters when a name in it is very long ([`a48c765`](https://github.com/internetdata/netlify-plugin/commit/a48c7651b4ef6b1270668ab6afd7c16b3ff03a67), [`eb13318`](https://github.com/internetdata/netlify-plugin/commit/eb1331800055674f9866744d5358293a5e9336a3))
- Cache answers when `INTERNETDATA_BASE_URL` has a path ([`a48c765`](https://github.com/internetdata/netlify-plugin/commit/a48c7651b4ef6b1270668ab6afd7c16b3ff03a67))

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
