const assert = require('node:assert/strict');
const test = require('node:test');
const { NodeApiError, NodeOperationError } = require('n8n-workflow');

const { ShipStation } = require('../dist/nodes/ShipStation/ShipStation.node');
const { OPERATIONS } = require('../dist/nodes/ShipStation/operations');

const node = new ShipStation();
const { properties } = node.description;

const isShown = (property, values) =>
	Object.entries(property.displayOptions?.show ?? {}).every(([key, allowed]) =>
		allowed.includes(values[key]),
	);

/**
 * Runs the node once. Like n8n, a parameter hidden for the chosen operation only yields the
 * caller's default, so a field missing from the UI fails here too.
 */
async function run(values, respond = () => ({}), continueOnFail = false) {
	const calls = [];
	const context = {
		getInputData: () => [{ json: {} }],
		getNode: () => ({ name: 'ShipStation', type: 'shipStation', typeVersion: 1 }),
		continueOnFail: () => continueOnFail,
		getNodeParameter(name, _index, fallback) {
			const property = properties.find((p) => p.name === name && isShown(p, values));
			if (property && name in values) return values[name];
			if (fallback === undefined) throw new Error(`Could not get parameter "${name}"`);
			return fallback;
		},
		helpers: {
			async httpRequestWithAuthentication(credential, options) {
				assert.equal(credential, 'shipStationApi');
				calls.push(options);
				return respond(options, calls.length);
			},
		},
	};
	const [items] = await node.execute.call(context);
	return { calls, items };
}

// Method and path of every operation in https://docs.shipstation.com/apis/openapi
const BODY = { sample: true };
const EXPECTED = {
	'batch.create': ['POST', '/v2/batches', BODY],
	'batch.get': ['GET', '/v2/batches/42'],
	'batch.list': ['GET', '/v2/batches'],
	'batch.process': ['POST', '/v2/batches/42/process/labels', BODY],
	'carrier.get': ['GET', '/v2/carriers/42'],
	'carrier.list': ['GET', '/v2/carriers'],
	'inventory.list': ['GET', '/v2/inventory'],
	'inventory.update': ['POST', '/v2/inventory', BODY],
	'label.create': ['POST', '/v2/labels', BODY],
	'label.get': ['GET', '/v2/labels/42'],
	'label.list': ['GET', '/v2/labels'],
	'label.void': ['PUT', '/v2/labels/42/void'],
	'product.create': ['POST', '/v2/products/create', BODY],
	'product.deactivate': ['POST', '/v2/products/deactivate', { product_ids: [42] }],
	'product.get': ['GET', '/v2/products/42'],
	'product.list': ['GET', '/v2/products'],
	'product.update': ['POST', '/v2/products/update', BODY],
	'rate.calculate': ['POST', '/v2/rates', BODY],
	'shipment.cancel': ['PUT', '/v2/shipments/42/cancel'],
	'shipment.create': ['POST', '/v2/shipments', BODY],
	'shipment.get': ['GET', '/v2/shipments/42'],
	'shipment.list': ['GET', '/v2/shipments'],
	'shipment.update': ['PUT', '/v2/shipments/42', BODY],
	'tag.create': ['POST', '/v2/tags', BODY],
	'tag.delete': ['DELETE', '/v2/tags/42'],
	'tag.list': ['GET', '/v2/tags'],
	'tag.rename': ['PUT', '/v2/tags/42/new%20name'],
	'warehouse.create': ['POST', '/v2/warehouses', BODY],
	'warehouse.delete': ['DELETE', '/v2/warehouses/42'],
	'warehouse.get': ['GET', '/v2/warehouses/42'],
	'warehouse.list': ['GET', '/v2/warehouses'],
	'warehouse.update': ['PUT', '/v2/warehouses/42', BODY],
};

test('the UI, the endpoint table and the documented API list the same operations', () => {
	const inTable = Object.entries(OPERATIONS).flatMap(([resource, operations]) =>
		Object.keys(operations).map((operation) => `${resource}.${operation}`),
	);
	const inUi = properties
		.filter((p) => p.name === 'operation')
		.flatMap((p) => p.options.map((o) => `${p.displayOptions.show.resource[0]}.${o.value}`));

	assert.deepEqual(inTable.sort(), Object.keys(EXPECTED).sort());
	assert.deepEqual(inUi.sort(), Object.keys(EXPECTED).sort());
});

