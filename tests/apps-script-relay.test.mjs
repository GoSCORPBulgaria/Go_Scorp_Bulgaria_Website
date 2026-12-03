import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { test } from 'node:test';

const script = await readFile(new URL('../apps-script/relay.gs', import.meta.url), 'utf8');

function createAppsScriptContext() {
	const values = [];
	let lockHeld = false;
	const sheet = {
		getLastColumn() {
			return values[0]?.length ?? 0;
		},
		getLastRow() {
			return values.length;
		},
		getMaxColumns() {
			return Math.max(values[0]?.length ?? 0, 1);
		},
		getRange(row, column, rowCount = 1, columnCount = 1) {
			return {
				getValues() {
					return Array.from({ length: rowCount }, (_, rowOffset) =>
						Array.from({ length: columnCount }, (_, columnOffset) =>
							values[row - 1 + rowOffset]?.[column - 1 + columnOffset] ?? '',
						),
					);
				},
				setValues(rows) {
					rows.forEach((newRow, rowOffset) => {
						values[row - 1 + rowOffset] ??= [];
						newRow.forEach((value, columnOffset) => {
							values[row - 1 + rowOffset][column - 1 + columnOffset] = value;
						});
					});
				},
			};
		},
		insertColumnsAfter(_column, count) {
			values.forEach((row) => row.push(...Array(count).fill('')));
		},
		appendRow(row) {
			values.push(row);
		},
	};
	const context = {
		PropertiesService: {
			getScriptProperties: () => ({ getProperty: () => 'expected-secret' }),
		},
		LockService: {
			getScriptLock: () => ({
				waitLock() {
					assert.equal(lockHeld, false);
					lockHeld = true;
				},
				releaseLock() {
					lockHeld = false;
				},
			}),
		},
		SpreadsheetApp: {
			getActiveSpreadsheet: () => ({ getActiveSheet: () => sheet }),
			flush() {},
		},
		ContentService: {
			MimeType: { JSON: 'application/json' },
			createTextOutput(text) {
				return {
					text,
					setMimeType() {
						return this;
					},
				};
			},
		},
	};

	vm.runInNewContext(script, context);

	return {
		values,
		doPost(event) {
			return JSON.parse(context.doPost(event).text);
		},
	};
}

function eventFor(id, data, secret = 'expected-secret') {
	return {
		parameter: { secret },
		postData: { contents: JSON.stringify({ id, data }) },
	};
}

test('writes one aligned row and ignores a retry with the same submission ID', () => {
	const { values, doPost } = createAppsScriptContext();

	assert.deepEqual(doPost(eventFor('submission-1', { name: 'Test', email: 'test@example.com' })), {
		ok: true,
		duplicate: false,
	});
	assert.deepEqual(doPost(eventFor('submission-1', { name: 'Test', email: 'test@example.com' })), {
		ok: true,
		duplicate: true,
	});

	assert.deepEqual(JSON.parse(JSON.stringify(values)), [
		['name', 'email', '_netlify_submission_id'],
		['Test', 'test@example.com', 'submission-1'],
	]);
});

test('rejects an incorrect secret without writing a row', () => {
	const { values, doPost } = createAppsScriptContext();

	assert.deepEqual(doPost(eventFor('submission-1', { name: 'Test' }, 'wrong-secret')), {
		ok: false,
		error: 'unauthorized',
	});
	assert.deepEqual(JSON.parse(JSON.stringify(values)), []);
});
