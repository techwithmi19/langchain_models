<template>
	<entity-form
		ref="form"
		details-fields-name="formProdOfferingCharInvolvement"
		action-override="create"
		:input-entity="charInvolvement"
		parent-entity-id-key="productOfferingTemplateId"
		:parent-entity-id="productOfferingTemplateId"
		:default-values="defaultChar"
		permission-type="ProdOfferingCharInvolvement"
		@entityCreated="entityCreated"
		@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
		@entityCreationDelegate="createEntity"
		@entity-updated="handleEntityUpdate"
	>
		<template
			v-slot:custom.prodOfferingCharId="{
				entity,
				errors,
				disabled,
				readonly,
				label,
				formField,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
				setter,
				pickNameFromReferenceHandler,
			}"
		>
			<entity-reference-field-autocomplete
				v-model="entity['prodOfferingCharId']"
				:label="label"
				:items="computedAvailableChars"
				:error-messages="errors"
				:disabled="disabled"
				:readonly="readonly"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="
					(event) => {
						inputCharacteristic(event, entity, pickNameFromReferenceHandler, formField);
						setter(formField, event);
					}
				"
				@handleEntityReferenceFieldLookup="lookupChars"
				@blur="fieldBlur($event)"
			/>
		</template>

		<template
			v-slot:custom.availableValueIds="{
				errors,
				label,
				disabled,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
			}"
		>
			<entity-reference-field-autocomplete
				v-model="availableValueIds"
				:label="label"
				:items="computedAvailableValues"
				item-value="id"
				item-text="name"
				multiple
				:select-all-action="!!computedAvailableValues.length"
				select-box
				:disabled="disabled || !computedCharacteristicListed"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="inputAvailableValues"
				@handleEntityReferenceFieldLookup="lookupChars"
				@blur="fieldBlur($event)"
			/>
		</template>

		<template
			v-slot:custom.defaultValue="{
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
			}"
		>
			<v-select
				v-if="computedCharacteristicListed"
				v-model="defaultValueId"
				:label="label"
				:items="availableValuesByIds"
				:disabled="disabled || !entity['prodOfferingCharId']"
				:error-messages="errors"
				:readonly="readonly"
				item-value="id"
				item-text="name"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@blur="fieldBlur($event)"
			>
				<template v-slot:item="{ item }">
					<div class="body-2">
						<entity-truncated-field :field-text="item.name" :max-length-override="30" />
					</div>
				</template>
				<template v-slot:selection="{ item }">
					<v-chip small close @click:close="discardDefaultValue">
						<entity-truncated-field :field-text="item.name" :max-length-override="30" />
					</v-chip>
				</template>
			</v-select>

			<v-text-field
				v-else
				v-model="entity['defaultValueText']"
				:type="computedCharacteristicValueTypeNumber ? 'number' : 'text'"
				:label="label"
				:disabled="disabled || !entity['prodOfferingCharId']"
				:error-messages="errors"
				clearable
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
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
						v-model="entity['billingSpecificationCharacteristicId']"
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
						@blur="fieldBlur($event)"
					/>
				</v-col>
			</v-row>
			<div v-else>
				{{ $t('app.notification.BILLING_SPECIFICATION_IS_NOT_DEFINED') }}
			</div>
		</template>
		<template
			v-slot:custom.minValue="{
				entity,
				errors,
				disabled,
				readonly,
				label,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
			}"
		>
			<v-text-field
				v-model="entity['minValue']"
				type="number"
				:label="label"
				:error-messages="errors"
				:disabled="disabled || !computedNumericCharacteristic"
				:readonly="readonly"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@blur="fieldBlur($event)"
			/>
			<v-slide-y-transition>
				<v-alert
					v-show="!computedNumericCharacteristic"
					type="info"
					dark
					dismissible
					class="body-2"
				>
					{{ $t('app.notification.CHARACTERISTIC_IS_NOT_NUMERIC') }}
				</v-alert>
			</v-slide-y-transition>
		</template>
		<template
			v-slot:custom.maxValue="{
				entity,
				errors,
				disabled,
				readonly,
				label,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
			}"
		>
			<v-text-field
				v-model="entity['maxValue']"
				type="number"
				:label="label"
				:error-messages="errors"
				:disabled="disabled || !computedNumericCharacteristic"
				:readonly="readonly"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@blur="fieldBlur($event)"
			/>
		</template>
	</entity-form>
