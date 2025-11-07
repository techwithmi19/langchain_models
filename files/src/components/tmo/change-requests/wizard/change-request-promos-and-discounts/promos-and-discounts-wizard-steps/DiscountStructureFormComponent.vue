<template>
	<div v-if="!loadingDiscountStructure">
		<entity-form
			ref="form"
			disable-actions
			details-fields-name="formDiscountStructure"
			:action-override="actionOverride"
			:dynamic-hide-config="dynamicHideConfig"
			:input-entity="discountStructure"
			:dynamic-disabled-config="dynamicDisabledDiscountStructureForm"
			:tab-restriction="TAB_RESTRICTION_DISCOUNT_STRUCTURE"
			:is-radio-tooltip="true"
			@entity-updated-field="handleEntityUpdated"
			@entity-updated-delta="handleEntityDelta"
		>
			<template
				v-slot:custom.promotionUom="{
					label,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					disabled,
					fieldLengthOverride,
					backgroundColor,
					formField,
					simpleGetter,
					simpleSetter,
					fieldBlur,
				}"
			>
				<entity-list-field
					:value="simpleGetter(formField.value)"
					:items="getUnitOfMeasurementFilteredValues"
					:label="label"
					:error-messages="errors"
					:dense="dense"
					:disabled="disabled"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					:field-length-override="fieldLengthOverride"
					@input="simpleSetter(formField.value, $event)"
					@blur="fieldBlur(formField, $event)"
				/>
			</template>
		</entity-form>
		<template v-if="currentTieredPromotionFlag">
			<entity-table-form
				ref="entityTableForm"
				class="mt-4"
				entity-headers-name="headersPromoTierPrice"
				:entities="tierPricing"
				:custom-validation="tiersValidation"
				:tab-restriction="TAB_RESTRICTION_DISCOUNT_STRUCTURE"
				table-form-permission-key="formTierDiscountStructure"
				:add-button-permission-key="TIER_ADD"
				:hide-delete-btn="hideDeleteBtn"
				:delete-button-permission-key="TIER_DELETE_DISCOUNT_STRUCTURE"
				custom-row-added
				:button-label="$t('app.buttonNames.tmo.ADD_TIER')"
				@cellValueChange="handleCellValueChange"
				@initRemovalOfEntity="handleInitRemovalOfEntity"
			/>
			<entity-delete
				v-if="entityDeleteDialog"
				:entity-delete-dialog="entityDeleteDialog"
				:entity="entityToDelete"
				:custom-title="
					$t('app.dynamic.titles.Delete', { entityType: $t('app.dynamic.types.full.TierInfo') })
				"
				:custom-message="$t('app.notification.DELETE_TIER', { name: entityToDelete?.name })"
				@disapprove-deletion="handleDisapproveDeletion"
				@entityDeleteDelegate="handleEntityDeleteDelegate"
			/>
		</template>
	</div>
	<tmo-loader v-else :loading="loadingDiscountStructure" bigger />
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityTableForm from '@/components/commons/entity-table-form/EntityTableForm.vue';
import EntityListField from '@/components/commons/EntityListField.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import {
	PROMOTION_ATTRIBUTE_VALUES,
	PROMOTION_FIELDS_DICTIONARY,
	PROMOTION_UNIT_OF_MEASUREMENT_FILTER,
} from '@/utils/mixins/enums/promotions/promotionsEnum';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { namespace } from 'vuex-class';
import EntityDelete from '@/components/commons/EntityDelete.vue';

const dictionary = namespace('dictionary');
const changeRequest = namespace('changeRequest');
const promotion = namespace('promotion');

