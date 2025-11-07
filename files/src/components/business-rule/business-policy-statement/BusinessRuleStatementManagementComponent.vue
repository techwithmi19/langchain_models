<template>
	<div>
		<user-interface-debug>
			<div>
				{{ $t('app.label.ENTITY') }}
			</div>
			<div>{{ computedEntity }}</div>
			<div>
				{{ $t('app.label.ENTITY_DELTA') }}
			</div>
			<div>{{ entityDelta }}</div>
		</user-interface-debug>

		<div v-if="formAction !== 'view'" class="overline px-1">
			{{ $t('app.label.VARIABLE') }}
		</div>

		<entity-form
			ref="formVariable"
			details-fields-name="formBusinessPolicyStatementShort"
			:action-override="formAction"
			:input-entity="formAction !== 'create' ? inputEntity : null"
			:default-values="variableDefaultValues"
			disable-controls
			@entity-updated-with-validators="handleVariableTypeUpdate"
			@entity-updated-delta="handleDeltaUpdate"
		>
			<template
				v-if="computedVariableField"
				v-slot:customNotValidated.variableRef="{ simpleSetter, simpleGetter, fieldBlur, disabled }"
			>
				<entity-form-field
					:value="simpleGetter(computedVariableField.value)"
					:form-field="computedVariableField"
					:disabled="disabled"
					filled
					rounded
					dense
					@change="
						(event) => {
							simpleSetter(computedVariableField.value, event);
							fieldBlur();
						}
					"
				/>
			</template>

			<template v-slot:custom.view.variableRef="{ entityToView }">
				<entity-value-render
					v-if="entityToView && computedVariableField"
					:definition="computedVariableField"
					:entity="entityToView"
				/>
			</template>

			<template
				v-slot:custom.operator="{ label, simpleSetter, simpleGetter, fieldBlur, errors, disabled }"
			>
				<div v-if="formAction !== 'view'" class="overline px-1 pb-2">
					{{ $t('app.label.OPERATOR') }}
				</div>
				<entity-list-field
					:value="simpleGetter('operator')"
					:items="computedOperatorItems"
					:label="label"
					:error-messages="errors"
					:disabled="disabled"
					filled
					rounded
					dense
					@change="handleOperatorUpdate($event, simpleSetter)"
					@blur="fieldBlur"
				/>
			</template>

			<template v-slot:custom.view.operator>
				{{ operator }}
			</template>
		</entity-form>

		<div
			v-if="formAction !== 'view' && operator !== 'empty' && operator !== 'notEmpty'"
			class="overline px-1 pb-1"
		>
			{{ $t('app.label.VALUE') }}
		</div>

		<template v-if="variableType && operator">
			<template
				v-if="
					variableType === 'PRODUCT_OFFERING_CHARACTERISTIC' &&
					operator !== 'empty' &&
					operator !== 'notEmpty'
				"
			>
				<business-rule-characteristic-statement-management-component
					v-if="variableRef"
					ref="formValueChar"
					:key="valueFormRenderingKey"
					:product-offering-characteristic-id="variableRef"
					:operator="operator"
					:action-override="formAction"
					:input-entity="formAction !== 'create' ? inputEntity : null"
					@update="handleValueUpdate"
					@update-delta="handleDeltaUpdate"
				/>
			</template>
			<template v-else>
				<entity-form
					v-if="computedValueFields"
					ref="formValue"
					:key="valueFormRenderingKey"
					:details-fields-override="computedValueFields"
					:default-values="computedValueFormDefaultValues"
					:action-override="formAction"
					:input-entity="formAction !== 'create' ? inputEntity : null"
					disable-controls
					@entity-updated-with-validators="handleValueUpdate"
					@entity-updated-delta="handleDeltaUpdate"
				/>
			</template>
		</template>
		<template v-else>
			<v-alert type="info" colored-border border="left" elevation="1" class="mt-2 mr-4">
				{{ $t('app.notification.STATEMENT_FORM_ALERT') }}
			</v-alert>
		</template>

		<div class="py-3 pr-4 d-flex flex-row align-center justify-space-between">
			<entity-form-actions
				:permission-type="entityTypeOverride ? entityTypeOverride : 'BusinessPolicyStatement'"
				:action="formAction"
				:entity="computedEntity"
				:form-valid="computedValid"
				:loading="loading"
				:create-button-name="createButtonName"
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
		<div v-if="formAction === 'create'" class="px-1">
			<entity-duplicates-render
				:duplicate-check-performed="duplicateCheckPerformed"
				:duplicates="duplicates"
			/>
		</div>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { v4 as uuidv4 } from 'uuid';
