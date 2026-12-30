<!-- GENERATED FILE — do not edit by hand. Regenerate with `python3 docs/api/generate_api_docs.py`. -->

# Presence API

1 endpoint(s). Base URL: `${VITE_API_BASE_URL}` (dev: `http://localhost:8003`).

Every request needs `Authorization: Bearer <JWT>` (the token from HRMS login) unless noted otherwise. Response shapes are in [Models](#models) at the bottom. See [README.md](./README.md) for conventions.

---

<a id="post-api-presence-ws-ticket"></a>
## `POST /api/presence/ws-ticket`

**Create Ws Ticket**

One-minute, single-use pass for /live.

**Permission:** _no explicit check — public or token-only_

**Path parameters:** _none_

**Response** `200`:

```json
"string"
```

---
