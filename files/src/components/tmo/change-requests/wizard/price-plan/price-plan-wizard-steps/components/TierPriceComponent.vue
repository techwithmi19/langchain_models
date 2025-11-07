<template>
	<div class="tmo-tier-price">
		<entity-form
			ref="form"
			:details-fields-name="detailsFieldsNameOverride"
			:input-entity="inputEntity"
			:action-override="actionOverride"
			:read-only-cols="readOnlyCols"
			:tab-restriction="tabRestriction"
			:dynamic-disable-function="dynamicDisableFunction"
			:dynamic-disabled-config="dynamicDisabledConfig"
			:dynamic-hide-and-nullify-config="hideNullifyConfig"
			disable-controls
			@entity-updated-delta="handleEntityDelta"
			@entity-updated="handleEntityUpdated"
		/>

		<entity-table-form
			ref="entityTableForm"
			class="mt-4"
			entity-headers-name="headersMrcTierPrice"
			:entities="tierPricing"
			:hide-delete-btn="hideDeleteBtn"
			:button-label="$t('app.buttonNames.tmo.ADD_TIER')"
			:mode="tierPricingMode"
			:disabled="disabled"
			:custom-validation="tiersValidation"
			:tab-restriction="tabRestriction"
			:table-form-permission-key="TIER_PRICING"
			:add-button-permission-key="TIER_ADD"
			custom-row-added
			@cellValueChange="handleCellValueChange"
		/>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityTableForm from '@/components/commons/entity-table-form/EntityTableForm';