@Component({
	components: { EntityForm, EntityTableForm, EntityListField, EntityDelete, TmoLoader },
})
export default class DiscountStructureFormComponent extends Vue {
	public discountStructure: any = null;
	public payload = null;
	public entity: any = null;
	public entityDelta: any;
	public cellValue: any;
	public loadingDiscountStructure = false;
	public entityDeleteDialog = false;
	public entityToDelete = null;
	public chargeTypeRules: Array<any> = [];
	public MRC_CHARGE_TYPE = 46;
	public TAB_RESTRICTION_DISCOUNT_STRUCTURE: string = TAB_RESTRICTION_KEYS.DISCOUNT_STRUCTURE;
	public M2M_PARTNER_CATEGORY = ['M2M', 'M2M IoT'];
	public hideDeleteBtn: any = (entity, index) => {
		const tableEntities = this.$refs?.entityTableForm?.tableEntities;
		if (index <= 1 || !tableEntities) {
			return true;
		}
		return tableEntities.length - 1 !== index;
	};
	public readonly TIER_ADD = PERMISSION_KEYS_ENUM.TIER_ADD_DISCOUNT_STRUCTURE;
	public readonly TIER_DELETE_DISCOUNT_STRUCTURE =
		PERMISSION_KEYS_ENUM.TIER_DELETE_DISCOUNT_STRUCTURE;

	@Prop()
	public readonly step!: number;

	@Prop()
	public readonly promotion!: object;

	@changeRequest.Getter
	public getPromotionId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	@changeRequest.Getter
	public getChangeRequest!: any;

	@dictionary.Getter
	public getDictionaryListValues!: any;

	@changeRequest.Getter
	public isModifyPromotion!: any;

	@Watch('step')
	onStepChanged(nextStep, prevStep) {
		if (nextStep === 3 || prevStep === 3) {
			if (!isEmpty(this.promotionChangeSetById)) {
				this.updateChangeSet(this.computedEntity);
			} else if (!isEmpty(this.entity) || this.cellValue) {
				this.addNewItemToChangeSet(this.getPromotionId, this.computedEntity);
			}
		}
	}

	@Watch('promotion')
	getExistingPromotion(newPromotionValue) {
		if (newPromotionValue) {
			this.chargeTypeRules = newPromotionValue?.chargeTypeRules;
			this.initDiscountStructure();
			this.loadingDiscountStructure = false;
		}
	}

	get promotionChangeSetById() {
		return this.getChangeSetPayloadByActionAndId(
			this.getPromotionId,
			WIZARD_ACTIONS.UPSERT_PROMOTION
		);
	}

	get computedEntity(): any {
		return this.actionOverride === 'create' ? this.entity : this.payload;
	}

	get actionOverride(): string {
		return isEmpty(this.discountStructure) ? 'create' : 'edit';
	}

	get dynamicHideConfig() {
		return {
			['standardDiscounting']: () => {
				return this.isModifyPromotion && this.discountStructure?.tieredPromotionFlag === 'Y';
			},
			['tieredDiscounting']: () => {
				return this.isModifyPromotion && this.discountStructure?.tieredPromotionFlag === 'N';
			},
		};
	}

	get dynamicDisabledDiscountStructureForm(): any {
		return {
			tieredPromotionFlag: () => !this.isModifyPromotion,
			attribute: () => !this.isModifyPromotion,
			deductionType: () => !this.checkChargeType(),
		};
	}

	public checkChargeType(): boolean {
		const chargeTypeList =
			this.promotionChangeSetById?.chargeTypeRules ?? this.chargeTypeRules ?? [];
		const isChargeTypeAll = chargeTypeList[0]?.filters?.filter(
			(x) => x.eventTypeId === 0 || x.eventTypeId === null
		);
		if (
			this.isModifyPromotion &&
			isChargeTypeAll?.length &&
			this.discountStructure?.deductionType === 'percentage'
		) {
			return true;
		}

		if (this.isM2MPartner() && this.chargeTypeRules && this.chargeTypeRules.length) {
			if (this.chargeTypeRules[0]?.filters) {
				return (
					this.chargeTypeRules[0].filters.find(
						(eachRule) => eachRule.eventTypeId == this.MRC_CHARGE_TYPE
					) !== undefined
				);
			}

			return (
				this.chargeTypeRules.find((eachRule) => eachRule.eventTypeId == this.MRC_CHARGE_TYPE) !==
				undefined
			);
		}

		return false;
	}

	public isM2MPartner(): boolean {
		const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		return (
			this.M2M_PARTNER_CATEGORY.includes(upsertPartner?.partnerCategory?.name) ||
			this.M2M_PARTNER_CATEGORY.includes(this.getCurrentPartner?.partnerCategory?.name)
		);
	}

	get tierPricing() {
		return this.discountStructure?.tierPricing ?? [{ name: 'Tier 1', from: 0 }, { name: 'Tier 2' }];
	}

