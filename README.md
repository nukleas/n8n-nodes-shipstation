
# n8n-nodes-shipstation

This is an n8n community node for ShipStation. It allows you to automate your shipping workflows by connecting to the ShipStation API.

This node focuses on the ShipStation API v2 endpoints.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n documentation.

## Operations

| Resource | Operations |
|---|---|
| Batch | Create, Get, List, Process |
| Carrier | Get, List |
| Inventory | List, Update |
| Label | Create, Get, List, Void |
| Product | Create, Deactivate, Get, List, Update |
| Rate | Calculate |
| Shipment | Cancel, Create, Get, List, Update |
| Tag | Create, Delete, List, Rename |
| Warehouse | Create, Delete, Get, List, Update |

Create, Update, Calculate and Process take the request body as JSON. The [ShipStation API reference](https://docs.shipstation.com/apis/openapi) lists the fields for each one. For example, **Inventory > Update** takes:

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

## Resources

* [n8n documentation](https://docs.n8n.io)
* [ShipStation API documentation](https://docs.shipstation.com/)

## License

[MIT](LICENSE.md)
