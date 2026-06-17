import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

/**
 * Build the Apify Actor input from node parameters.
 * Only the real Actor inputs are sent; the Output / Fields parameters shape the
 * data we return, they are not part of the Actor input.
 */
export function buildActorInput(
	context: IExecuteFunctions,
	itemIndex: number,
	defaultInput: Record<string, any>,
): Record<string, any> {
	const input: Record<string, any> = {
		...defaultInput,
		population_size: context.getNodeParameter('population_size', itemIndex, 1),
		exporter_fhir_use_us_core_ig: context.getNodeParameter('useUsCoreIg', itemIndex, false),
	};

	const seed = context.getNodeParameter('seed', itemIndex, 0) as number;
	if (seed) input.seed = seed;

	const referenceDate = context.getNodeParameter('reference_date', itemIndex, '') as string;
	if (referenceDate) input.reference_date = referenceDate;

	const gender = context.getNodeParameter('gender', itemIndex, '') as string;
	if (gender) input.gender = gender;

	const ageRange = context.getNodeParameter('age_range', itemIndex, '') as string;
	if (ageRange) input.age_range = ageRange;

	const state = context.getNodeParameter('state', itemIndex, '') as string;
	if (state) input.state = state;

	const city = context.getNodeParameter('city', itemIndex, '') as string;
	if (city) input.city = city;

	return input;
}

const resourceProperties: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Patient',
				value: 'patient',
			},
		],
		default: 'patient',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['patient'],
			},
		},
		options: [
			{
				name: 'Generate',
				value: 'generate',
				action: 'Generate synthetic patients',
				description: 'Generate synthetic patients and return one item per FHIR bundle',
			},
		],
		default: 'generate',
	},
];

const actorProperties: INodeProperties[] = [
	{
		displayName: 'Population Size',
		name: 'population_size',
		type: 'number',
		required: true,
		default: 1,
		typeOptions: { minValue: 1, maxValue: 100 },
		description: 'How many synthetic patients to generate (1 to 100)',
		displayOptions: { show: { resource: ['patient'], operation: ['generate'] } },
	},
	{
		displayName: 'Gender',
		name: 'gender',
		type: 'options',
		default: '',
		options: [
			{ name: 'Any', value: '' },
			{ name: 'Female', value: 'F' },
			{ name: 'Male', value: 'M' },
		],
		description: 'Only generate patients of this gender',
		displayOptions: { show: { resource: ['patient'], operation: ['generate'] } },
	},
	{
		displayName: 'Age Range',
		name: 'age_range',
		type: 'string',
		default: '',
		placeholder: 'e.g. 30-40',
		description: 'Only generate patients within this age range, as minAge-maxAge',
		displayOptions: { show: { resource: ['patient'], operation: ['generate'] } },
	},
	{
		displayName: 'State',
		name: 'state',
		type: 'string',
		default: '',
		placeholder: 'e.g. Massachusetts',
		description: 'US state name for patient location',
		displayOptions: { show: { resource: ['patient'], operation: ['generate'] } },
	},
	{
		displayName: 'City',
		name: 'city',
		type: 'string',
		default: '',
		placeholder: 'e.g. Boston',
		description: 'City for patient location. Requires a State to be set.',
		displayOptions: { show: { resource: ['patient'], operation: ['generate'] } },
	},
	{
		displayName: 'Reference Date',
		name: 'reference_date',
		type: 'string',
		default: '',
		placeholder: 'e.g. 20260101',
		description: 'Reference date for generation in YYYYMMDD format. Defaults to today.',
		displayOptions: { show: { resource: ['patient'], operation: ['generate'] } },
	},
	{
		displayName: 'Random Seed',
		name: 'seed',
		type: 'number',
		default: 0,
		description:
			'Seed for reproducible generation. The same seed produces the same patients. Use 0 for random.',
		displayOptions: { show: { resource: ['patient'], operation: ['generate'] } },
	},
	{
		displayName: 'Use US Core Implementation Guide',
		name: 'useUsCoreIg',
		type: 'boolean',
		default: false,
		description: 'Whether to generate FHIR bundles using US Core R4 Implementation Guide profiles',
		displayOptions: { show: { resource: ['patient'], operation: ['generate'] } },
	},
];

const outputProperties: INodeProperties[] = [
	{
		displayName: 'Output',
		name: 'output',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['patient'], operation: ['generate'] } },
		options: [
			{
				name: 'Raw',
				value: 'raw',
				description: 'Return every field the API produces for each FHIR bundle',
			},
			{
				name: 'Selected Fields',
				value: 'selected',
				description: 'Choose exactly which fields to return',
			},
			{
				name: 'Simplified',
				value: 'simplified',
				description: 'Return a compact set of the most useful bundle fields',
			},
		],
		default: 'simplified',
		description: 'How much data to return for each FHIR bundle',
	},
	{
		displayName: 'Fields to Include',
		name: 'fields',
		type: 'multiOptions',
		displayOptions: {
			show: { resource: ['patient'], operation: ['generate'], output: ['selected'] },
		},
		options: [
			{ name: 'Error', value: 'error' },
			{ name: 'File', value: 'file' },
			{ name: 'Format', value: 'format' },
			{ name: 'Generation Timestamp', value: 'generation_timestamp' },
			{ name: 'Key-Value Store Key', value: 'key_value_store_key' },
			{ name: 'Path', value: 'path' },
			{ name: 'Patient Count', value: 'patient_count' },
			{ name: 'Size MB', value: 'size_mb' },
			{ name: 'Stored in Key-Value Store', value: 'stored_in_kv_store' },
		],
		default: ['file', 'format', 'key_value_store_key', 'size_mb', 'stored_in_kv_store'],
		description: 'Which fields to return when Output is set to Selected Fields',
	},
];

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const properties: INodeProperties[] = [
	...resourceProperties,
	...actorProperties,
	...outputProperties,
	...authenticationProperties,
];
