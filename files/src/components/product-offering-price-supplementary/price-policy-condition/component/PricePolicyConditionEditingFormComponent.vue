<template>
	<entity-form
		ref="form"
		details-fields-name="formProdOfferingPricePolicyCondition"
		:input-entity="editItem"
		:action-override="localAction"
		permission-type="ProdOfferingPricePolicyCondition"
		@entity-updated="entityUpdated"
		@entityCreationDelegate="entityCreate"
		@entitySavingDelegate="entitySave"
		@actionDiscardCreateEditEntity="discard"
		@resetChanges="handleResetChanges"
	>
		<template
			v-slot:custom.prodOfferingPricePolicyStatementIds="{
				entity,
				errors,
				label,
				readonly,
				disabled,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
				simpleGetter,
				simpleSetter,
			}"
		>
			<div>
				<v-row
					v-for="char in priceImpactingCharacteristics"
					:key="char.id"
					class="d-flex flex-row align-center"
				>
					<v-col cols="4" class="text-start">
						<span>{{ char.name }}</span>
					</v-col>
					<v-col cols="8">
						<entity-reference-field-autocomplete
							:value="char.statementId"
							:label="label"
							:items="getStatementsByCharId(char.id)"
							:error-messages="errors"
							:disabled="disabled"
							:readonly="readonly"
							small-chips
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							menu-items-text-no-truncate
							@handleEntityReferenceFieldLookup="lookupStatements"
							@input="inputStatement($event, char, entity, simpleSetter)"
							@blur="fieldBlur($event)"
						/>
					</v-col>
				</v-row>
			</div>
		</template>
		<template v-slot:custom.view.prodOfferingPricePolicyStatementIds="{ entityToView, formField }">
			<entity-value-render
				:entity="entityToView"
				:definition="{
					value: formField.value,
					text: formField.text,
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPricePolicyStatement',
					multiple: true,
				}"
				render-null-value
				fetch-reference
			/>
		</template>
	</entity-form>
