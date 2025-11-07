<template>
	<div
		v-if="!inputFieldConfig || (inputFieldConfig && types.includes(inputFieldConfig.type))"
		class="pb-1"
	>
		<v-autocomplete
			v-model="fieldConfig.type"
			:label="$t('app.label.TYPE')"
			:items="types"
			filled
			rounded
			:disabled="disabled"
		/>
		<template v-for="commonMandatoryProp of commonMandatoryProps">
			<v-text-field
				:key="commonMandatoryProp.id"
				v-model="fieldConfig[commonMandatoryProp.id]"
				:label="commonMandatoryProp.name"
				filled
				rounded
				:disabled="disabled"
			/>
		</template>
		<template v-for="commonOptionalProp of commonOptionalProps">
			<div :key="commonOptionalProp.id">
				<v-checkbox
					v-if="commonOptionalProp.isBool"
					v-model="fieldConfig[commonOptionalProp.id]"
					:label="commonOptionalProp.name"
				/>
				<v-text-field
					v-else
					v-model="fieldConfig[commonOptionalProp.id]"
					:label="commonOptionalProp.name"
					filled
					rounded
				/>
			</div>
		</template>
		<template v-if="fieldConfig.type">
			<template v-for="typeProp of typeSpecificProps[fieldConfig.type]">
				<div :key="typeProp.id">
					<v-autocomplete
						v-if="typeProp.id === 'listName'"
						v-model="fieldConfig[typeProp.id]"
						:label="typeProp.name"
						:items="dictionaries"
						filled
						rounded
					/>
					<v-autocomplete
						v-else-if="typeProp.id === 'storeReferenceName'"
						v-model="fieldConfig[typeProp.id]"
						:label="typeProp.name"
						:items="storeReferences"
						filled
						rounded
					/>
					<v-autocomplete
						v-else-if="typeProp.id === 'referenceRepositoryName'"
						v-model="fieldConfig[typeProp.id]"
						:label="typeProp.name"
						:items="repositories"
						filled
						rounded
					/>
					<v-checkbox
						v-else-if="typeProp.isBool"
						v-model="fieldConfig[typeProp.id]"
						:label="typeProp.name"
					/>
					<v-text-field
						v-else
						v-model="fieldConfig[typeProp.id]"
						:label="typeProp.name"
						filled
						rounded
					/>
				</div>
			</template>
		</template>
		<v-btn color="primary" @click="save">{{ $t('app.label.SAVE_ACTION') }}</v-btn>
	</div>
	<div v-else>
		{{ $t('app.label.FIELD_EDITING_RESTRICTED') }}
	</div>
</template>

<script>
import cloneDeep from 'lodash-es/cloneDeep';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'EntityFormDesignerField',
	props: {
		inputFieldConfig: {
			type: Object,
		},
	},
	data() {
		return {
			fieldConfig: {},
			types: [
				'text-input',
				'text-description',
				'number-input',
				'date-input',
				'time-input',
				'dateTime-input',
				'list',
				'storeReference',
				'reference',
			],
			commonMandatoryProps: [
				{
					id: 'value',
					name: 'Value',
				},
			],
			commonOptionalProps: [
				{
					id: 'text',
					name: 'Text',
				},
				{
					id: 'vee',
					name: 'Validations',
				},
				{
					id: 'multiple',
					name: 'Multiple',
					isBool: true,
				},
				{
					id: 'notEditable',
					name: 'Not Editable',
					isBool: true,
				},
			],
			typeSpecificProps: {
				list: [
					{
						id: 'listName',
						name: 'List Name',
					},
				],
				reference: [
					{
						id: 'referenceName',
						name: 'Reference Name',
					},
					{
						id: 'referenceRepositoryName',
						name: 'Reference Repository Name',
					},
					{
						id: 'link',
						name: 'Link',
						isBool: true,
					},
				],
				storeReference: [
					{
						id: 'storeReferenceName',
						name: 'Store Reference Name',
					},
					{
						id: 'link',
						name: 'Link',
						isBool: true,
					},
				],
			},
		};
	},
	computed: {
		...mapGetters('dictionary', {
			getDictionary: 'getDictionary',
		}),
		...mapGetters('catalog', {
			getStoreReferences: 'getStoreReferences',
		}),
		dictionaries() {
			return Object.keys(this.getDictionary());
		},
		storeReferences() {
			return Object.keys(this.getStoreReferences());
		},
		repositories() {
			return Object.keys(RepositoryFactory.getAll());
		},
		disabled() {
			return this.inputFieldConfig !== null && this.inputFieldConfig !== undefined;
		},
	},
	created() {
		if (this.inputFieldConfig) {
			this.fieldConfig = cloneDeep(this.inputFieldConfig);
		}
	},
	methods: {
		save() {
			this.$emit('saveFormFieldConfig', this.fieldConfig);
		},
	},
};
</script>

<style scoped></style>
