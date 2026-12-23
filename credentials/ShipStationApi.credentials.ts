import {
	Icon,
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class ShipStationApi implements ICredentialType {
	name = 'shipStationApi';
	displayName = 'ShipStation API';
	icon: Icon = {
		light: 'file:../icons/shipstation.svg',
		dark: 'file:../icons/shipstation.dark.svg',
	};
	documentationUrl = 'https://docs.shipstation.com/';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			required: true,
			description:
				'Your ShipStation API key. You can generate this in your ShipStation account settings.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'api-key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.shipstation.com',
			url: '/v2/carriers',
			method: 'GET',
		},
	};
}
