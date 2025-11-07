<template>
	<div>
		<entity-form
			ref="main"
			details-fields-name="formBusinessPolicyAction"
			:action-override="formAction"
			:input-entity="formAction !== 'create' ? inputEntity : null"
			disable-controls
			@entity-updated-with-validators="handleMainUpdate"
			@entity-updated-delta="handleDeltaUpdate"
		/>

		<div
			v-if="computedActionTypeFormDetails"
			class="d-flex flex-row align-center py-2"
			:class="formAction !== 'view' ? 'pl-1 pr-4' : ''"
		>
			<span class="overline pr-2">{{ $t('app.label.CONFIGURATION') }}</span>
			<v-divider />
		</div>

		<entity-form
			v-if="
				actionType &&
				(computedActionTypeFormDetails || computedSetCharacteristicValueViewFormConfig)
			"
			:key="renderingKey"
			ref="details"
			:details-fields-name="computedActionTypeFormDetails"
			:details-fields-override="
				inputEntity && actionType === enums.ACTION_TYPE.SET_CHARACTERISTIC_VALUE
					? computedSetCharacteristicValueViewFormConfig
					: null
			"
			:action-override="formAction"
			:input-entity="formAction !== 'create' ? inputEntity : null"
			disable-controls
			allow-reference-creation
			:dynamic-hide-and-nullify-config="dynamicHideNullifyDetailsConfig"
			@entity-updated-with-validators="handleDetailsUpdate"
			@entity-updated-delta="handleDeltaUpdate"
		>
			<template
				v-slot:custom.characteristicValueId="{
					entity,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					fieldBlur,
					formField,
					simpleGetter,
					simpleSetter,
					readonly,
					disabled,
				}"
			>
				<entity-form-field
					v-if="
						entity['characteristicId'] &&
						actionType === 'SET_CHARACTERISTIC_VALUE' &&
						isCharacteristicList(entity['characteristicId'])
					"
					:value="simpleGetter(formField.value)"
					:entity="entity"
					:action="formAction"
					:outlined="outlined"
					:background-color="backgroundColor"
					:filled="filled"
					:rounded="rounded"
					:dense="dense"
					:disabled="disabled"
					:read-only="readonly"
					:color="``"
					:form-field="{
						value: 'characteristicValueId',
						text: 'Characteristic Value',
						type: 'storeReference',
						storeReferenceName: 'productOfferingCharacteristicValues',
						referenceType: 'ProductOfferingCharacteristicValue',
						storeReferenceParentKey: 'characteristicId',
						storeReferenceChildKey: 'productOfferingCharacteristicId',
						vee: 'required',
					}"
					@input="simpleSetter(formField.value, $event)"
					@blur="handleDeltaUpdate"
					@set="simpleSetter(formField.value, $event)"
					@change="
						(event) => {
							simpleSetter(formField.value, event);
							fieldBlur();
						}
					"
				/>
			</template>
			<template
				v-slot:custom.characteristicValueText="{
					entity,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					fieldBlur,
					formField,
					simpleGetter,
					simpleSetter,
					readonly,
					disabled,
				}"
			>
				<entity-form-field
					v-if="
						entity['characteristicId'] &&
						actionType === 'SET_CHARACTERISTIC_VALUE' &&
						!isCharacteristicList(entity['characteristicId'])
					"
					:value="simpleGetter(formField.value)"
					:entity="entity"
					:action="formAction"
					:outlined="outlined"
					:background-color="backgroundColor"
					:filled="filled"
					:rounded="rounded"
					:dense="dense"
					:disabled="disabled"
					:read-only="readonly"
					:color="``"
					:form-field="nonListCharacteristicField(entity['characteristicId'])"
					@input="simpleSetter(formField.value, $event)"
					@blur="handleDeltaUpdate"
					@set="simpleSetter(formField.value, $event)"
					@change="
						(event) => {
							simpleSetter(formField.value, event);
							fieldBlur();
						}
					"
				/>
			</template>
		</entity-form>

		<div class="py-3 pr-4 d-flex flex-row align-center justify-space-between">
			<entity-form-actions
				permission-type="BusinessPolicyAction"
				:action="formAction"
				:entity="localEntity"
				:form-valid="computedValid"
				:loading="loading"
				@actionCreateEntity="handleCreate"
				@actionSaveEntity="handleSave"
				@actionEditEntity="handleEdit"
				@actionDiscardCreateEditEntity="handleDiscard"
			>
				<template v-if="formAction === 'create'" v-slot:append>
					<v-btn
						color="primary"
						class="ml-2"
						text
						:loading="checkingForDuplicates"
						@click="handleDuplicateCheck"
					>
						{{ $t('app.label.CHECK_FOR_DUPLICATES') }}
					</v-btn>
				</template>
			</entity-form-actions>
			<div v-if="['create', 'edit'].includes(formAction)">
				<v-chip v-if="computedValid" small label dark color="green">
					{{ $t('app.label.VALID') }}
				</v-chip>
				<v-chip v-else small label dark color="red">{{ $t('app.label.INVALID') }}</v-chip>
			</div>
		</div>

		<div v-if="formAction === 'create'" class="px-1 pb-2">
			<entity-duplicates-render
				:duplicates="duplicates"
				:duplicate-check-performed="duplicateCheckPerformed"
			/>
		</div>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import cloneDeep from 'lodash-es/cloneDeep';