	get currentTieredPromotionFlag() {
		if (this.computedEntity?.tieredPromotionFlag) {
			return this.computedEntity?.tieredPromotionFlag === 'Y' ? true : false;
		}
		return this.discountStructure?.tieredPromotionFlag === 'Y' ? true : false;
	}

	get getUnitOfMeasurementFilteredValues() {
		const attribute = this.entity ? this.entity?.attribute : this.discountStructure?.attribute;
		if (isEmpty(attribute)) {
			return [];
		}
		return this.getDictionaryListValues(
			PROMOTION_FIELDS_DICTIONARY.PROMO_UNIT_OF_MEASUREMENT,
			true
		).filter((item) => {
			switch (attribute?.name) {
				case PROMOTION_ATTRIBUTE_VALUES.AVG_SUBSCRIBER_CNT_BY_PARTNER:
				case PROMOTION_ATTRIBUTE_VALUES.AVG_SUBSCRIBER_CNT_BY_PLAN:
				case PROMOTION_ATTRIBUTE_VALUES.BILL_DAY_TOTAL_CNT_BY_PARTNER:
				case PROMOTION_ATTRIBUTE_VALUES.BILL_DAY_TOTAL_CNT_BY_PLAN:
				case PROMOTION_ATTRIBUTE_VALUES.MULTI_LINE_CNT_BY_PARTNER:
				case PROMOTION_ATTRIBUTE_VALUES.MULTI_LINE_CNT_BY_PLAN:
				case PROMOTION_ATTRIBUTE_VALUES.AVG_SUBSRIBER_CNT_BY_PROMOTION:
				case PROMOTION_ATTRIBUTE_VALUES.BILL_DAY_TOTAL_SUBSCRIBER_CNT_BY_PROMOTION:
				case PROMOTION_ATTRIBUTE_VALUES.MULTI_LINE_CNT_BY_PROMOTION:
					return PROMOTION_UNIT_OF_MEASUREMENT_FILTER.COUNT_USAGE.includes(item.value);
				default:
					return PROMOTION_UNIT_OF_MEASUREMENT_FILTER.ALL_USAGE.includes(item.value);
			}
		});
	}

	mounted() {
		if (this.promotionChangeSetById?.action === 'Modify') this.loadingDiscountStructure = true;
		this.initDiscountStructure();
	}

	public initDiscountStructure() {
		this.discountStructure = this.getUpdatedDiscountStructure(this.promotionChangeSetById);
		if (this.discountStructure?.tierPricing) {
			const tierPricingObject = this.discountStructure.tierPricing;
			const tierPricingArray = Object.keys(tierPricingObject).map((key) => {
				return tierPricingObject[key];
			});
			this.discountStructure.tierPricing = tierPricingArray;
		}
		if (this.discountStructure?.deductionType === 'amount') {
			this.$store.dispatch('promotion/deductionTypeAmount', true);
		} else {
			this.$store.dispatch('promotion/deductionTypeAmount', false);
		}
		if (
			this.discountStructure?.attribute &&
			this.discountStructure.attribute?.name?.includes('by Plan') &&
			this.isITAPartner()
		) {
			this.$store.dispatch('promotion/setAttributeByPlan', true);
		} else {
			this.$store.dispatch('promotion/setAttributeByPlan', false);
		}
		this.changeTierTableConfiguration(this.discountStructure.deductionType);
	}

	public getUpdatedDiscountStructure(promotionDataChange) {
		if (isEmpty(promotionDataChange)) {
			return this.setCorrectMatchForDeductionType({
				...this.promotion,
			});
		}
		return this.setCorrectMatchForDeductionType({
			...this.promotion,
			...promotionDataChange?.discountStructure,
		});
	}

	public setCorrectMatchForDeductionType(promotion) {
		if (promotion?.deductionType) {
			promotion.deductionType = ['Flat Rate Amount', 'amount'].includes(promotion.deductionType)
				? 'amount'
				: 'percentage';
		}
		return promotion;
	}

