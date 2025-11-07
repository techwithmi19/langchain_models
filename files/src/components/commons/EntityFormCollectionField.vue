<template>
	<div>
		<div class="d-flex flex-row align-center py-3">
			<span class="mr-3">{{ $t(`app.dynamic.fields.${formField.text}`) }}</span>
			<v-divider />
		</div>
		<div
			v-for="[idx, item] of collection.entries()"
			:key="`key_${formField.value}_${idx}`"
			class="d-flex justify-space-around"
		>
			<div class="flex-grow-1">
				<entity-form
					class="flex-grow-1"
					:input-entity="item"
					:details-fields-override="fields"
					:action-override="'edit'"
					disable-controls
					:selected-locale="selectedLocale"
					:reference-query-filters="referenceQueryFilters"
					:wrap-multiple-autocomplete-input="wrapMultipleInput"
					@entity-updated="handleUpdate($event, idx)"
				/>
			</div>
			<div class="pt-4">
				<v-btn icon @click="removeItem(idx)">
					<v-icon size="20">{{ globalIcons.actions.delete }}</v-icon>
				</v-btn>
			</div>
		</div>

		<div v-if="displayNewItem">
			<entity-form
				:details-fields-override="fields"
				action-override="create"
				disable-controls
				:selected-locale="selectedLocale"
				:reference-query-filters="referenceQueryFilters"
				:wrap-multiple-autocomplete-input="wrapMultipleInput"
				@entity-updated-with-validators="handleNewItemUpdate"
			/>
		</div>

		<div class="pb-3">
			<div v-if="displayNewItem" class="d-flex flex-row align-center">
				<v-btn color="primary" class="mr-2" :disabled="!newItemValid" @click="confirmNewItem">
					{{ $t('app.label.CONFIRM') }}
				</v-btn>
				<secondary-button @click="cancelNewItem">
					{{ $t('app.label.CANCEL_ACTION') }}
				</secondary-button>
			</div>
			<div v-else>
				<v-btn color="primary" @click="addNewItem">
					{{ $t('app.label.ADD') }}
				</v-btn>
			</div>
		</div>
		<v-divider />
	</div>
</template>

<script>
import cloneDeep from 'lodash-es/cloneDeep';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';

export default {
	name: 'EntityFormCollectionField',
	components: { SecondaryButton, EntityForm: () => import('@/components/commons/EntityForm') },
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		formField: {
			type: Object,
		},
		selectedLocale: {
			type: String,
		},
		actionOverride: {
			type: String,
		},
		referenceQueryFilters: {
			type: Object,
		},
		wrapMultipleInput: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			collection: [],
			fields: null,
			displayNewItem: false,
			newItem: null,
			newItemValid: false,
		};
	},
	watch: {
		value: {
			handler() {
				this.collection = cloneDeep(this.value);
			},
		},
	},
	created() {
		if (this.formField['collectionFields']['formRows']) {
			this.fields = this.formField['collectionFields'];
		} else {
			this.fields = {
				formRows: [{ formRowCols: [{ formFields: this.formField['collectionFields'] }] }],
			};
		}

		if (this.actionOverride !== 'create' && this.value) {
			this.collection = cloneDeep(this.value);
		}
	},
	methods: {
		handleUpdate(event, index) {
			this.collection[index] = event;

			this.$emit('change', cloneDeep(this.collection));
		},
		addNewItem() {
			this.displayNewItem = true;
		},
		handleNewItemUpdate(event) {
			this.newItem = event.entity;
			this.newItemValid = event.validation.valid;
		},
		confirmNewItem() {
			this.collection.push(this.newItem);
			this.$emit('change', cloneDeep(this.collection));
			this.displayNewItem = false;
			this.newItem = null;
		},
		cancelNewItem() {
			this.displayNewItem = false;
			this.newItem = null;
		},
		removeItem(index) {
			this.collection.splice(index, 1);
			this.$emit('change', cloneDeep(this.collection));
		},
	},
};
</script>

<style scoped></style>