import {
	PRICE_PLAN_TYPE,
	PRICE_PLAN_FORM_STATE,
	PRICE_PLAN_STATUSES,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'TierPriceComponent',
	components: { EntityForm, EntityTableForm },
	props: {
		detailsFieldsNameOverride: {
			type: String,
		},
		inputEntity: {
			type: Object,
		},
		tierPricing: {
			type: Array,
		},
		hideDeleteBtn: {
			type: Function,
			default: () => false,
		},
		active: {
			type: Boolean,
			default: false,
		},
		pricingType: {
			type: String,
		},
		tabRestriction: {
			type: String,
		},
		readOnlyCols: {
			type: Number,
		},
		disabled: {
			type: Boolean,
		},
		dynamicDisableFunction: {
			type: Function,
		},
	},
	data() {
		return {
			tiersValidation: (cell, entity, index) => {
				const tableEntities = this.$refs?.entityTableForm?.tableEntities;

				if (!tableEntities || index == 0) {
					return [];
				}

				if (
					cell.id === 'amount' &&
					entity.amount &&
					parseFloat(tableEntities[index - 1]?.amount) <= parseFloat(entity.amount)
				) {
					return [this.$t('validations.messages.amountErrorMessage')];
				}

				if (cell.id === 'to' && isNaN(entity?.to) && tableEntities.length - 1 === index) {
					return [];
				}
				if (cell.id === 'to' && isNaN(entity?.to)) {
					return [this.$t('validations.messages.toErrorMessage')];
				}

				if (
					cell.id === 'to' &&
					entity.to &&
					parseFloat(tableEntities[index - 1]?.to) >= parseFloat(entity.to)
				) {
					return [this.$t('validations.messages.toErrorMessage')];
				}

				return [];
			},
			TIER_PRICING: PERMISSION_KEYS_ENUM.TIER_PRICING,
			TIER_ADD: PERMISSION_KEYS_ENUM.TIER_ADD,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeSetPayloadByAction', 'getCurrentPartner']),
		...mapGetters('pricing', ['isModifyPricePlan']),
		actionOverride() {
			return this.active || this.inputEntity?.status === PRICE_PLAN_STATUSES.PENDING_DELETE
				? 'view'
				: isEmpty(this.inputEntity)
				? 'create'
				: 'edit';
		},
		isNewPricePlan() {
			return this.actionOverride === 'create';
		},
		tierPricingMode() {
			return this.active ? PRICE_PLAN_FORM_STATE.VIEW : PRICE_PLAN_FORM_STATE.CREATE;
		},
		dynamicDisabledConfig() {
			return {
				validFrom: () => !this.isModifyPricePlan,
			};
		},
		isMVNOCategory() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			const categoryName =
				this.getCurrentPartner?.partnerCategory?.name ?? upsertPartner?.partnerCategory?.name;

			return categoryName === CATEGORY_NAMES.MVNO || categoryName === CATEGORY_NAMES.MVNO_IOT;
		},
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		hideNullifyConfig() {
			return {
				validFrom: (_) => this.isModifyPricePlan,
			};
		},
	},
	async mounted() {
		if (this.pricingType === PRICE_PLAN_TYPE.DATA && this.isITAPartner) {
			this.$refs.form.editFieldConfiguration(
				'thresholdValueAttribute',
				'filterExpression',
				'(value!="SubscriberUsage")',
				false
			);
		}
		if (!this.isModifyPricePlan && this.isMVNOCategory && !this.isITAPartner) {
			await this.$emit('checkZeroRates');
		}
	},
	watch: {
		inputEntity: {
			handler(entity) {
				this.entity = cloneDeep(entity);
			},
			deep: true,
		},
	},
	methods: {
		handleEntityDelta({ entityDelta }) {
			if (!this.isNewPricePlan && !isEmpty(entityDelta)) {
				this.$emit('entity-updated-delta', cloneDeep(entityDelta));
			}
		},
		handleEntityUpdated(entity) {
			if (this.detailsFieldsNameOverride === 'formDataPricePlan') {
				let scalarRoundingUnit,
					scalarRoundingValue = '';
				if (
					entity.scalarRounding === 'RoundUp' &&
					(entity.unitOfMeasurement || entity.measurement)
				) {
					scalarRoundingUnit =
						entity.unitOfMeasurement === 'GB' || entity.measurement === 'GB' ? 'MB' : 'KB';
					scalarRoundingValue = '1';
				}
				this.$refs.form.simpleSetter('scalarRoundingUnit', scalarRoundingUnit);
				this.$refs.form.simpleSetter('scalarRoundingValue', scalarRoundingValue);
			}
			this.$emit('entity-updated', cloneDeep(entity));
		},
		handleCellValueChange(cellValue) {
			if (!isEmpty(cellValue)) {
				if (isEmpty(this.cellValue)) this.cellValue = this.tierPricing;

				// Verifies if array lengths are the same
				if (cellValue.length > this.cellValue.length) {
					this.cellValue.push(cellValue[cellValue.length - 1]);
				}
				if (cellValue.length < this.cellValue.length) {
					this.cellValue.splice(this.cellValue.length - 1);
				}
				cellValue.map((cell, index) => {
					// Parses the value to int to avoid all possibilities of the user adding float values
					cell.to = parseInt(cell.to);

					// Changes the number to positive if the user inputs a negative number
					if (cell.to < 0) {
						cell.to = cell.from + 1;
					}
					if (cell.amount < 0) cell.amount = 0;

					if (cell.to !== this.cellValue[index].to) {
						if (cellValue[index + 1]) {
							cellValue[index + 1].from = cell.to;
							cellValue[index + 1].to = cellValue[index + 1].to ? cellValue[index + 1].to : null;
						}
						let slicedCells = cellValue.slice(index + 1);
						if (slicedCells?.length) {
							slicedCells.forEach((c) => {
								if (c.from < cell.to) {
									c.from = null;
									c.to = null;
								}
							});
						}
					}
					this.cellValue[index] = { ...this.cellValue[index], ...cell };
				});
				this.$emit('cellValueChange', cellValue);
				return;
			}
			this.$emit('cellValueChange', null);
		},
		handleResetEntityDelta() {
			const formRef = this.$refs.form;
			if (formRef) formRef.handleResetEntityDelta();
		},
	},
};
</script>

<style scoped></style>