</template>
<script>
import EntityForm from '../../../commons/EntityForm';
import EntityReferenceFieldAutocomplete from '../../../commons/EntityReferenceFieldAutocomplete';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityValueRender from '@/components/commons/EntityValueRender';
import { comparison, inList } from 'rsql-builder';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'PricePolicyConditionEditingFormComponent',
	components: {
		EntityForm,
		EntityValueRender,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		actionOverride: {
			type: String,
		},
		editItem: {
			type: Object,
		},
	},
	data: () => ({
		localAction: 'view',
		priceImpactingCharacteristics: [],
		parentTemplateId: null,
		availablePricePolicyStatements: [],
		loadingMeta: false,
	}),
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValues: 'getStoreReferenceValues',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
	},
	watch: {
		actionOverride: {
			handler(newValue) {
				this.localAction = newValue;
			},
			immediate: true,
		},
		editItem: {
			handler(value) {
				if (!value) {
					return;
				}
				let statementsIds = value['prodOfferingPricePolicyStatementIds'];
				this.parentTemplateId = value.productOfferingTemplateId;
				this.resolveStatements(statementsIds);
			},
			deep: true,
		},
		parentTemplateId: {
			handler(value, oldValue) {
				if (!value) {
					this.priceImpactingCharacteristics = [];
					return;
				}
				if (value === oldValue) {
					return;
				}
				this.fetchPriceImpactingCharacteristics(value);
			},
		},
	},
	mounted() {
		if (this.editItem) {
			this.parentTemplateId = this.editItem.productOfferingTemplateId;
			this.fetchPriceImpactingCharacteristics(this.parentTemplateId);
		}
	},
	methods: {
		//TODO: refactor this hell
		inputStatement(event, char, entity, setter) {
			char.statementId = event;
			let result = this.priceImpactingCharacteristics
				.filter((char) => !!char.statementId)
				.map((char) => char.statementId)
				.flat();
		},
		resolveStatements(statementIds) {
			this.availablePricePolicyStatements = [];
			if (!this.priceImpactingCharacteristics.length) {
				return;
			}
			let charIds = [];
			this.priceImpactingCharacteristics.forEach((char) => {
				charIds.push(char.id);
			});
			let filter = comparison('variableProdOfferingCharacteristicId', inList(...charIds));

			RepositoryFactory.get('repoProdOfferingPricePolicyStatement')
				.getMergedByCRId({
					changeRequestId: this.getSelectedChangeRequest.id,
					filter: filter,
				})
				.then((response) => {
					this.availablePricePolicyStatements = cloneDeep(response.data);
					if (statementIds && statementIds.length) {
						for (let itemStatementId of statementIds) {
							const tempStatement = response.data?.find((el) => el.id === itemStatementId);
							if (tempStatement) {
								let charId = tempStatement['variableProdOfferingCharacteristicId'];
								if (charId) {
									let tempPriceImpactingChar = this.priceImpactingCharacteristics.find(
										(el) => el.id === charId
									);
									if (tempPriceImpactingChar) {
										tempPriceImpactingChar.statementId = itemStatementId;
									}
								}
							}
						}
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loadingMeta = false;
				});
		},
		fetchPriceImpactingCharacteristics(productOfferingTemplateId) {
			this.loadingMeta = true;
			this.priceImpactingCharacteristics = [];
			if (productOfferingTemplateId) {
				RepositoryFactory.get('repoProdOfferingCharInvolvement')
					.getMergedByCRId({
						changeRequestId: this.getSelectedChangeRequest.id,
						parentId: productOfferingTemplateId,
						filter: 'isPriceImpacting==true',
					})
					.then((response) => {
						if (response.data && response.data.length > 0) {
							this.priceImpactingCharacteristics = response.data
								.map((involvement) => {
									return {
										id: involvement.prodOfferingCharId,
										name: involvement.name,
									};
								})
								.filter((characteristic, index, array) => array.indexOf(characteristic) === index);
							if (this.actionOverride === 'edit' || this.actionOverride === 'view') {
								this.resolveStatements(this.editItem.prodOfferingPricePolicyStatementIds);
							} else {
								this.resolveStatements();
							}
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		getStatementsByCharId(id) {
			return this.availablePricePolicyStatements.filter(
				(statement) => statement.variableProdOfferingCharacteristicId === id
			);
		},
		entityCreate(entity) {
			RepositoryFactory.get('repoProdOfferingPricePolicyCondition')
				.create(entity)
				.then((response) => {
					this.reset();
					this.localAction = 'edit'; //trigger watcher in entity form
					this.localAction = 'view';
					this.$emit('entityCreated', response.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySave(entity) {
			RepositoryFactory.get('repoProdOfferingPricePolicyCondition')
				.update(entity.id, entity)
				.then((_) => {
					this.reset();
					this.localAction = 'edit'; //trigger watcher in entity form

					this.$emit('entitySaved');
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.localAction = 'view';
				});
		},
		discard() {
			this.$emit('discard');
			this.localAction = 'view';
		},
		reset() {
			this.priceImpactingCharacteristics = [];
			this.fetchPriceImpactingCharacteristics(this.parentTemplateId);
		},
		lookupStatements() {
			this.fetchPriceImpactingCharacteristics(this.parentTemplateId);
		},
		entityUpdated(entity) {
			if (entity.productOfferingTemplateId !== this.parentTemplateId) {
				this.parentTemplateId = entity.productOfferingTemplateId;
				this.$refs.form.simpleDeleter('prodOfferingPricePolicyStatementIds');
			}
		},
		handleResetChanges(originalEntity) {
			this.priceImpactingCharacteristics.forEach((el) => {
				el.statementId = cloneDeep(null);
			});
			this.resolveStatements(originalEntity['prodOfferingPricePolicyStatementIds']);
		},
	},
};
</script>