	public tiersValidation(cell, entity, index) {
		const formRef: any = this.$refs?.entityTableForm;
		const tableEntities = formRef?.tableEntities;

		if (!tableEntities || index == 0) {
			return [];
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
	}

	public changeTierTableConfiguration(deductionType) {
		this.$nextTick().then(async () => {
			let tableReference: any = this.$refs?.entityTableForm;
			if (
				deductionType &&
				tableReference === undefined &&
				this.isModifyPromotion &&
				this.currentTieredPromotionFlag
			) {
				this.changeTierTableConfiguration(deductionType);
				return;
			}
			if (deductionType === 'amount') {
				tableReference?.editTableConfiguration('amount', 'vee', 'required|decimal:4');
				tableReference?.editTableConfiguration('amount', 'inputType', 'money-input');
			} else {
				tableReference?.editTableConfiguration(
					'amount',
					'vee',
					'required|min_value:0|max_value:100|decimal:2'
				);
				tableReference?.editTableConfiguration('amount', 'inputType', 'percent-input');
			}
		});
	}

	public handleTieredEntityUpdated(entity): void {
		this.entity = entity;
	}

	public handleEntityUpdatedDelta(entityDelta): void {
		this.entityDelta = entityDelta;
	}

	public handleCellValueChange(cellValue) {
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
				// Parses the value to int to avoid all possibilities of the user adding float values to the range field
				cell.to = parseInt(cell.to);

				// Changes the number to positive if the user inputs a negative number
				if (cell.to < 0) {
					cell.to = cell.from + 1;
				}
				if (cell.amount < 0) cell.amount = 0;

				if (cell.to !== this.cellValue[index].to) {
					if (cellValue[index + 1]) {
						cellValue[index + 1].from = cell.to;
						cellValue[index + 1].to = null;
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
			return;
		}
		this.cellValue = null;
	}

	public handleEntityUpdated({ formFieldValue, entity }): void {
		const updatedTieredPromotionFlag =
			this.computedEntity?.tieredPromotionFlag ?? this.discountStructure?.tieredPromotionFlag;
		if (formFieldValue === 'deductionType') {
			if (entity?.deductionType === 'amount') {
				this.$store.dispatch('promotion/deductionTypeAmount', true);
			} else {
				this.$store.dispatch('promotion/deductionTypeAmount', false);
			}
			if (updatedTieredPromotionFlag == 'Y') {
				this.changeTierTableConfiguration(entity[formFieldValue]);
			}
		}
		if (formFieldValue === 'attribute' && this.isITAPartner()) {
			if (entity.attribute?.name && entity.attribute.name.includes('by Plan')) {
				this.$store.dispatch('promotion/setAttributeByPlan', true);
			} else {
				this.$store.dispatch('promotion/setAttributeByPlan', false);
			}
		}
		if (
			(formFieldValue === 'discountPercentage' || formFieldValue === 'flatRateAmount') &&
			entity[formFieldValue] < 0
		) {
			entity[formFieldValue] = 0;
		}
		if (formFieldValue === 'tieredPromotionFlag' && entity[formFieldValue] === 'Y') {
			this.changeTierTableConfiguration(entity.deductionType);
		}
		this.entity = cloneDeep(entity);
	}

	public isITAPartner() {
		const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
		return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
	}

	public handleEntityDelta({ entityDelta, formFieldValue }) {
		if (entityDelta !== undefined && this.discountStructure !== null) {
			if (this.discountStructure[formFieldValue] == null && entityDelta[formFieldValue] == null) {
				return;
			}
			this.payload = cloneDeep(entityDelta);
		}
	}

	public async addNewItemToChangeSet(id, crPayload): Promise<void> {
		const updatedDiscountStructure = { ...this.discountStructure, ...crPayload };
		const { data } = await RepositoryFactory.get('repoAttribute').fetchAttributes();

		let payload = cloneDeep({
			id,
			action: this.isModifyPromotion ? 'Modify' : 'Add',
			promotionName: this.promotion?.promotionName,
			discountStructure: {
				priceAlterationType:
					updatedDiscountStructure?.tieredPromotionFlag == 'Y'
						? 'Tiered Discounting'
						: 'Standard Discounting',
				tierPricing: this.cellValue ?? updatedDiscountStructure?.tierPricing,
				attribute: updatedDiscountStructure?.attribute?.id
					? updatedDiscountStructure?.attribute
					: {
							id: updatedDiscountStructure?.attribute,
							name: data.find((attribute) => attribute.id === updatedDiscountStructure?.attribute)
								?.name,
					  },
				deductionType: updatedDiscountStructure?.deductionType,
				promotionUom: updatedDiscountStructure?.promotionUom,
				tieredPromotionFlag: updatedDiscountStructure?.tieredPromotionFlag,
				flatRateAmount: updatedDiscountStructure?.flatRateAmount,
				discountPercentage: updatedDiscountStructure?.discountPercentage,
			},
		});

		if (payload?.discountStructure.tieredPromotionFlag == 'Y') {
			if (!this.cellValue?.length) payload.discountStructure.tierPricing = this.tierPricing;

			payload.discountStructure = {
				...omit(payload.discountStructure, ['discountPercentage', 'flatRateAmount']),
			};
		} else {
			payload.discountStructure = {
				...omit(payload.discountStructure, ['tierPricing', 'attribute', 'promotionUom']),
			};
			//Omit the extra value if the payload has it
			payload.discountStructure =
				payload.discountStructure.deductionType === 'amount'
					? { ...omit(payload.discountStructure, ['discountPercentage']) }
					: { ...omit(payload.discountStructure, ['flatRateAmount']) };
		}
		if (crPayload || this.cellValue) {
			this.$store.dispatch('changeRequest/addToChangeSet', {
				action: WIZARD_ACTIONS.UPSERT_PROMOTION,
				payload,
			});
		}
	}

	public async updateChangeSet(crPayload): Promise<void> {
		const updatedDiscountStructure = { ...this.discountStructure, ...crPayload };
		const { data } = await RepositoryFactory.get('repoAttribute').fetchAttributes();

		let payload = cloneDeep({
			...this.promotionChangeSetById,
			discountStructure: {
				tierPricing: this.cellValue ?? this.promotionChangeSetById?.discountStructure?.tierPricing,
				priceAlterationType:
					updatedDiscountStructure.tieredPromotionFlag == 'Y'
						? 'Tiered Discounting'
						: 'Standard Discounting',
				attribute: updatedDiscountStructure?.attribute?.id
					? updatedDiscountStructure?.attribute
					: {
							id: updatedDiscountStructure?.attribute,
							name: data.find((attribute) => attribute.id === updatedDiscountStructure?.attribute)
								?.name,
					  },
				deductionType: updatedDiscountStructure?.deductionType,
				promotionUom: updatedDiscountStructure?.promotionUom,
				tieredPromotionFlag: updatedDiscountStructure?.tieredPromotionFlag,
				flatRateAmount: updatedDiscountStructure?.flatRateAmount,
				discountPercentage: updatedDiscountStructure?.discountPercentage,
			},
		});

		if (payload?.discountStructure.tieredPromotionFlag == 'Y') {
			if (!this.cellValue?.length) payload.discountStructure.tierPricing = this.tierPricing;

			payload.discountStructure = {
				...omit(payload.discountStructure, ['discountPercentage', 'flatRateAmount']),
			};
		} else {
			payload.discountStructure = {
				...omit(payload.discountStructure, ['tierPricing', 'attribute', 'promotionUom']),
			};
			//Omit the extra value if the payload has it
			payload.discountStructure =
				payload.discountStructure.deductionType === 'amount'
					? { ...omit(payload.discountStructure, ['discountPercentage']) }
					: { ...omit(payload.discountStructure, ['flatRateAmount']) };
		}

		if (crPayload || this.cellValue) {
			this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_PROMOTION,
				payload,
			});
		}
	}

	handleInitRemovalOfEntity(entity) {
		this.entityToDelete = entity;
		this.entityDeleteDialog = true;
	}

	handleDisapproveDeletion() {
		this.entityDeleteDialog = false;
		this.entityToDelete = null;
	}

	handleEntityDeleteDelegate(entity) {
		this.discountStructure.tierPricing = this.tierPricing?.filter((x) => x.id != entity?.id);
		this.discountStructure.tierInfo = this.tierPricing?.filter((x) => x.id != entity?.id);
		this.cellValue = this.tierPricing;
		this.entityDeleteDialog = false;
		this.entityToDelete = null;
	}
}
</script>

<style scoped></style>
