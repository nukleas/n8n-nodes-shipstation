import type { IDataObject, IHttpRequestMethods } from 'n8n-workflow';

export interface OperationInput {
	id: string;
	newTagName: string;
	body: IDataObject;
	additionalFields: IDataObject;
}

interface Operation {
	method: IHttpRequestMethods;
	path: (input: OperationInput) => string;
	/** Builds the request body. Omitted when the endpoint takes none. */
	body?: (input: OperationInput) => IDataObject;
	/** Response key holding the results, for operations that return a list. */
	listKey?: string;
}

const encode = encodeURIComponent;
const jsonBody = ({ body }: OperationInput) => body;

const list = (path: string, listKey: string): Operation => ({
	method: 'GET',
	path: () => path,
	listKey,
});
const get = (path: string): Operation => ({
	method: 'GET',
	path: ({ id }) => `${path}/${encode(id)}`,
});
const create = (path: string): Operation => ({
	method: 'POST',
	path: () => path,
	body: jsonBody,
});
const update = (path: string): Operation => ({
	method: 'PUT',
	path: ({ id }) => `${path}/${encode(id)}`,
	body: jsonBody,
});
const remove = (path: string): Operation => ({
	method: 'DELETE',
	path: ({ id }) => `${path}/${encode(id)}`,
});

/** Every supported endpoint, as documented at https://docs.shipstation.com/apis/openapi */
export const OPERATIONS: Record<string, Record<string, Operation>> = {
	batch: {
		create: create('/v2/batches'),
		get: get('/v2/batches'),
		list: list('/v2/batches', 'batches'),
		process: {
			method: 'POST',
			path: ({ id }) => `/v2/batches/${encode(id)}/process/labels`,
			body: ({ additionalFields }) => additionalFields,
		},
	},
	carrier: {
		get: get('/v2/carriers'),
		list: list('/v2/carriers', 'carriers'),
	},
	inventory: {
		list: list('/v2/inventory', 'inventory'),
		update: create('/v2/inventory'),
	},
	label: {
		create: create('/v2/labels'),
		get: get('/v2/labels'),
		list: list('/v2/labels', 'labels'),
		void: { method: 'PUT', path: ({ id }) => `/v2/labels/${encode(id)}/void` },
	},
	product: {
		create: create('/v2/products/create'),
		deactivate: {
			method: 'POST',
			path: () => '/v2/products/deactivate',
			body: ({ id }) => ({ product_ids: [Number(id)] }),
		},
		get: get('/v2/products'),
		list: list('/v2/products', 'products'),
		update: create('/v2/products/update'),
	},
	rate: {
		calculate: create('/v2/rates'),
	},
	shipment: {
		cancel: { method: 'PUT', path: ({ id }) => `/v2/shipments/${encode(id)}/cancel` },
		create: create('/v2/shipments'),
		get: get('/v2/shipments'),
		list: list('/v2/shipments', 'shipments'),
		update: update('/v2/shipments'),
	},
	tag: {
		create: create('/v2/tags'),
		delete: remove('/v2/tags'),
		list: list('/v2/tags', 'tags'),
		rename: {
			method: 'PUT',
			path: ({ id, newTagName }) => `/v2/tags/${encode(id)}/${encode(newTagName)}`,
		},
	},
	warehouse: {
		create: create('/v2/warehouses'),
		delete: remove('/v2/warehouses'),
		get: get('/v2/warehouses'),
		list: list('/v2/warehouses', 'warehouses'),
		update: update('/v2/warehouses'),
	},
};