</template>

<script>
import EntityForm from '../../commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { mapGetters, mapState } from 'vuex';
import EntityReferenceFieldAutocomplete from '../../commons/EntityReferenceFieldAutocomplete';
import EntityTruncatedField from '../../commons/EntityTruncatedField';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';

export default {
	name: 'ProductOfferingTemplateCharInvolvementFormComponent',
	components: {
		EntityForm,
		EntityTruncatedField,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [globalFetchMixin, StoreReferenceList],
	props: {
		productOfferingTemplateId: {
			type: String,
			required: true,
		},
		inputCharacteristicId: {
			type: String,
		},
	},
	data() {
		return {
			charInvolvement: {},
			prodOfferingCharId: null,
			numericCharacteristic: false,
			defaultValueId: null,
			availableValueIds: [],
			currentTemplateChars: [],
			overrideItem: {},
			callbackError: null,
			callbackErrorMessage: null,
			selectedBillingSpec: null,
			billingProductSpecifications: [],
			involvementRepository: RepositoryFactory.get('repoProdOfferingCharInvolvement'),
			availableValuesRepository: RepositoryFactory.get(
				'repoProdOfferingCharInvolvementAvailableValue'
			),
			defaultChar: null,
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getStoreReferenceValues: 'getStoreReferenceValues',
		}),
		computedBillingMode() {
			return this.getSubModule(this.enums.SUB_MODULES.billing);
		},
		computedBillingSpecs() {
			return this.getStoreReferenceValues('BillingSpecification');
		},
		computedChars() {
			return this.getStoreReferenceList(
				'productOfferingCharacteristics',
				this.getSelectedChangeRequest
			);
		},
		computedAvailableValues() {
			if (!this.prodOfferingCharId || !this.computedCharacteristicListed) {
				return [];
			}
			return this.getStoreReferenceList(
				'productOfferingCharacteristicValues',
				this.getSelectedChangeRequest
			).filter((el) => el.productOfferingCharacteristicId === this.prodOfferingCharId);
		},
		computedAvailableChars() {
			let saleTypeInvolvement = this.currentTemplateChars.find((item) => {
				let involvementChar = this.computedChars.find(
					(char) => char.id === item.prodOfferingCharId
				);
				return (
					involvementChar && involvementChar.businessType === this.enums.BUSINESS_TYPE.SALE_TYPE
				);
			});
			return this.computedChars.filter((el) => {
				if (
					saleTypeInvolvement &&
					el.businessType === this.enums.BUSINESS_TYPE.SALE_TYPE &&
					saleTypeInvolvement.prodOfferingCharId !== el.id
				) {
					return false;
				}
				for (let item of this.currentTemplateChars) {
					if (item.prodOfferingCharId === el.id) {
						return false;
					}
				}
				return true;
			});
		},
		computedSelectIcon() {
			if (this.availableValueIds.length === 0) return 'mdi-checkbox-blank-outline';
			if (this.availableValueIds.length === this.computedAvailableValues.length)
				return 'mdi-checkbox-marked';
			return 'mdi-minus-box';
		},
		computedSelectionColor() {
			if (this.availableValueIds.length === 0) return '';
			if (this.availableValueIds.length === this.computedAvailableValues.length) return 'primary';
			return '';
		},
		availableValuesByIds() {
			if (
				this.computedAvailableValues &&
				this.computedAvailableValues.length > 0 &&
				this.availableValueIds &&
				this.availableValueIds.length > 0
			) {
				const idValues = this.availableValueIds;
				return this.computedAvailableValues.filter((el) => idValues.includes(el.id));
			} else {
				return [];
			}
		},
		computedNumericCharacteristic() {
			return (
				this.computedCharacteristic &&
				!this.computedCharacteristic.isList &&
				(this.computedCharacteristic.businessType === this.enums.BUSINESS_TYPE.ALLOWANCE ||
					this.computedCharacteristic.valueType === this.enums.VALUE_TYPE.NUMBER ||
					this.computedCharacteristic.valueType === this.enums.VALUE_TYPE.DECIMAL ||
					this.computedCharacteristic.businessType === this.enums.BUSINESS_TYPE.QUANTITY)
			);
		},
		computedCharacteristicListed() {
			return this.computedCharacteristic ? !!this.computedCharacteristic.isList : false;
		},
		computedCharacteristicValueTypeNumber() {
			return (
				this.computedCharacteristic &&
				this.computedCharacteristic.valueType === this.enums.VALUE_TYPE.NUMBER
			);
		},
		computedCharacteristic() {
			return this.computedChars.find(
				(characteristic) => characteristic.id === this.prodOfferingCharId
			);
		},
	},
	watch: {
		inputCharacteristicId: {
			handler(value) {
				if (value) {
					this.prodOfferingCharId = value;
					this.defaultChar = {
						prodOfferingCharId: value,
					};
				} else {
					this.defaultChar = null;
				}
			},
			deep: true,
			immediate: true,
		},
		prodOfferingCharId: {
			handler(value) {
				if (value) {
				}
				this.availableValueIds = [];
				this.defaultValueId = null;
			},
			deep: true,
		},
	},
	mounted() {
		this.fetchCurrentTemplateChars();
		this.fetchBillingSpecs();
	},
	methods: {
		fetchBillingSpecs() {
			RepositoryFactory.get('repoProductOfferingTemplateToBillingSpecification')
				.getMergedByCRId({
					changeRequestId: this.getSelectedChangeRequestId,
					parentId: this.productOfferingTemplateId,
				})
				.then((responseBillingSpecs) => {
					let result = responseBillingSpecs.data.map((billingSpecRef) => {
						let billingSpec = this.computedBillingSpecs.find(
							(spec) => spec.id === billingSpecRef.billingSpecificationId
						);
						billingSpecRef.name = billingSpec
							? billingSpec.name
							: billingSpecRef.billingSpecificationId;
						return billingSpecRef;
					});
					if (this.computedBillingMode) {
						result.forEach((el1) => {
							let billingSpec = el1;
							billingSpec['characteristics'] = [];
							RepositoryFactory.get('repoBillingSpecificationCharacteristic')
								.getReferenceList({
									parentId: billingSpec.billingSpecificationId,
								})
								.then((charResponse) => {
									billingSpec['characteristics'].push(...charResponse.data);
									this.billingProductSpecifications.push(billingSpec);
								});
						});
					}
				});
		},
		fetchCurrentTemplateChars() {
			this.globalFetchWrapper(
				'repoProdOfferingCharInvolvement',
				this.productOfferingTemplateId
			).then((resp) => {
				this.currentTemplateChars = resp.data;
			});
		},
		handleEntityUpdate(value) {
			if (this.prodOfferingCharId && this.prodOfferingCharId === value['prodOfferingCharId']) {
			} else {
				this.prodOfferingCharId = value['prodOfferingCharId'];
				this.inputCharacteristic(this.prodOfferingCharId, value);
			}
			this.$emit('update');
		},
		entityCreated(entity) {
			this.$emit('poCharInvolvementCreated', entity);
		},
		actionDiscardCreateEditEntity() {
			this.$emit('poCharInvolvementDiscarded');
		},
		globalFetchWrapper(repositoryName, parentId, short = false) {
			return this.globalFetchWithParams({
				repositoryName: repositoryName,
				fetchMode: this.getFetchMode,
				fetchId: this.getFetchModeId,
				parentId: parentId,
				shortDynamic: short,
			});
		},
		createEntity(entity) {
			let localObject = {};
			localObject = Object.assign({}, entity);
			this.involvementRepository
				.create(localObject)
				.then((response) => {
					let result = response.data;
					if (!this.availableValueIds.length) {
						this.entityCreated(result);
						return;
					}
					Promise.all(
						this.availableValueIds.map((value) => {
							let request = {
								charValueId: value,
							};
							return this.availableValuesRepository
								.create(request, result.id)
								.then((_) => {})
								.catch((error) => {
									this.callbackError = error;
									this.callbackErrorMessage = error;
									EventBus.$emit('global-error', error);
								});
						})
					).then((_) => {
						result['defaultValueId'] = this.defaultValueId;
						this.involvementRepository
							.update(result.id, result)
							.then((resp) => {
								this.entityCreated(resp.data);
								this.selectedBillingSpec = null;
							})
							.catch((error) => {
								this.callbackError = error;
								this.callbackErrorMessage = error;
								EventBus.$emit('global-error', error);
							});
					});
				})
				.catch((error) => {
					this.callbackError = error;
					this.callbackErrorMessage = error;
					EventBus.$emit('global-error', error);
				});
		},
		discardDefaultValue() {
			this.defaultValueId = null;
		},
		reset(isInit) {
			if (isInit) {
				this.charInvolvement = {};
			} else {
				this.prodOfferingCharId = null;
				this.availableValueIds = [];
				this.defaultValueId = null;
			}
		},
		selectAll() {
			if (
				this.availableValueIds &&
				this.availableValueIds.length === this.computedAvailableValues.length
			) {
				this.availableValueIds = [];
			} else {
				this.availableValueIds = this.computedAvailableValues.map((value) => value.id);
			}
		},
		inputCharacteristic(charId, entity, pickNameFromReferenceHandler, formField) {
			let characteristic = this.computedChars.find(
				(characteristic) => characteristic.id === charId
			);
			if (characteristic) {
				pickNameFromReferenceHandler && pickNameFromReferenceHandler(formField, characteristic);

				if (characteristic.isList) {
					delete entity['defaultValueText'];
				}
				if (characteristic.businessType === this.enums.BUSINESS_TYPE.SALE_TYPE) {
					entity.isMandatory = true;
					this.$refs.form.editFieldConfiguration('isMandatory', 'alwaysDisabled', true, false);
				} else {
					this.$refs.form.editFieldConfiguration('isMandatory', 'alwaysDisabled', false, false);
				}
				if (
					(characteristic.valueType !== this.enums.VALUE_TYPE.NUMBER &&
						characteristic.businessType !== this.enums.BUSINESS_TYPE.ALLOWANCE &&
						characteristic.valueType !== this.enums.VALUE_TYPE.DECIMAL &&
						characteristic.businessType !== this.enums.BUSINESS_TYPE.QUANTITY) ||
					characteristic.isList
				) {
					if (entity['minValue'] != null) {
						delete entity['minValue'];
					}

					if (entity['maxValue'] != null) {
						delete entity['maxValue'];
					}
				}
				if (characteristic.valueType === this.enums.VALUE_TYPE.REFERENCE) {
					entity.defaultValue = null;
					this.$refs.form.editFieldConfiguration('defaultValue', 'alwaysDisabled', true, false);

					entity.isPriceImpacting = false;
					this.$refs.form.editFieldConfiguration('isPriceImpacting', 'alwaysDisabled', true, false);
				}
				if (characteristic.valueType === this.enums.VALUE_TYPE.NUMBER && !characteristic.isList) {
					this.$refs.form.editFieldConfiguration('minValue', 'vee', 'integer', false);
					this.$refs.form.editFieldConfiguration(
						'maxValue',
						'vee',
						'integer|minMaxValidation:@minValue',
						false
					);
				} else {
					this.$refs.form.editFieldConfiguration('minValue', 'vee', null, false);
					this.$refs.form.editFieldConfiguration(
						'maxValue',
						'vee',
						'minMaxValidation:@minValue',
						false
					);
				}
			}
		},
		clearBillingSpec(entity) {
			this.selectedBillingSpec = null;
			entity['billingSpecificationCharacteristicId'] = null;
		},
		inputAvailableValues(ids) {
			this.availableValueIds = ids;
		},
		lookupChars() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristic');
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristicValue');
		},
	},
};
</script>

<style scoped></style>
