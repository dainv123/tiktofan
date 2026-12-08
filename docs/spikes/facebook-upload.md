# Spike S2 — Facebook Page video upload

**Status:** Pending operator Meta App credentials

## Planned Graph path (MVP implementation)

1. OAuth dialog: `https://www.facebook.com/v21.0/dialog/oauth`
2. Token exchange: `GET /v21.0/oauth/access_token`
3. List pages: `GET /v21.0/me/accounts?fields=id,name,access_token`
4. Publish: `POST /v21.0/{page-id}/videos` multipart field `source` + `description` + Page `access_token`

Implemented in `src/server/publishers/facebook/facebook-publisher.ts`.

## Scopes (env default)

```text
pages_show_list,pages_manage_posts,pages_read_engagement
```

## Checklist for operator

1. Create Meta App; add Facebook Login product
2. Set redirect URI = `FACEBOOK_REDIRECT_URI`
3. Put `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` in `.env.local`
4. Add yourself as app tester (Dev mode)
5. UI → Connections → Connect Facebook
6. Publish a prepared job to the Page

## Result

_Fill after first successful upload:_

- [ ] Permalink obtained
- [ ] Scopes confirmed sufficient
- [ ] Notes / errors
