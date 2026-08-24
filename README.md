# ai-sync

A minimal HTTP service for syncing key/value state across clients. It is an
intentionally small starting point: an in-memory store behind a small REST API,
ready to grow into a durable sync backend.

## Requirements

- Node.js >= 20 (the repo is developed against Node 22)

## Getting started

```bash
npm install       # install dependencies
npm run dev       # start the server with live reload on http://localhost:3000
```

Or run a production-style build:

```bash
npm run build
npm start
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the server with live reload (tsx watch). |
| `npm run build` | Type-check and compile TypeScript to `dist/`. |
| `npm start` | Run the compiled server from `dist/`. |
| `npm run typecheck` | Type-check without emitting output. |
| `npm test` | Run the test suite (node:test). |

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Liveness check. |
| `GET` | `/sync` | List all records. |
| `GET` | `/sync/:key` | Fetch a single record. |
| `PUT` | `/sync/:key` | Create/update a record (`{ "value": ... }`). |
| `DELETE` | `/sync/:key` | Delete a record. |

### Example

```bash
curl -X PUT localhost:3000/sync/greeting \
  -H 'content-type: application/json' \
  -d '{"value":"hello"}'

curl localhost:3000/sync/greeting
```
