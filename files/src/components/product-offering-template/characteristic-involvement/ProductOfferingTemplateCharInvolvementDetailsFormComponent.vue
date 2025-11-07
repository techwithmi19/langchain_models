<template>
	<entity-form
		v-if="internalEntity"
		ref="involvementDetailsForm"
		:input-entity="internalEntity"
		permission-type="ProdOfferingCharInvolvement"
		details-fields-name="formProductOfferingCharacteristicInvolvementDetails"
		:action-override="actionOverride"
		:parent-entity-id="productOfferingTemplateId"
		:parent-entity-id-key="'productOfferingTemplateId'"
		:read-only-cols="2"
		@actionEditEntity="entityEditInit"
		@entitySavingDelegate="saveEntity"
		@actionDiscardCreateEditEntity="discard"
	>
		<template
			v-slot:custom.defaultValueField="{
				entity,
				label,
				errors,
				disabled,
				readonly,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				simpleSetter,
				simpleGetter,
				formField,
				fieldBlur,
			}"
		>
			<entity-reference-field-autocomplete
				v-if="computedCharacteristicListed"
				:value="simpleGetter(formField.value)"
				:label="label"
				:items="availableValues"
				:error-messages="errors"
				:disabled="disabled"
				:readonly="readonly"
				:hide-refresh="true"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="simpleSetter(formField.value, $event)"
				@click:clear="clearDefaultValue(entity, simpleSetter)"
				@blur="fieldBlur($event)"
			/>
			<v-text-field
				v-else
				:value="simpleGetter(formField.value)"
				:type="computedCharacteristicValueTypeNumber ? 'number' : 'text'"
				:label="label"
				:disabled="disabled"
				:error-messages="errors"
				:readonly="readonly"
				:clearable="!readonly"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="simpleSetter(formField.value, $event)"
				@blur="fieldBlur($event)"
			/>
		</template>
		<template
			v-slot:custom.minValue="{
				errors,
				disabled,
				readonly,
				label,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				simpleSetter,
				simpleGetter,
				formField,
				fieldBlur,
			}"
		>
			<v-text-field
				v-show="computedNumericCharacteristic"
				:value="simpleGetter(formField.value)"
				type="number"
				:label="label"
				:error-messages="errors"
				:disabled="disabled"
				:readonly="readonly"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="simpleSetter(formField.value, $event)"
				@blur="fieldBlur($event)"
			/>
			<div v-show="!computedNumericCharacteristic">
				{{ $t('app.notification.CHARACTERISTIC_IS_NOT_NUMERIC') }}
			</div>
		</template>
		<template
			v-slot:custom.maxValue="{
				errors,
				disabled,
				readonly,
				label,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				simpleSetter,
				simpleGetter,
				formField,
				fieldBlur,
			}"
		>
			<v-text-field
				v-show="computedNumericCharacteristic"
				:value="simpleGetter(formField.value)"
				type="number"
				:label="label"
				:error-messages="errors"
				:disabled="disabled"
				:readonly="readonly"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="simpleSetter(formField.value, $event)"
				@blur="fieldBlur($event)"
			/>
		</template>
		<template
			v-slot:custom.billingSpecificationCharacteristicId="{
				entity,
				errors,
				label,
				disabled,
				readonly,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				simpleSetter,
				simpleGetter,
				fieldBlur,
			}"
		>
			<v-row v-if="billingProductSpecifications.length">
				<v-col cols="6">
					<entity-reference-field-autocomplete
						v-model="selectedBillingSpec"
						:label="$t('app.entity.BILLING_PRODUCT_SPEC')"
						:items="billingProductSpecifications"
						:error-messages="errors"
						:disabled="disabled"
						:readonly="readonly"
						return-object
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						@handleEntityReferenceFieldLookup="fetchBillingSpecs"
						@click:clear="clearBillingSpec(entity)"
						@blur="fieldBlur($event)"
					/>
				</v-col>
				<v-col cols="6">
					<entity-reference-field-autocomplete
						:value="simpleGetter('billingSpecificationCharacteristicId')"
						:label="label"
						:items="selectedBillingSpec ? selectedBillingSpec['characteristics'] : []"
						:error-messages="errors"
						:disabled="disabled || !selectedBillingSpec"
						:readonly="readonly"
						hide-refresh
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						@input="simpleSetter('billingSpecificationCharacteristicId', $event)"
						@blur="fieldBlur($event)"
					/>
				</v-col>
			</v-row>
			<div v-else>
				{{ $t('app.notification.BILLING_SPECIFICATION_IS_NOT_DEFINED') }}
			</div>
		</template>
		<template v-slot:custom.view.defaultValueField="{ formField, entityToView }">
			<entity-value-render
				:entity="entityToView"
				:definition="computeDefaultFieldDefinition(formField, entityToView)"
				render-null-value
			/>
		</template>
		<template v-slot:custom.view.minValue="{ formField, entityToView }">
			<entity-value-render
				:entity="entityToView"
				:definition="{
					value: formField.value,
					text: formField.text,
					type: 'text',
				}"
				render-null-value
			/>
		</template>
		<template v-slot:custom.view.maxValue="{ formField, entityToView }">
			<entity-value-render
				:entity="entityToView"
				:definition="{
					value: formField.value,
					text: formField.text,
					type: 'text',
				}"
				render-null-value
			/>
		</template>
		<template v-slot:custom.view.billingSpecificationCharacteristicId="{ formField, entityToView }">
			<entity-value-render
				:entity="entityToView"
				fetch-reference
				:definition="{
					value: formField.value,
					text: formField.text,
					type: 'reference',
					referenceRepositoryName: 'repoBillingSpecificationCharacteristic',
				}"
				render-null-value
			/>
		</template>
	</entity-form>
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityForm from '../../commons/EntityForm';
import EntityReferenceFieldAutocomplete from '../../commons/EntityReferenceFieldAutocomplete';
import cloneDeep from 'lodash-es/cloneDeep';
import EntityValueRender from '@/components/commons/EntityValueRender';

