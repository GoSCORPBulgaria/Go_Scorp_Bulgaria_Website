import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import applyRelay from '../netlify/functions/apply-relay.mjs';

const originalSecret = process.env.APPS_SCRIPT_SECRET;
const originalUrl = process.env.APPS_SCRIPT_URL;
const originalFetch = globalThis.fetch;
const originalConsoleError = console.error;

afterEach(() => {
	if (originalSecret === undefined) {
		delete process.env.APPS_SCRIPT_SECRET;
	} else {
		process.env.APPS_SCRIPT_SECRET = originalSecret;
	}

	if (originalUrl === undefined) {
		delete process.env.APPS_SCRIPT_URL;
	} else {
		process.env.APPS_SCRIPT_URL = originalUrl;
	}

	globalThis.fetch = originalFetch;
	console.error = originalConsoleError;
});

test('rejects a webhook with an invalid secret without forwarding it', async () => {
	process.env.APPS_SCRIPT_SECRET = 'expected-secret';
	const logs = [];
	console.error = (message) => logs.push(message);
	let forwarded = false;
	globalThis.fetch = async () => {
		forwarded = true;
		throw new Error('fetch should not be called');
	};

	const response = await applyRelay(new Request(
		'https://example.netlify.app/.netlify/functions/apply-relay?secret=wrong',
		{ method: 'POST', body: JSON.stringify({ id: 'submission-1', data: { name: 'Test' } }) },
	));

	assert.equal(response.status, 401);
	assert.equal(forwarded, false);
	assert.match(logs[0], /"error":"unauthorized"/);
	assert.doesNotMatch(logs[0], /expected-secret|wrong|submission-1|Test/);
});

test('follows the Apps Script redirect and acknowledges a successful relay', async () => {
	process.env.APPS_SCRIPT_SECRET = 'expected-secret';
	process.env.APPS_SCRIPT_URL = 'https://script.google.com/macros/s/deployment-id/exec';
	const payload = { id: 'submission-1', data: { name: 'Test' } };
	let fetchOptions;
	let targetUrl;
	globalThis.fetch = async (url, options) => {
		targetUrl = url;
		fetchOptions = options;
		return Response.json({ ok: true, duplicate: false });
	};

	const response = await applyRelay(new Request(
		'https://example.netlify.app/.netlify/functions/apply-relay?secret=expected-secret',
		{ method: 'POST', body: JSON.stringify(payload) },
	));

	assert.equal(response.status, 200);
	assert.deepEqual(await response.json(), { ok: true, duplicate: false });
	assert.equal(targetUrl.hostname, 'script.google.com');
	assert.equal(targetUrl.searchParams.get('secret'), 'expected-secret');
	assert.equal(fetchOptions.redirect, 'follow');
	assert.equal(fetchOptions.method, 'POST');
	assert.deepEqual(JSON.parse(fetchOptions.body), payload);
});

test('does not acknowledge the webhook if Apps Script rejects the submission', async () => {
	process.env.APPS_SCRIPT_SECRET = 'expected-secret';
	process.env.APPS_SCRIPT_URL = 'https://script.google.com/macros/s/deployment-id/exec';
	const logs = [];
	console.error = (message) => logs.push(message);
	globalThis.fetch = async () => new Response(
		JSON.stringify({ ok: false, error: 'write_failed' }),
		{ status: 503, headers: { 'content-type': 'application/json' } },
	);

	const response = await applyRelay(new Request(
		'https://example.netlify.app/.netlify/functions/apply-relay?secret=expected-secret',
		{ method: 'POST', body: JSON.stringify({ id: 'submission-1', data: { name: 'Test' } }) },
	));

	assert.equal(response.status, 502);
	assert.deepEqual(await response.json(), { ok: false, error: 'relay_rejected_submission' });
	assert.match(logs[0], /"stage":"upstream_response_rejected"/);
	assert.match(logs[0], /"upstreamStatus":503/);
	assert.doesNotMatch(logs[0], /expected-secret|submission-1|Test|write_failed/);
});

test('logs only a sanitized category when the Apps Script fetch fails', async () => {
	process.env.APPS_SCRIPT_SECRET = 'expected-secret';
	process.env.APPS_SCRIPT_URL = 'https://script.google.com/macros/s/deployment-id/exec';
	const logs = [];
	console.error = (message) => logs.push(message);
	globalThis.fetch = async () => {
		throw new Error('https://script.google.com/?secret=expected-secret applicant@example.com');
	};

	const response = await applyRelay(new Request(
		'https://example.netlify.app/.netlify/functions/apply-relay?secret=expected-secret',
		{
			method: 'POST',
			body: JSON.stringify({
				id: 'submission-1',
				data: { name: 'Synthetic Applicant', email: 'applicant@example.com' },
			}),
		},
	));

	assert.equal(response.status, 502);
	assert.match(logs[0], /"error":"relay_unavailable"/);
	assert.match(logs[0], /"stage":"upstream_fetch"/);
	assert.doesNotMatch(logs[0], /expected-secret|submission-1|Synthetic Applicant|applicant@example.com/);
});
