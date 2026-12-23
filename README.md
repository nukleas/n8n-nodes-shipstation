
# n8n-nodes-shipstation

This is an n8n community node for ShipStation. It allows you to automate your shipping workflows by connecting to the ShipStation API.

This node focuses on the ShipStation API v2 endpoints.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n documentation.

## Operations

| Resource | Operations |
|---|---|
| Batch | Create, Get, Get Many, Process |
| Carrier | Get, Get Many |
| Inventory | Get Many, Update |
| Label | Create, Get, Get Many, Void |
| Product | Create, Deactivate, Get, Get Many, Update |
| Rate | Calculate |
| Shipment | Cancel, Create, Get, Get Many, Update |
| Tag | Create, Delete, Get Many, Rename |
| Warehouse | Create, Delete, Get, Get Many, Update |

Create, Update and Calculate take the request body as JSON. The [ShipStation API reference](https://docs.shipstation.com/apis/openapi) lists the fields for each one. For example, **Inventory > Update** takes:

```json
{
  "transaction_type": "increment",
  "inventory_location_id": "se-28529731",
  "sku": "K1",
  "quantity": 5
}
```

Upgrading from 1.x? Some operations were renamed or removed. See the [changelog](CHANGELOG.md).

## Credentials

To use this node, you need to provide your ShipStation API key. You can generate an API key in your ShipStation account settings.

## Compatibility

Tested with n8n 3.7.4 and 2.50.18.

## Development

Requires Node.js 24 or later.

```bash
npm install
npm test       # build, then run the tests
npm run lint
npm run dev    # start n8n with this node loaded (needs Docker or Podman)
```

## Resources

* [n8n documentation](https://docs.n8n.io)
* [ShipStation API documentation](https://docs.shipstation.com/)

## License

[MIT](LICENSE.md)