export default {
	name: 'ProductOfferingTemplateCharInvolvementDetailsFormComponent',
	components: {
		EntityValueRender,
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		inputEntity: {
			type: Object,
			required: true,
		},
		productOfferingTemplateId: {
			type: String,
			required: true,
		},
		availableValues: {
			type: Array,
			default: () => [],
		},
		actionOverride: {
			type: String,
			required: true,
		},
	},
	data() {
		return {
			internalEntity: null,
			subscription: null,
			selectedBillingSpec: null,
			billingProductSpecifications: [],
		};
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
			getStoreReferenceValues: 'getStoreReferenceValues',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedBillingSpecs() {
			return this.getStoreReferenceValues('BillingSpecification');
		},
		computedCharacteristic() {
			if (!this.inputEntity) {
				return null;
			}
			return this.getStoreReferenceValue(
				'ProductOfferingCharacteristic',
				this.inputEntity.prodOfferingCharId
			);
		},
		computedCharacteristicValueTypeNumber() {
			return (
				this.computedCharacteristic &&
				this.computedCharacteristic.valueType === this.enums.VALUE_TYPE.NUMBER
			);
		},
		computedCharacteristicListed() {
			let characteristic = this.computedCharacteristic;
			return characteristic ? characteristic.isList : false;
		},
		computedNumericCharacteristic() {
			let characteristic = this.computedCharacteristic;
			return (
				characteristic &&
				!characteristic.isList &&
				(characteristic.valueType === this.enums.VALUE_TYPE.NUMBER ||
					characteristic['businessType'] === this.enums.BUSINESS_TYPE.ALLOWANCE ||
					characteristic.valueType === this.enums.VALUE_TYPE.DECIMAL ||
					characteristic['businessType'] === this.enums.BUSINESS_TYPE.QUANTITY)
			);
		},
	},
	watch: {
		inputEntity: {
			deep: true,
			handler(value) {
				this.injectEntity(value);
				this.fetchViewBillingSpecs();
			},
		},
		getSelectedChangeRequestId(value) {
			if (!value) {
				return;
			}
			this.fetchBillingSpecs();
		},
		actionOverride(value) {
			if (value === 'view') {
				this.fetchViewBillingSpecs();
			} else if (value === 'edit') {
				this.fetchBillingSpecs();
			}
		},
		internalEntity(value) {
			if (value) {
				this.postInit();
			}
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation) => {
			if (mutation.type === 'versioning/selectChangeRequest' && this.actionOverride === 'edit') {
				this.fetchBillingSpecs();
			}
		});
	},
	mounted() {
		this.injectEntity(this.inputEntity);
		this.fetchViewBillingSpecs();
	},
	methods: {
		computeDefaultFieldDefinition(formField, entity) {
			let definition = { text: formField.text, type: 'text' };
			if (this.computedCharacteristicListed) {
				definition.value = 'defaultValue.name';
			} else {
				definition.value = 'defaultValueText';
			}
			return definition;
		},
		fetchViewBillingSpecs() {
			this.billingProductSpecifications = [];
			this.selectedBillingSpec = this.computedBillingSpecs.find((spec) =>
				spec.characteristics.some(
					(char) => char.id === this.internalEntity['billingSpecificationCharacteristicId']
				)
			);
			this.billingProductSpecifications = this.computedBillingSpecs;
		},
		fetchBillingSpecs() {
			this.billingProductSpecifications = [];
			if (!this.getSelectedChangeRequestId) {
				return;
			}
			RepositoryFactory.get('repoProductOfferingTemplateToBillingSpecification')
				.getMergedByCRId({
					changeRequestId: this.getSelectedChangeRequestId,
					parentId: this.productOfferingTemplateId,
				})
				.then((responseBillingSpecs) => {
					responseBillingSpecs.data
						.map((billingSpecRef) => {
							let billingSpec = this.computedBillingSpecs.find(
								(spec) => spec.id === billingSpecRef.billingSpecificationId
							);
							billingSpecRef.name = billingSpec
								? billingSpec.name
								: billingSpecRef.billingSpecificationId;
							return billingSpecRef;
						})
						.forEach((el1) => {
							let billingSpec = el1;
							billingSpec['characteristics'] = [];
							RepositoryFactory.get('repoBillingSpecificationCharacteristic')
								.getReferenceList({
									parentId: billingSpec.billingSpecificationId,
								})
								.then((charResponse) => {
									let characteristics = charResponse.data;
									if (
										characteristics.some(
											(char) =>
												this.internalEntity['billingSpecificationCharacteristicId'] === char.id
										)
									) {
										this.selectedBillingSpec = billingSpec;
									}
									billingSpec['characteristics'].push(...characteristics);
									this.billingProductSpecifications.push(billingSpec);
								});
						});
				});
		},
		entityEditInit() {
			this.fetchBillingSpecs();
		},
		postInit() {
			this.$nextTick(() => {
				let defaultValueField;
				if (this.computedCharacteristicListed) {
					defaultValueField = this.internalEntity.defaultValueId;
				} else {
					defaultValueField = this.internalEntity.defaultValueText;
				}
				this.internalEntity.defaultValueField = defaultValueField;
				if (
					this.computedCharacteristic &&
					this.computedCharacteristic['businessType'] === this.enums.BUSINESS_TYPE.SALE_TYPE
				) {
					this.$refs.involvementDetailsForm.editFieldConfiguration(
						'isMandatory',
						'alwaysDisabled',
						true,
						false
					);
				} else {
					this.$refs.involvementDetailsForm.editFieldConfiguration(
						'isMandatory',
						'alwaysDisabled',
						false,
						false
					);
				}

				if (
					this.computedCharacteristic &&
					this.computedCharacteristic.valueType === this.enums.VALUE_TYPE.NUMBER &&
					!this.computedCharacteristic.isList
				) {
					this.$refs.involvementDetailsForm.editFieldConfiguration(
						'minValue',
						'vee',
						'integer',
						false
					);
					this.$refs.involvementDetailsForm.editFieldConfiguration(
						'maxValue',
						'vee',
						'integer|minMaxValidation:@minValue',
						false
					);
				} else {
					this.$refs.involvementDetailsForm.editFieldConfiguration('minValue', 'vee', null, false);
					this.$refs.involvementDetailsForm.editFieldConfiguration(
						'maxValue',
						'vee',
						'minMaxValidation:@minValue',
						false
					);
				}
			});
		},
		injectEntity(value) {
			if (!value) {
				this.internalEntity = null;
				return;
			}
			this.internalEntity = cloneDeep(value);
			if (this.internalEntity['defaultValueId'])
				this.internalEntity['defaultValueField'] = this.internalEntity['defaultValueId'];
			if (this.internalEntity['defaultValueText'])
				this.internalEntity['defaultValueField'] = this.internalEntity['defaultValueText'];
		},
		saveEntity(entity) {
			if (entity.defaultValueField) {
				if (this.computedCharacteristicListed) {
					entity.defaultValueId = entity.defaultValueField;
				} else {
					entity.defaultValueText = entity.defaultValueField;
				}
			} else {
				if (this.computedCharacteristicListed) {
					entity.defaultValueId = null;
				} else {
					entity.defaultValueText = null;
				}
			}
			delete entity.defaultValueField;

			RepositoryFactory.get('repoProdOfferingCharInvolvement')
				.update(entity.id, entity)
				.then((response) => {
					this.internalEntity = null;
					this.$emit('involvementSaved', response.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		discard() {
			//this.internalEntity = null;
			this.$emit('discard');
		},
		clearDefaultValue(entity, simpleSetter) {
			if (entity.defaultValueField) {
				simpleSetter('defaultValueField', null);
			}
		},
		clearBillingSpec(entity) {
			this.selectedBillingSpec = null;
			entity['billingSpecificationCharacteristicId'] = null;
		},
	},
};
</script>
