export function isPendingContent(value: unknown): value is string {
	return typeof value === 'string' && /^TODO\(confirm\)(?::|$)/.test(value.trim());
}