import EntityFormActions from '@/components/commons/EntityFormActions';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { v4 as uuidv4 } from 'uuid';
import EntityFormField from '@/components/commons/EntityFormField';
import { mapGetters } from 'vuex';
import set from 'lodash-es/set';
import { generateFilterQueryFromEntity } from '@/components/commons/_CommonsHelpers';
import EntityDuplicatesRender from '@/components/commons/utils/EntityDuplicatesRender';

export default {
	name: 'BusinessRuleActionManagementComponent',
	components: { EntityDuplicatesRender, EntityFormField, EntityFormActions, EntityForm },
	props: {
		actionOverride: {
			type: String,
			default: 'create',
		},
		inputEntity: {
			type: Object,
		},
	},
	data() {
		return {
			actionType: null,
			formAction: 'create',
			localEntity: {},
			entityDelta: {},
			entityMain: null,
			validMain: false,
			entityDetails: null,
			validDetails: false,
			loading: false,
			renderingKey: 'def_0000',
			dynamicHideNullifyDetailsConfig: {
				characteristicValueId: (entity) => {
					return (
						entity['characteristicId'] &&
						this.actionType == 'SET_CHARACTERISTIC_VALUE' &&
						this.isCharacteristicList(entity['characteristicId'])
					);
				},
				characteristicValueText: (entity) => {
					return (
						entity['characteristicId'] &&
						this.actionType == 'SET_CHARACTERISTIC_VALUE' &&
						!this.isCharacteristicList(entity['characteristicId'])
					);
				},
			},
			duplicates: [],
			duplicateCheckPerformed: false,
			checkingForDuplicates: false,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedSetCharacteristicValueViewFormConfig() {
			if (
				this.actionType != this.enums.ACTION_TYPE.SET_CHARACTERISTIC_VALUE ||
				this.formAction !== 'view'
			)
				return null;
			let temp = {
				formRows: [
					{
						formRowCols: [
							{
								renderAsRow: true,
								formFields: [
									{
										value: 'characteristicId',
										text: 'Product Offering Characteristic',
										type: 'storeReference',
										storeReferenceName: 'productOfferingCharacteristics',
										referenceType: 'ProductOfferingCharacteristic',
										vee: 'required',
										link: true,
									},
								],
							},
						],
					},
				],
			};
			if (this.isCharacteristicList(this.inputEntity['characteristicId'])) {
				set(temp, 'formRows[1].formRowCols[0].formFields[0]', {
					value: 'characteristicValueId',
					text: 'Characteristic Value',
					type: 'storeReference',
					storeReferenceName: 'productOfferingCharacteristicValues',
					referenceType: 'ProductOfferingCharacteristicValue',
				});
			} else {
				let field = this.nonListCharacteristicField(this.inputEntity['characteristicId']);
				set(temp, 'formRows[1].formRowCols[0].formFields[0]', {
					value: 'characteristicValueText',
					text: 'Characteristic Value Text',
					type: field.type,
				});
			}
			return temp;
		},
		computedActionTypeFormDetails() {
			switch (this.actionType) {
				case 'WARNING_RULE':
					return 'formBusinessRuleActionWarning';
				case 'CONFLICTS_RULE':
					return 'formBusinessRuleActionWarning';
				case 'CUSTOM':
					return 'formBusinessRuleActionCustom';
				case this.enums.ACTION_TYPE.AUTO_APPLIED_REQUIRES_RULE:
					return 'formBusinessRuleActionRequiresAuto';
				case this.enums.ACTION_TYPE.AUTO_APPLIED_REQUIRES_RULE_WITH_REMOVE:
					return 'formBusinessRuleActionRequiresAuto';
				case this.enums.ACTION_TYPE.AUTO_APPLIED_REQUIRES_RULE_WITH_MANUAL_REMOVE:
					return 'formBusinessRuleActionRequiresAuto';
				case this.enums.ACTION_TYPE.REQUIRES_RULE:
					return 'formBusinessRuleActionRequires';
				case 'DISCOUNT_RULE':
					return null;
				case this.enums.ACTION_TYPE.REQUIRES_CHARACTERISTIC_RULE:
					return 'formBusinessRuleActionCharacteristicRequires';
				case this.enums.ACTION_TYPE.SET_CHARACTERISTIC_VALUE:
					if (this.formAction !== 'view') {
						return 'formBusinessRuleActionCharacteristicSetValue';
					} else {
						return null; //used details-override
					}
				default:
					return 'formBusinessRuleActionProjectCustomTypes';
			}
		},
		computedValid() {
			return (
				(this.validMain && !this.computedActionTypeFormDetails) ||
				(this.validMain && this.validDetails)
			);
		},
	},
	mounted() {
		this.formAction = this.actionOverride;
		if (this.actionOverride !== 'create') {
			this.actionType = this.inputEntity?.['policyActionType'];
			this.validMain = true;
			this.validDetails = true;
		}
	},
	methods: {
		handleMainUpdate(event) {
			if (event.entity) {
				this.entityMain = event.entity;

				if (this.actionType !== event.entity?.['policyActionType']) {
					this.actionType = event.entity?.['policyActionType'];
					this.resetDetails();
					this.renderingKey = uuidv4();
				}

				this.localEntity = {
					...event.entity,
					...this.entityDetails,
				};

				this.validMain = event.validation.valid;
				this.duplicateCheckPerformed = false;
			}
		},
		handleDetailsUpdate(event) {
			if (event.entity) {
				this.entityDetails = event.entity;

				this.localEntity = {
					...this.entityMain,
					...event.entity,
				};

				this.validDetails = event.validation.valid;
				this.duplicateCheckPerformed = false;
			}
		},
		handleDeltaUpdate(event) {
			if (this.formAction === 'edit') {
				this.entityDelta = {
					...this.entityDelta,
					...event,
				};
			}
			this.$emit('update');
			this.duplicateCheckPerformed = false;
		},
		resetDetails() {
			this.entityDetails = cloneDeep(null);
			this.duplicateCheckPerformed = false;
		},
		handleCreate() {
			this.validate();

			this.$nextTick(() => {
				if (this.computedValid) {
					this.loading = true;
					RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyAction'))
						.createWithOpts({
							payload: {
								...this.entityMain,
								...this.entityDetails,
							},
						})
						.then((response) => {
							this.$emit('entityCreated', response.data);
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						})
						.finally(() => {
							this.loading = false;
						});
				}
			});
		},
		handleSave() {
			this.validate();

			this.$nextTick(() => {
				if (this.computedValid) {
					this.loading = true;
					RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyAction'))
						.updateWithOpts({
							payload: {
								...this.entityDelta,
							},
							id: this.inputEntity.id,
						})
						.then((response) => {
							this.$emit('entitySaved', response.data);
							if (this.actionOverride === 'view') {
								this.formAction = 'view';
							}
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						})
						.finally(() => {
							this.loading = false;
						});
				}
			});
		},
		handleEdit() {
			this.formAction = 'edit';
			this.validate();
		},
		handleDiscard() {
			if (this.formAction === 'edit' && this.actionOverride === 'view') {
				this.formAction = 'view';
			}
			this.$emit('discard');
		},
		validate() {
			this.$refs?.main?.handleEntityChange();
			this.$refs?.details?.handleEntityChange();
		},
		isCharacteristicList(charId) {
			let char = this.getStoreReferenceValue('ProductOfferingCharacteristic', charId);
			return char.isList;
		},
		nonListCharacteristicField(charId) {
			let char = this.getStoreReferenceValue('ProductOfferingCharacteristic', charId);
			let field = {
				value: 'characteristicValueText',
				text: 'Characteristic Value',
				vee: 'required',
			};
			let charType = char.valueType.toLowerCase();
			switch (charType) {
				case 'boolean':
					field.type = 'switch-input';
					break;
				case 'decimal':
					field.type = 'number';
					break;
				case 'number':
					field.type = 'number';
					field.vee = 'required|integer';
					break;
				default:
					field.type = charType;
			}
			return field;
		},
		handleDuplicateCheck() {
			let fields = [
				{ value: 'policyActionType', type: 'text' },
				{ value: 'scope', type: 'text' },
				{ value: 'alertLevel', type: 'text' },
				{ value: 'productOfferingIds', type: 'reference' },
				{ value: 'actionMessageId', type: 'reference' },
				{ value: 'hierarchicalCategoryId', type: 'reference' },
				{ value: 'productCatalogId', type: 'reference' },
				{ value: 'technicalCategoryId', type: 'reference' },
				{ value: 'characteristicId', type: 'reference' },
				{ value: 'characteristicValueId', type: 'reference' },
				{ value: 'characteristicValueText', type: 'text' },
			];

			let payload = {
				...this.entityMain,
				...this.entityDetails,
			};

			let filter = generateFilterQueryFromEntity(payload, fields);

			if (filter) {
				this.checkingForDuplicates = true;

				RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyAction'))
					.list({
						fetchMode: 'mergedChangeRequest',
						changeRequestId: this.getSelectedChangeRequestId,
						filter: filter,
					})
					.then((response) => {
						this.duplicates = response.data;
						this.duplicateCheckPerformed = true;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.checkingForDuplicates = false;
					});
			}
		},
	},
};
</script>

<style scoped></style>