for (const [name, [method, path, body]] of Object.entries(EXPECTED)) {
	test(`${name} sends ${method} ${path}`, async () => {
		const [resource, operation] = name.split('.');
		const { calls } = await run({
			resource,
			operation,
			id: '42',
			newTagName: 'new name',
			additionalFields: BODY,
			jsonData: JSON.stringify(BODY),
			options: {},
		});
		assert.equal(calls.length, 1);
		assert.equal(calls[0].method, method);
		assert.equal(calls[0].url, `https://api.shipstation.com${path}`);
		assert.deepEqual(calls[0].body, body);
	});
}

test('a tag name with a space and a slash is encoded', async () => {
	const { calls } = await run({ resource: 'tag', operation: 'delete', id: 'rush / fragile' });
	assert.equal(calls[0].url, 'https://api.shipstation.com/v2/tags/rush%20%2F%20fragile');
});

test('a blank ID is rejected before any request', async () => {
	await assert.rejects(
		run({ resource: 'warehouse', operation: 'delete', id: ' ' }),
		(error) => error instanceof NodeOperationError && /required/.test(error.message),
	);
});

test('invalid JSON is reported as such', async () => {
	await assert.rejects(
		run({ resource: 'rate', operation: 'calculate', jsonData: '{oops' }),
		/not valid JSON/,
	);
});

test('list outputs one item per result and sends the chosen page and size', async () => {
	const { calls, items } = await run(
		{ resource: 'shipment', operation: 'list', options: { page: 2, pageSize: 50 } },
		() => ({ shipments: [{ shipment_id: 'a' }, { shipment_id: 'b' }], total: 2 }),
	);
	assert.deepEqual(calls[0].qs, { page: 2, page_size: 50 });
	assert.deepEqual(
		items.map((item) => item.json.shipment_id),
		['a', 'b'],
	);
});

test('an empty list outputs no items', async () => {
	const { items } = await run({ resource: 'tag', operation: 'list' }, () => ({ tags: [] }));
	assert.deepEqual(items, []);
});

test('Return All follows next links, inventory included, and only ever calls ShipStation', async () => {
	const { calls, items } = await run(
		{ resource: 'inventory', operation: 'list', options: { returnAll: true } },
		(_options, count) => ({
			inventory: [{ sku: `K${count}` }],
			links: {
				next: count < 3 ? { href: `https://other.example/v2/inventory?page=${count + 1}` } : {},
			},
		}),
	);
	assert.deepEqual(
		items.map((item) => item.json.sku),
		['K1', 'K2', 'K3'],
	);
	assert.deepEqual(
		calls.map((call) => call.qs.page),
		[undefined, '2', '3'],
	);
	assert.ok(calls.every((call) => call.url === 'https://api.shipstation.com/v2/inventory'));
});

test('Return All stops if the next link repeats', async () => {
	const { calls } = await run(
		{ resource: 'label', operation: 'list', options: { returnAll: true } },
		() => ({
			labels: [],
			links: { next: { href: 'https://api.shipstation.com/v2/labels?page=2' } },
		}),
	);
	assert.equal(calls.length, 2);
});

test('an empty response to a delete outputs deleted: true', async () => {
	const { items } = await run({ resource: 'tag', operation: 'delete', id: 'x' }, () => '');
	assert.deepEqual(items[0].json, { deleted: true });
});

test('an empty response body becomes a success item', async () => {
	const { items } = await run({ resource: 'shipment', operation: 'cancel', id: '42' }, () => '');
	assert.deepEqual(items[0].json, { success: true });
});

test('an API failure keeps the HTTP status, and continueOnFail outputs it instead', async () => {
	const fail = () => {
		throw Object.assign(new Error('Request failed'), { httpCode: '404' });
	};
	const values = { resource: 'label', operation: 'get', id: '42' };

	await assert.rejects(run(values, fail), (error) => {
		assert.ok(error instanceof NodeApiError);
		assert.equal(error.httpCode, '404');
		return true;
	});

	const { items } = await run(values, fail, true);
	assert.equal(typeof items[0].json.error, 'string');
});