import cloneDeep from 'lodash-es/cloneDeep';
import EntityListField from '@/components/commons/EntityListField';
import { mapGetters } from 'vuex';
import {
	variableTypesListLocal,
	valueListLocal,
	formTemplate,
	getAvailableOperators,
} from '@/components/business-rule/business-policy-statement/BusinessRuleStatementUtils';
import BusinessRuleCharacteristicStatementManagementComponent from '@/components/business-rule/business-policy-statement/BusinessRuleCharacteristicStatementManagementComponent';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';
import EntityFormActions from '@/components/commons/EntityFormActions';
import EntityFormField from '@/components/commons/EntityFormField';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityValueRender from '@/components/commons/EntityValueRender';
import { generateFilterQueryFromEntity } from '@/components/commons/_CommonsHelpers';
import EntityDuplicatesRender from '@/components/commons/utils/EntityDuplicatesRender';

export default {
	name: 'BusinessRuleStatementManagementComponent',
	components: {
		EntityDuplicatesRender,
		EntityValueRender,
		EntityFormField,
		EntityFormActions,
		UserInterfaceDebug,
		BusinessRuleCharacteristicStatementManagementComponent,
		EntityListField,
		EntityForm,
	},
	props: {
		inputEntity: {
			type: Object,
		},
		actionOverride: {
			type: String,
			default: 'create',
		},
		entityTypeOverride: {
			type: String,
		},
		parentEntityIdOverride: {
			type: String,
		},
		variableDefaultValues: {
			type: Object,
		},
		createButtonName: {
			type: String,
		},
	},
	data() {
		return {
			loading: false,
			formAction: 'create',
			entity: {},
			entityDelta: {},
			variableRef: null,
			variableType: null,
			operator: null,
			entityVariable: null,
			variableValid: false,
			entityValue: null,
			valueValid: false,
			deltaVariable: null,
			valueFormRenderingKey: 'def_0000',
			duplicates: [],
			duplicateCheckPerformed: false,
			checkingForDuplicates: false,
		};
	},
	computed: {
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedRepository() {
			return this.entityTypeOverride
				? RepositoryFactory.get(TypeMetaFactory.getRepoName(this.entityTypeOverride))
				: RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyStatement'));
		},
		computedOperatorItems() {
			if (this.variableType) {
				return getAvailableOperators(this.variableType, this.variableRef, this.$store);
			}
			return this.getDictionaryListValues('businessPolicyStatementOperator');
		},
		computedVariableField() {
			if (this.variableType) {
				if (
					variableTypesListLocal?.[this.variableType] &&
					variableTypesListLocal?.[this.variableType]?.variableFormField
				) {
					return {
						value: 'variableRef',
						vee: 'required',
						...variableTypesListLocal[this.variableType].variableFormField,
						notEditable: true,
						filterExpression: 'valueType!="REFERENCE"',
					};
				}
			}

			return null;
		},
		computedValueFields() {
			let form = cloneDeep(formTemplate);
			if (
				this.variableType &&
				this.operator &&
				this.operator !== 'empty' &&
				this.operator !== 'notEmpty'
			) {
				let result = [];

				if (
					variableTypesListLocal?.[this.variableType]?.type === 'reference' &&
					valueListLocal?.[variableTypesListLocal[this.variableType].type]?.[this.operator]
				) {
					for (let field of valueListLocal[variableTypesListLocal[this.variableType].type][
						this.operator
					]) {
						result.push({
							...field,
							...variableTypesListLocal[this.variableType].valueFormField,
							vee: 'required',
						});
					}
				} else if (
					(variableTypesListLocal?.[this.variableType]?.type === 'keyValue' ||
						variableTypesListLocal?.[this.variableType]?.type === 'keyValueWithoutContains') &&
					valueListLocal?.[variableTypesListLocal[this.variableType].type]?.[this.operator]
				) {
					for (let field of valueListLocal[variableTypesListLocal[this.variableType].type][
						this.operator
					]) {
						result.push({
							...field,
							vee: 'required',
						});
					}
				}

				if (variableTypesListLocal?.[this.variableType]?.valueFormAdditionalFields) {
					result.push(...variableTypesListLocal[this.variableType].valueFormAdditionalFields);
				}

				form.formRows[0].formRowCols[0].formFields.push(...result, {
					value: 'variableRef',
					type: 'text-input',
					text: 'Variable',
					notEditable: true,
					hidden: true,
					link: true,
				});
				return form;
			} else {
				return null;
			}
		},
		computedValueFormDefaultValues() {
			if (this.variableRef) {
				return {
					variableRef: this.variableRef,
				};
			} else {
				return null;
			}
		},
		computedEntity() {
			return {
				...this.entityVariable,
				...this.entityValue, // Sequence is important here due to EF
				operator: this.operator,
				variableRef: this.variableRef,
			};
		},
		computedValid() {
			return (
				this.variableValid &&
				this.valueValid &&
				this.operator !== null &&
				this.operator !== undefined
			);
		},
		computedEntityIsReference() {
			return variableTypesListLocal?.[this.computedEntity?.variableType]?.type === 'reference';
		},
		computedEntityIsMultipleOperator() {
			return ['in', 'notIn']?.includes(this.computedEntity?.operator);
		},
		computedEntityIsRangeOperator() {
			return ['within', 'notWithin']?.includes(this.computedEntity?.operator);
		},
	},
	watch: {
		computedEntity: {
			handler(newValue) {
				this.$emit('businessPolicyStatementUpdated', newValue);
			},
			deep: true,
		},
	},
	mounted() {
		this.formAction = this.actionOverride;
		if (this.formAction !== 'create') {
			this.variableType = this.inputEntity?.variableType;
			this.variableRef = this.inputEntity?.variableRef;
			this.operator = this.inputEntity?.operator;

			this.variableValid = true;
			this.valueValid = true;
		} else {
			if (this.variableDefaultValues?.variableType) {
				this.variableType = this.variableDefaultValues.variableType;
			}
		}
	},
	methods: {
		handleVariableTypeUpdate(event) {
			if (event && event.entity) {
				if (this.variableType !== event.entity?.variableType) {
					this.variableType = event.entity?.variableType;
					this.resetOperator();
				}

				if (this.variableRef !== event.entity?.variableRef) {
					this.variableRef = event.entity?.variableRef;
					this.resetOperator();
				}

				this.entityVariable = cloneDeep(event.entity);
				this.variableValid = event?.validation.valid;

				this.duplicateCheckPerformed = false;
			}
		},
		handleOperatorUpdate(event) {
			if (event) {
				this.operator = event;
				this.valueFormRenderingKey = uuidv4();
				this.$refs?.formVariable?.simpleSetter('operator', event);
				if (this.operator === 'empty' || this.operator === 'notEmpty') {
					this.valueValid = true;
				}
			} else {
				this.operator = null;
				this.entityValue = null;
				this.$refs?.formVariable?.simpleSetter('operator', null);
			}

			this.duplicateCheckPerformed = false;
		},
		handleValueUpdate(event) {
			this.entityValue = cloneDeep(event?.entity);
			this.valueValid = event?.validation.valid;

			this.duplicateCheckPerformed = false;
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
		resetOperator() {
			this.operator = null;
			this.entityValue = null;
			this.$refs?.formVariable?.simpleSetter('operator', null);

			this.duplicateCheckPerformed = false;
		},
		handleCreate() {
			this.validate();

			this.$nextTick(() => {
				if (this.computedValid) {
					this.loading = true;
					this.computedRepository
						.createWithOpts({
							payload: cloneDeep(this.computedEntity),
							parentId: this.parentEntityIdOverride,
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
				} else {
					EventBus.$emit(
						'global-warning',
						this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
							type: this.$t('app.dynamic.types.full.BusinessPolicyStatement'),
						})
					);
				}
			});
		},
		handleSave() {
			this.validate();

			this.$nextTick(() => {
				if (this.computedValid) {
					this.loading = true;
					this.computedRepository
						.updateWithOpts({
							id: this.inputEntity.id,
							parentId: this.parentEntityIdOverride,
							payload: cloneDeep(this.computedEntity),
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
				} else {
					EventBus.$emit(
						'global-warning',
						this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
							type: this.$t('app.dynamic.types.full.BusinessPolicyStatement'),
						})
					);
				}
			});
		},
		handleEdit() {
			this.formAction = 'edit';
		},
		handleDiscard() {
			if (this.formAction === 'edit' && this.actionOverride === 'view') {
				this.formAction = 'view';
			}
			this.$emit('discard');
		},
		validate() {
			this.$refs?.formVariable?.handleEntityChange();
			this.$refs?.formValue?.handleEntityChange();
			this.$refs?.formValueChar?.validate();
		},
		handleDuplicateCheck() {
			let fields = [
				{ value: 'operator', type: 'text' },
				{ value: 'variableType', type: 'text' },
				{ value: 'variableRef', type: 'text' },
				{ value: 'isIgnoreSubCategories', type: 'bool' },
			];

			if (this.computedEntityIsReference) {
				if (this.computedEntityIsMultipleOperator) {
					fields.push({ value: 'value.valueIds', type: 'reference' });
				} else {
					fields.push({ value: 'value.valueId', type: 'reference' });
				}
			} else {
				if (this.computedEntityIsRangeOperator) {
					fields.push({ value: 'value.valueFrom', type: 'text' });
					fields.push({ value: 'value.valueTo', type: 'text' });
				} else {
					fields.push({ value: 'value.value', type: 'text' });
				}
			}

			let filter = generateFilterQueryFromEntity(this.computedEntity, fields);

			if (filter) {
				this.checkingForDuplicates = true;
				this.computedRepository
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
