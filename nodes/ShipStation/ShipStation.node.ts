import {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
} from 'n8n-workflow';

import { OPERATIONS } from './operations';
import { shipStationRequest, shipStationRequestAllPages } from './request';

const MAX_PAGE_SIZE = 500;

function parseBody(context: IExecuteFunctions, itemIndex: number): IDataObject {
	const value = context.getNodeParameter('jsonData', itemIndex, {}) as string | IDataObject;
	if (typeof value !== 'string') return value;

	try {
		return JSON.parse(value) as IDataObject;
	} catch (error) {
		throw new NodeOperationError(
			context.getNode(),
			`JSON Data is not valid JSON: ${error.message}`,
			{
				itemIndex,
			},
		);
	}
}

export class ShipStation implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'ShipStation',
		name: 'shipStation',
		icon: {
			light: 'file:../../icons/shipstation.svg',
			dark: 'file:../../icons/shipstation.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with ShipStation API v2',
		usableAsTool: true,
		defaults: {
			name: 'ShipStation',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'shipStationApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Batch',
						value: 'batch',
					},
					{
						name: 'Carrier',
						value: 'carrier',
					},
					{
						name: 'Inventory',
						value: 'inventory',
					},
					{
						name: 'Label',
						value: 'label',
					},
					{
						name: 'Product',
						value: 'product',
					},
					{
						name: 'Rate',
						value: 'rate',
					},
					{
						name: 'Shipment',
						value: 'shipment',
					},
					{
						name: 'Tag',
						value: 'tag',
					},
					{
						name: 'Warehouse',
						value: 'warehouse',
					},
				],
				default: 'shipment',
			},

			// Shipment Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['shipment'],
					},
				},
				options: [
					{
						name: 'Cancel',
						value: 'cancel',
						description: 'Cancel a shipment',
						action: 'Cancel a shipment',
					},
					{
						name: 'Create',
						value: 'create',
						description: 'Create a shipment',
						action: 'Create a shipment',
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a shipment',
						action: 'Get a shipment',
					},
					{
						name: 'Get Many',
						value: 'list',
						description: 'Get many shipments',
						action: 'Get many shipments',
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a shipment',
						action: 'Update a shipment',
					},
				],
				default: 'list',
			},

			// Label Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['label'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a label',
						action: 'Create a label',
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a label',
						action: 'Get a label',
					},
					{
						name: 'Get Many',
						value: 'list',
						description: 'Get many labels',
						action: 'Get many labels',
					},
					{
						name: 'Void',
						value: 'void',
						description: 'Void a label',
						action: 'Void a label',
					},
				],
				default: 'list',
			},

			// Inventory Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['inventory'],
					},
				},
				options: [
					{
						name: 'Get Many',
						value: 'list',
						description: 'Get many inventory levels',
						action: 'Get many inventory levels',
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update inventory levels',
						action: 'Update inventory levels',
					},
				],
				default: 'list',
			},

			// Product Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['product'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create one or more products',
						action: 'Create a product',
					},
					{
						name: 'Deactivate',
						value: 'deactivate',
						description: 'Deactivate a product',
						action: 'Deactivate a product',
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a product',
						action: 'Get a product',
					},
					{
						name: 'Get Many',
						value: 'list',
						description: 'Get many products',
						action: 'Get many products',
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update one or more products',
						action: 'Update a product',
					},
				],
				default: 'list',
			},

			// Rate Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['rate'],
					},
				},
				options: [
					{
						name: 'Calculate',
						value: 'calculate',
						description: 'Calculate shipping rates',
						action: 'Calculate shipping rates',
					},
				],
				default: 'calculate',
			},

			// Batch Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['batch'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a batch',
						action: 'Create a batch',
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a batch',
						action: 'Get a batch',
					},
					{
						name: 'Get Many',
						value: 'list',
						description: 'Get many batches',
						action: 'Get many batches',
					},
					{
						name: 'Process',
						value: 'process',
						description: 'Process a batch',
						action: 'Process a batch',
					},
				],
				default: 'list',
			},

			// Carrier Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['carrier'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get a carrier',
						action: 'Get a carrier',
					},
					{
						name: 'Get Many',
						value: 'list',
						description: 'Get many carriers',
						action: 'Get many carriers',
					},
				],
				default: 'list',
			},

			// Warehouse Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['warehouse'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a warehouse',
						action: 'Create a warehouse',
					},
					{
						name: 'Delete',
						value: 'delete',
						description: 'Delete a warehouse',
						action: 'Delete a warehouse',
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get a warehouse',
						action: 'Get a warehouse',
					},
					{
						name: 'Get Many',
						value: 'list',
						description: 'Get many warehouses',
						action: 'Get many warehouses',
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a warehouse',
						action: 'Update a warehouse',
					},
				],
				default: 'list',
			},

			// Tag Operations
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['tag'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a tag',
						action: 'Create a tag',
					},
					{
						name: 'Delete',
						value: 'delete',
						description: 'Delete a tag',
						action: 'Delete a tag',
					},
					{
						name: 'Get Many',
						value: 'list',
						description: 'Get many tags',
						action: 'Get many tags',
					},
					{
						name: 'Rename',
						value: 'rename',
						description: 'Rename a tag',
						action: 'Rename a tag',
					},
				],
				default: 'list',
			},

			{
				displayName: 'ID',
				name: 'id',
				type: 'string',
				displayOptions: {
					show: {
						resource: ['batch', 'carrier', 'label', 'shipment', 'warehouse'],
						operation: ['cancel', 'delete', 'get', 'process', 'update', 'void'],
					},
				},
				default: '',
				required: true,
				description: 'The ID of the resource',
			},
			{
				displayName: 'Product ID',
				name: 'id',
				type: 'string',
				displayOptions: {
					show: {
						resource: ['product'],
						operation: ['deactivate', 'get'],
					},
				},
				default: '',
				required: true,
				description: 'The numeric ID of the product',
			},
			{
				displayName: 'Tag Name',
				name: 'id',
				type: 'string',
				displayOptions: {
					show: {
						resource: ['tag'],
						operation: ['delete', 'rename'],
					},
				},
				default: '',
				required: true,
				description: 'The current name of the tag',
			},
			{
				displayName: 'New Tag Name',
				name: 'newTagName',
				type: 'string',
				displayOptions: {
					show: {
						resource: ['tag'],
						operation: ['rename'],
					},
				},
				default: '',
				required: true,
				description: 'The name to give the tag',
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				displayOptions: {
					show: {
						resource: ['batch', 'carrier', 'inventory', 'label', 'product', 'shipment'],
						operation: ['list'],
					},
				},
				default: {},
				options: [
					{
						displayName: 'Page',
						name: 'page',
						type: 'number',
						displayOptions: {
							hide: {
								'/resource': ['inventory'],
							},
						},
						default: 1,
						description: 'Page number to retrieve. Ignored when Return All is on.',
					},
					{
						displayName: 'Page Size',
						name: 'pageSize',
						type: 'number',
						default: 50,
						description: 'Number of items per page',
					},
					{
						displayName: 'Return All',
						name: 'returnAll',
						type: 'boolean',
						default: false,
						description: 'Whether to return all results or only up to a given limit',
					},
				],
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				displayOptions: {
					show: {
						resource: ['batch'],
						operation: ['process'],
					},
				},
				default: {},
				options: [
					{
						displayName: 'Display Scheme',
						name: 'display_scheme',
						type: 'options',
						options: [
							{ name: 'Label', value: 'label' },
							{ name: 'Label and Paperless', value: 'label_and_paperless' },
							{ name: 'Paperless', value: 'paperless' },
						],
						default: 'label',
						description: 'How the labels are shown',
					},
					{
						displayName: 'Generate Packing Slips',
						name: 'generate_packing_slips',
						type: 'boolean',
						default: false,
						description: 'Whether to add a packing slip for each shipment in the batch',
					},
					{
						displayName: 'Label Format',
						name: 'label_format',
						type: 'options',
						options: [
							{ name: 'PDF', value: 'pdf' },
							{ name: 'PNG', value: 'png' },
							{ name: 'ZPL', value: 'zpl' },
						],
						default: 'pdf',
						description: 'File format of the labels. Every carrier supports PDF.',
					},
					{
						displayName: 'Label Layout',
						name: 'label_layout',
						type: 'options',
						options: [
							{ name: '4x6', value: '4x6' },
							{ name: 'Letter', value: 'letter' },
						],
						default: '4x6',
						description: 'Size of the labels. Letter is only available for PDF.',
					},
					{
						displayName: 'Ship Date',
						name: 'ship_date',
						type: 'dateTime',
						default: '',
						description: 'The date the batch is being processed for',
					},
				],
			},
			{
				displayName: 'JSON Data',
				name: 'jsonData',
				type: 'json',
				displayOptions: {
					show: {
						operation: ['calculate', 'create', 'update'],
					},
				},
				default: '{}',
				required: true,
				description:
					'Full request body, as described in the <a href="https://docs.shipstation.com/apis/openapi">ShipStation API reference</a>. Shipments are sent as {"shipments": [...]} when creating, and products as {"products": [...]}.',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operationName = this.getNodeParameter('operation', i) as string;
				const operation = OPERATIONS[resource]?.[operationName];

				if (!operation) {
					throw new NodeOperationError(
						this.getNode(),
						`The operation "${operationName}" is not supported for the resource "${resource}"`,
						{ itemIndex: i },
					);
				}

				const { method, listKey } = operation;
				const input = {
					id: String(this.getNodeParameter('id', i, '')).trim(),
					newTagName: String(this.getNodeParameter('newTagName', i, '')).trim(),
					body: parseBody(this, i),
					additionalFields: this.getNodeParameter('additionalFields', i, {}) as IDataObject,
				};
				const path = operation.path(input);

				// A blank ID would turn a request for one resource into one for the whole collection.
				if (path.slice(1).split('/').includes('')) {
					throw new NodeOperationError(this.getNode(), 'An ID or name is required', {
						itemIndex: i,
					});
				}

				let results: IDataObject[];
				if (listKey) {
					const options = this.getNodeParameter('options', i, {}) as {
						page?: number;
						pageSize?: number;
						returnAll?: boolean;
					};

					if (options.returnAll) {
						results = await shipStationRequestAllPages(this, path, listKey, {
							page_size: MAX_PAGE_SIZE,
						});
					} else {
						const qs: IDataObject = {};
						if (options.page) qs.page = options.page;
						if (options.pageSize) qs.page_size = options.pageSize;
						const response = await shipStationRequest(this, { method, path, qs });
						results = (response[listKey] as IDataObject[] | undefined) ?? [];
					}
				} else {
					const body = operation.body?.(input);
					results = [await shipStationRequest(this, { method, path, ...(body && { body }) })];
				}

				returnData.push(...results.map((json) => ({ json, pairedItem: { item: i } })));
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
