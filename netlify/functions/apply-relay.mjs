import { timingSafeEqual } from 'node:crypto';

const MAX_BODY_BYTES = 1_000_000;

export default async function applyRelay(request) {
	if (request.method !== 'POST') {
		return jsonResponse({ ok: false, error: 'method_not_allowed' }, 405, { Allow: 'POST' });
	}

	const expectedSecret = process.env.APPS_SCRIPT_SECRET;
	const suppliedSecret = new URL(request.url).searchParams.get('secret');
	if (!expectedSecret || !suppliedSecret || !secretsMatch(expectedSecret, suppliedSecret)) {
		return jsonResponse({ ok: false, error: 'unauthorized' }, 401);
	}

	const rawAppsScriptUrl = process.env.APPS_SCRIPT_URL;
	let appsScriptUrl;
	try {
		appsScriptUrl = new URL(rawAppsScriptUrl);
	} catch {
		return jsonResponse({ ok: false, error: 'relay_not_configured' }, 500);
	}

	if (
		appsScriptUrl.protocol !== 'https:' ||
		appsScriptUrl.hostname !== 'script.google.com' ||
		!/^\/macros\/s\/[^/]+\/exec$/.test(appsScriptUrl.pathname) ||
		appsScriptUrl.search ||
		appsScriptUrl.hash
	) {
		return jsonResponse({ ok: false, error: 'relay_not_configured' }, 500);
	}

	const declaredLength = Number(request.headers.get('content-length'));
	if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
		return jsonResponse({ ok: false, error: 'payload_too_large' }, 413);
	}

	const body = await request.text();
	if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
		return jsonResponse({ ok: false, error: 'payload_too_large' }, 413);
	}

	let payload;
	try {
		payload = JSON.parse(body);
	} catch {
		return jsonResponse({ ok: false, error: 'invalid_json' }, 400);
	}

	if (
		!payload ||
		typeof payload !== 'object' ||
		Array.isArray(payload) ||
		!payload.data ||
		typeof payload.data !== 'object' ||
		Array.isArray(payload.data)
	) {
		return jsonResponse({ ok: false, error: 'missing_submission_data' }, 400);
	}

	if (!getSubmissionId(payload)) {
		return jsonResponse({ ok: false, error: 'missing_submission_id' }, 400);
	}

	if (payload.data['bot-field']) {
		return jsonResponse({ ok: true, ignored: true });
	}

	appsScriptUrl.searchParams.set('secret', expectedSecret);

	let upstreamResponse;
	try {
		upstreamResponse = await fetch(appsScriptUrl, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body,
			redirect: 'follow',
			signal: AbortSignal.timeout(20_000),
		});
	} catch {
		return jsonResponse({ ok: false, error: 'relay_unavailable' }, 502);
	}

	let upstreamResult;
	try {
		upstreamResult = await upstreamResponse.json();
	} catch {
		return jsonResponse({ ok: false, error: 'invalid_relay_response' }, 502);
	}

	if (!upstreamResponse.ok || upstreamResult?.ok !== true) {
		return jsonResponse({ ok: false, error: 'relay_rejected_submission' }, 502);
	}

	return jsonResponse({
		ok: true,
		duplicate: upstreamResult.duplicate === true,
	});
}

function getSubmissionId(payload) {
	const id = payload.id ?? payload.submission_id ?? payload.submissionId ?? payload.number;
	if (typeof id !== 'string' && typeof id !== 'number') {
		return '';
	}

	const normalizedId = String(id).trim();
	return normalizedId.length > 0 && normalizedId.length <= 255 ? normalizedId : '';
}

function secretsMatch(expected, supplied) {
	const expectedBytes = Buffer.from(expected, 'utf8');
	const suppliedBytes = Buffer.from(supplied, 'utf8');
	return expectedBytes.length === suppliedBytes.length && timingSafeEqual(expectedBytes, suppliedBytes);
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			'content-type': 'application/json; charset=utf-8',
			...extraHeaders,
		},
	});
}
