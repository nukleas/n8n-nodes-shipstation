# Changelog

## 2.0.0

Checked every operation against the current ShipStation API v2 reference.

### Breaking changes

- **Tag > Get** is removed. The API has no such endpoint; use **Tag > List**.
- **Tag > Update** is now **Tag > Rename**, with a New Tag Name field.
- **Product > Delete** is now **Product > Deactivate**. The API cannot delete products.
- **Product > Update** and **Inventory > Update** no longer take an ID. The JSON body identifies what to update.
- API failures are now raised as `NodeApiError`, with ShipStation's own message and status code.

### Fixed

- **Rate > Calculate** always failed because its JSON field was never shown.
- **Shipment > Cancel**, **Batch > Process**, **Inventory > Update**, **Product > Create** and **Product > Update** called endpoints that do not exist.
- **Inventory > List** ignored Page Size, and Return All stopped after the first page.
- Operations that return an empty response now output `{ "success": true }` instead of an invalid item.
- IDs and tag names containing spaces or slashes are encoded.
- A blank ID is rejected instead of being sent to the wrong endpoint.
