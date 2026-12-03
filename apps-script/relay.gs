const SECRET_PROPERTY_KEY = 'APPS_SCRIPT_SECRET';
const SUBMISSION_ID_HEADER = '_netlify_submission_id';

function doPost(e) {
	const expectedSecret = PropertiesService.getScriptProperties().getProperty(SECRET_PROPERTY_KEY);
	const suppliedSecret = e && e.parameter ? e.parameter.secret : '';

	if (!expectedSecret || !suppliedSecret || expectedSecret !== suppliedSecret) {
		return jsonResponse({ ok: false, error: 'unauthorized' });
	}

	const body = e && e.postData ? e.postData.contents : '';
	let payload;
	try {
		payload = JSON.parse(body);
	} catch {
		return jsonResponse({ ok: false, error: 'invalid_json' });
	}

	if (!payload || !payload.data || typeof payload.data !== 'object' || Array.isArray(payload.data)) {
		return jsonResponse({ ok: false, error: 'missing_submission_data' });
	}

	const submissionId = getSubmissionId(payload);
	if (!submissionId) {
		return jsonResponse({ ok: false, error: 'missing_submission_id' });
	}

	const submission = payload.data;
	if (submission['bot-field']) {
		return jsonResponse({ ok: false, error: 'spam_submission' });
	}

	const fieldNames = Object.keys(submission);
	if (fieldNames.length === 0) {
		return jsonResponse({ ok: false, error: 'empty_submission' });
	}
	if (fieldNames.includes(SUBMISSION_ID_HEADER)) {
		return jsonResponse({ ok: false, error: 'reserved_field_name' });
	}

	const lock = LockService.getScriptLock();
	lock.waitLock(10000);
	let duplicate;
	try {
		duplicate = appendSubmission(submission, fieldNames, submissionId);
		SpreadsheetApp.flush();
	} finally {
		lock.releaseLock();
	}

	return jsonResponse({ ok: true, duplicate });
}

function getSubmissionId(payload) {
	const id = payload.id ?? payload.submission_id ?? payload.submissionId ?? payload.number;
	if (typeof id !== 'string' && typeof id !== 'number') {
		return '';
	}

	const normalizedId = String(id).trim();
	return normalizedId.length > 0 && normalizedId.length <= 255 ? normalizedId : '';
}

function appendSubmission(submission, fieldNames, submissionId) {
	const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
	if (!spreadsheet) {
		throw new Error('No spreadsheet is bound to this Apps Script project.');
	}

	const sheet = spreadsheet.getActiveSheet();
	if (!sheet) {
		throw new Error('No active sheet is available.');
	}

	const lastColumn = sheet.getLastColumn();
	let headers = lastColumn > 0
		? sheet.getRange(1, 1, 1, lastColumn).getValues()[0].map((value) => String(value || ''))
		: [];

	if (headers.length === 0) {
		headers = fieldNames.slice();
	} else {
		fieldNames.forEach((fieldName) => {
			if (!headers.includes(fieldName)) {
				const emptyColumn = headers.indexOf('');
				if (emptyColumn === -1) {
					headers.push(fieldName);
				} else {
					headers[emptyColumn] = fieldName;
				}
			}
		});
	}
	if (!headers.includes(SUBMISSION_ID_HEADER)) {
		headers.push(SUBMISSION_ID_HEADER);
	}

	const maximumColumns = sheet.getMaxColumns();
	if (maximumColumns < headers.length) {
		sheet.insertColumnsAfter(maximumColumns, headers.length - maximumColumns);
	}

	sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
	const idColumn = headers.indexOf(SUBMISSION_ID_HEADER) + 1;
	const lastRow = sheet.getLastRow();
	if (lastRow > 1) {
		const existingIds = sheet.getRange(2, idColumn, lastRow - 1, 1).getValues();
		if (existingIds.some((row) => String(row[0]) === submissionId)) {
			return true;
		}
	}

	const row = headers.map((header) =>
		header === SUBMISSION_ID_HEADER ? submissionId : toCellValue(submission[header]),
	);
	sheet.appendRow(row);
	return false;
}

function toCellValue(value) {
	if (value === null || value === undefined) {
		return '';
	}

	if (Array.isArray(value)) {
		value = value.join(', ');
	}

	if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') {
		throw new Error('Submission values must be simple text or scalar values.');
	}

	const text = String(value);
	return /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
}

function jsonResponse(body) {
	return ContentService
		.createTextOutput(JSON.stringify(body))
		.setMimeType(ContentService.MimeType.JSON);
}
