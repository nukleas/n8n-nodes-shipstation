import type { IDataObject, IExecuteFunctions, IHttpRequestOptions } from 'n8n-workflow';

const BASE_URL = 'https://api.shipstation.com';

export async function shipStationRequest(
	context: IExecuteFunctions,
	options: Pick<IHttpRequestOptions, 'method' | 'body' | 'qs'> & { path: string },
): Promise<IDataObject> {
	const { path, ...request } = options;
	const response = await context.helpers.httpRequestWithAuthentication.call(
		context,
		'shipStationApi',
		{ ...request, url: `${BASE_URL}${path}`, json: true },
	);

	if (response) return response as IDataObject;

	// Deletes and several updates answer with an empty body.
	return options.method === 'DELETE' ? { deleted: true } : { success: true };
}

/**
 * Follows `links.next` until the last page. Only the query string of the link is used, so
 * the API key is never sent to a host named in a response.
 */
export async function shipStationRequestAllPages(
	context: IExecuteFunctions,
	path: string,
	listKey: string,
	qs: IDataObject,
): Promise<IDataObject[]> {
	const results: IDataObject[] = [];
	const visited = new Set<string>();
	let query: IDataObject | undefined = qs;

	while (query) {
		const page = await shipStationRequest(context, { method: 'GET', path, qs: query });
		results.push(...((page[listKey] as IDataObject[] | undefined) ?? []));

		const next = ((page.links as IDataObject | undefined)?.next as IDataObject | undefined)?.href;
		if (typeof next !== 'string' || visited.has(next)) break;
		visited.add(next);
		query = { ...qs, ...Object.fromEntries(new URL(next, BASE_URL).searchParams) };
	}

	return results;
}
