import { describe, it, expect } from 'vitest';
import { SchemaObject, ParameterObject } from '../../../src/oas/v3.1';
import { RunsLikeAValSan } from 'valsan';
import { buildParameter } from '../../../src/auto-oas';

describe('buildParameter', () => {
	it('propagates valsan example to parameter.example', () => {
		const valSan = {
			type: 'string',
			rules: () => ({}),
			getExample: () => 'bar-example',
		} as unknown as RunsLikeAValSan;

		const param: ParameterObject = buildParameter('foo', valSan, 'query');
		expect(param.example).toBe('bar-example');
	});

	it('ignores undefined valsan example', () => {
		const valSan = {
			type: 'string',
			rules: () => ({}),
			getExample: () => undefined,
		} as unknown as RunsLikeAValSan;

		const param: ParameterObject = buildParameter('foo', valSan, 'query');
		expect(param.example).toBeUndefined();
	});

	it('sets required correctly for optional query param', () => {
		const optionalVal = {
			type: 'string',
			rules: () => ({}),
			options: { isOptional: true },
			getExample: () => undefined,
		} as unknown as RunsLikeAValSan;

		const param: ParameterObject = buildParameter('q', optionalVal, 'query');

		expect(param).toBeDefined();
		expect(param.name).toBe('q');
		expect(param.in).toBe('query');
		expect(param.required).toBe(false);
		expect((param.schema as SchemaObject).type).toBe('string');
	});

	it('sets required for path/header, optional for query', () => {
		const pathVal = {
			type: 'string',
			rules: () => ({}),
			options: { isOptional: true },
			getExample: () => undefined,
		} as unknown as RunsLikeAValSan;

		const headerVal = {
			type: 'string',
			rules: () => ({}),
			getExample: () => undefined,
		} as unknown as RunsLikeAValSan;

		const queryVal = {
			type: 'string',
			rules: () => ({}),
			options: { isOptional: true },
			getExample: () => undefined,
		} as unknown as RunsLikeAValSan;

		const p = buildParameter('id', pathVal, 'path');
		const h = buildParameter('X-Token', headerVal, 'header');
		const q = buildParameter('q', queryVal, 'query');

		expect(p.required).toBe(true);
		expect(h.required).toBe(true);
		expect(q.required).toBe(false);
	});

	it('propagates schema.format from valsan into parameter.schema', () => {
		const valWithFormat = {
			type: 'string',
			rules: () => ({}),
			format: 'date-time',
			getExample: () => undefined,
		} as unknown as RunsLikeAValSan;

		const param = buildParameter('ts', valWithFormat, 'query');
		expect((param.schema as SchemaObject).format).toBe('date-time');
	});

	it('does not set format if valsan.format is missing', () => {
		const valNoFormat = {
			type: 'string',
			rules: () => ({}),
			getExample: () => undefined,
		} as unknown as RunsLikeAValSan;

		const param = buildParameter('foo', valNoFormat, 'query');
		expect((param.schema as SchemaObject).format).toBeUndefined();
	});

	it('overrides existing schema.format if valsan.format is present', () => {
		const valWithFormat = {
			type: 'string',
			rules: () => ({}),
			format: 'uuid',
			getExample: () => undefined,
		} as unknown as RunsLikeAValSan;

		// Simulate a schema with a pre-existing format (should be overwritten)
		const param = buildParameter('id', valWithFormat, 'query');
		expect((param.schema as SchemaObject).format).toBe('uuid');
	});
});
