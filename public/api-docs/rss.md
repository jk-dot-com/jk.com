# RSS feed proxy API

`GET /api/rss?url={feed-url}&max={number}` fetches a feed from `https://blog.jaysonknight.com` (other origins are refused) and returns parsed items as JSON.

See the [OpenAPI description](./rss-openapi.json) for parameters and response details.
