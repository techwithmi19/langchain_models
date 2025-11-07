<template>
	<div>
		<template v-for="(charge, index) in chargeList">
			<div :key="index" class="py-3">
				<v-row>
					<v-col :cols="4">
						<div class="d-flex">
							<entity-reference-field-autocomplete
								:value="charge.chargeType?.toString()"
								:items="filteredChargeTypeValues(index)"
								:disabled="
									!isUserAllowedToChangeField(
										'formChargeTypeRule',
										'chargeType',
										null,
										TAB_RESTRICTION_CHARGE_TYPE_RULE
									)
								"
								label="Charge Type"
								hide-refresh
								filled
								rounded
								dense
								clearable
								@input="setChargeType(index, $event)"
							/>
							<entity-form-field-hint
								class="pt-4"
								:formField="{
									tooltipMessageCode: 'formPromotionInfo.chargeType',
								}"
							/>
						</div>
					</v-col>
					<v-col :cols="2">
						<template v-if="index > 0">
							<v-btn
								:disabled="
									!isUserAllowedToClickButton(
										DELETE_CHARGE_TYPE,
										null,
										TAB_RESTRICTION_CHARGE_TYPE_RULE
									)
								"
								icon
								@click="deleteCharge(index)"
							>
								<v-icon>{{ globalIcons.actions.delete }}</v-icon>
							</v-btn>
						</template>
					</v-col>
				</v-row>
				<expression-component
					v-if="charge.chargeType?.toString().length"
					v-model="charge.query"
					:charge-type-mode="true"
					:is-modify="isModifyPartner"
					details-fields-name="formChargeTypeRule"
					:tab-restriction="TAB_RESTRICTION_CHARGE_TYPE_RULE"
					:event-type-id="charge.chargeType?.toString() ?? ''"
					class="my-2 py-3"
				/>
				<v-divider />
			</div>
		</template>
		<entity-secure-button
			:label="$t('app.buttonNames.tmo.ADD_CHARGE_TYPE')"
			:permission-key="ADD_CHARGE_TYPE"
			:disabled="isAddChargeDisabled || getDeductionTypeAmount"
			:tab-restriction="TAB_RESTRICTION_CHARGE_TYPE_RULE"
			icon-embedded="mdi-plus"
			color="primary"
			@click="addNewCharge"
		/>
		<template>
			<tmo-entity-simple-dialog
				:show-dialog="showPopup"
				:message="$t('app.notification.ITA_ATTRIBUTE_BY_PLAN_ALERT_FOR_CHARGE_TYPE')"
				button-name="Continue"
				button-type="primary"
				@onOk="returnToDiscountStructure"
				@onCancel="showPopup = false"
			/>
		</template>
	</div>
</template>

<script lang="ts">
import { Component, Emit, Prop, Vue, Watch } from 'vue-property-decorator';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import ExpressionComponent from '@/components/business-rule/business-policy-rule/components/expression-group/ExpressionComponent.vue';
import { cloneDeep, isEmpty } from 'lodash-es';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { ChargeType } from '@/components/tmo/change-requests/wizard/change-request-promos-and-discounts/promos-and-discounts-wizard-steps/models/chargeType.model';
import { ChargeList } from '@/components/tmo/change-requests/wizard/change-request-promos-and-discounts/promos-and-discounts-wizard-steps/models/chargeList.model';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog.vue';
import { namespace } from 'vuex-class';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import isArray from 'lodash-es/isArray';
import isEqual from 'lodash-es/isEqual';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint.vue';

const changeRequest = namespace('changeRequest');
const permission = namespace('permission');
const promotion = namespace('promotion');

@Component({
	components: {
		ExpressionComponent,
		EntityReferenceFieldAutocomplete,
		EntitySecureButton,
		TmoEntitySimpleDialog,
		EntityFormFieldHint,
	},
})
export default class ChargeTypeRuleFormComponent extends Vue {
	public chargeTypeValues: ChargeType[];
	public chargeList: ChargeList[] = [{ query: {}, chargeType: '' }];
	public isAddChargeDisabled = false;
	public ADD_CHARGE_TYPE: string = PERMISSION_KEYS_ENUM.ADD_CHARGE_TYPE;
	public DELETE_CHARGE_TYPE: string = PERMISSION_KEYS_ENUM.DELETE_CHARGE_TYPE;

	public TAB_RESTRICTION_CHARGE_TYPE_RULE: string = TAB_RESTRICTION_KEYS.CHARGE_TYPE_RULE;

	public M2M_PARTNER_CATEGORY = ['M2M', 'M2M IoT'];

	private parentFilter = {};

	public isPrev = false;

	public showPopup = false;

	@Prop()
	public readonly promotion: any;

	@Prop()
	public readonly partner: any;

	@Prop()
	public readonly step!: number;

	@changeRequest.Getter
	public isModifyPromotion!: any;

	@changeRequest.Getter
	public getPromotionId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getChangeRequest!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	@permission.Getter
	public isUserAllowedToClickButton!: any;

	@permission.Getter
	public isUserAllowedToChangeField!: any;

	@permission.Getter
	public isEditLocked!: any;

	@promotion.Getter
	public getDeductionTypeAmount!: any;

	@promotion.Getter
	public getAtributByPlan!: any;

	get isModifyPartner(): boolean {
		return !isEmpty(this.partner);
	}

	get promotionChangeSetById(): any {
		return this.getChangeSetPayloadByActionAndId(
			this.getPromotionId,
			WIZARD_ACTIONS.UPSERT_PROMOTION
		);
	}

	@Emit('navigateToDiscountStructure')
	public navigateToDiscountStructure(navigateToDiscountStructure: boolean) {
		return navigateToDiscountStructure;
	}

	@Watch('step')
	onStepChanged(nextStep, prevStep) {
		if (prevStep === 4) this.save(true);

		if (nextStep === 4 && this.chargeList[0].chargeType === 'ALL') {
			this.isAddChargeDisabled = true;
		}
	}

	@Watch('promotion')
	getExistingPromotion(newPromotionValue) {
		if (
			!isEmpty(newPromotionValue?.chargeTypeRules) &&
			!this.promotionChangeSetById?.hasOwnProperty('chargeTypeRules')
		) {
			this.chargeList = [];
			this.parentFilter = newPromotionValue?.chargeTypeRules[0];

			const expressionHasOnlyOneCondition = isEmpty(newPromotionValue?.chargeTypeRules[0].filters);
			const promotionHasOnlyOneCharge =
				parseInt(newPromotionValue?.chargeTypeRules[0].eventTypeId) > 0;
			const promotionHasOnlyAllCharge =
				parseInt(newPromotionValue.chargeTypeRules[0].eventTypeId) === 0 &&
				(isEmpty(newPromotionValue.chargeTypeRules[0]?.filters) ||
					newPromotionValue.chargeTypeRules[0]?.filters[0].eventTypeId === 0);

			if (expressionHasOnlyOneCondition || promotionHasOnlyOneCharge || promotionHasOnlyAllCharge) {
				this.chargeList.push({
					query: { filters: [cloneDeep(newPromotionValue?.chargeTypeRules[0])] },
					chargeType:
						parseInt(newPromotionValue?.chargeTypeRules[0]?.eventTypeId) === 0
							? 'ALL'
							: newPromotionValue?.chargeTypeRules[0]?.eventTypeId,
				});
			} else {
				newPromotionValue?.chargeTypeRules[0].filters.forEach((charge) => {
					this.chargeList.push({
						query: { filters: [cloneDeep(charge)] },
						chargeType: parseInt(charge?.eventTypeId) === 0 ? 'ALL' : charge?.eventTypeId,
					});
				});
			}
		}
	}

	constructor() {
		super();
		this.chargeTypeValues = [];
	}

	public filteredChargeTypeValues(index: number) {
		const selectedChargeTypes: string[] = this.chargeList.map((charge) => charge.chargeType);
		const M2MChargeTypeValues = this.chargeTypeValues.filter((val) =>
			this.getDeductionTypeAmount && this.isM2MPartner()
				? !selectedChargeTypes.includes(val.id) && val.name !== 'MRC'
				: !selectedChargeTypes.includes(val.id)
		);
		const availableValues = M2MChargeTypeValues.filter((val) => {
			return index === 0 && !this.getDeductionTypeAmount
				? this.isITAPartner()
					? !selectedChargeTypes.includes(val.id) && val.name !== 'ALL'
					: !selectedChargeTypes.includes(val.id)
				: !selectedChargeTypes.includes(val.id) && val.name !== 'ALL';
		});

		const selectedChargeType = this.chargeTypeValues
			.filter((x) => (this.isITAPartner() ? x.name !== 'ALL' : x.name))
			.find((val) => val.id === selectedChargeTypes[index]?.toString());

		return [...availableValues, ...[selectedChargeType]];
	}

	public isM2MPartner(): boolean {
		const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		return (
			this.M2M_PARTNER_CATEGORY.includes(upsertPartner?.partnerCategory?.name) ||
			this.M2M_PARTNER_CATEGORY.includes(this.getCurrentPartner?.partnerCategory?.name)
		);
	}

	public isITAPartner(): boolean {
		const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
		return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
	}

	public returnToDiscountStructure() {
		this.showPopup = false;
		this.navigateToDiscountStructure(true);
	}

	public generateFilterPayload(filters): any {
		if (!isEmpty(filters[0].filters) && filters[0].filters.length > 1) {
			return { ...filters[0] };
		}

		if (!isEmpty(filters[0].filters)) {
			return { ...filters[0].filters[0] };
		}

		return { ...filters[0] };
	}

	public generatePromotionInvoice(): string {
		const promotion = cloneDeep(this.promotionChangeSetById);
		if (this.promotion) {
			if (!promotion.discountStructure) {
				promotion.discountStructure = {};
			}
			if (!promotion.promotionInfo) {
				promotion.promotionInfo = {};
			}

			promotion.discountStructure.discountPercentage =
				promotion?.discountStructure?.discountPercentage ?? this.promotion.discountPeriodType;
			promotion.discountStructure.tieredPromotionFlag =
				promotion?.discountStructure?.tieredPromotionFlag ?? this.promotion.tieredPromotionFlag;
			promotion.discountStructure.deductionType =
				promotion?.discountStructure?.deductionType ?? this.promotion.deductionType;
			promotion.promotionInfo.campaignPeriod =
				promotion?.promotionInfo?.campaignPeriod ?? this.promotion.campaignPeriod;
			promotion.promotionInfo.promotionStartDate =
				promotion?.promotionInfo?.promotionStartDate ?? this.promotion.promotionStartDate;
			promotion.promotionInfo.promotionEndDate =
				promotion?.promotionInfo?.promotionEndDate ?? this.promotion.promotionEndDate;
			promotion.promotionInfo.campaignStartDate =
				promotion?.promotionInfo?.campaignStartDate ?? this.promotion.campaignStartDate;
			promotion.promotionInfo.campaignEndDate =
				promotion?.promotionInfo?.campaignEndDate ?? this.promotion.campaignEndDate;
			promotion.promotionInfo.promotionDescription =
				promotion?.promotionInfo?.promotionDescription ?? this.promotion.promotionDescription;
		}

		if (
			promotion?.discountStructure?.tieredPromotionFlag === 'N' &&
			promotion?.discountStructure?.deductionType === 'percentage'
		) {
			let invoice = `${promotion.discountStructure.discountPercentage}% on `;
			invoice += this.chargeList
				.map((charge) =>
					charge.chargeType
						? this.chargeTypeValues.find((value) => value.id === charge.chargeType?.toString())
								?.name
						: 'ALL'
				)
				.join('+');

			if (
				!promotion.promotionInfo?.campaignPeriod &&
				promotion.promotionInfo?.promotionStartDate &&
				promotion.promotionInfo?.promotionEndDate
			) {
				invoice += ` ${moment(promotion.promotionInfo.promotionStartDate).format(
					Formatters.DATE_FORMAT_VIEWONLY
				)} to ${moment(promotion.promotionInfo.promotionEndDate).format(
					Formatters.DATE_FORMAT_VIEWONLY
				)}`;
			} else if (
				promotion.promotionInfo?.campaignPeriod &&
				promotion.promotionInfo?.campaignStartDate &&
				promotion.promotionInfo?.campaignEndDate
			) {
				invoice += ` ${moment(promotion.promotionInfo.campaignStartDate).format(
					Formatters.DATE_FORMAT_VIEWONLY
				)} to ${moment(promotion.promotionInfo.campaignEndDate).format(
					Formatters.DATE_FORMAT_VIEWONLY
				)}`;
			}

			invoice += promotion?.promotionInfo?.promotionDescription
				? ` ${promotion?.promotionInfo?.promotionDescription}`
				: '';
			return invoice;
		}

		return '';
	}

	public stringifyQuery(filter): string {
		if (filter.matchValue && filter.matchTypeId && filter.attributeId) {
			return `${filter.attributeId}-${filter.matchTypeId}-${
				filter.matchValue?.id ?? filter.matchValue
			}`;
		}
		if (filter.filters) {
			return filter.filters.map((item) => this.stringifyQuery(item)).join('');
		}
		return '';
	}

	public save(prev = false): void {
		if (this.isEditLocked) return;
		this.isPrev = prev;
		const chargeTypeRules =
			this.chargeList
				.map((charge) => {
					if (charge?.query?.filters?.length) {
						return this.generateFilterPayload(charge.query.filters);
					}
				})
				.filter((el) => !isEmpty(el)) ?? [];

		let isModifyChargeTypeRule = true;
		if (this.promotion && this.promotion?.chargeTypeRules?.length === this.chargeList?.length) {
			isModifyChargeTypeRule = false;
			chargeTypeRules?.forEach((item, index) => {
				const currentQuery = this.stringifyQuery(item);
				const existingQuery = this.stringifyQuery(this.promotion.chargeTypeRules[index] ?? {});

				if (currentQuery !== existingQuery) {
					isModifyChargeTypeRule = true;
				}
			});
			if (!isModifyChargeTypeRule) {
				this.updateChangeRequest();
				return;
			}
		}

		let payload;
		if (this.promotion) {
			const isChargeTypeAll = !isEmpty(chargeTypeRules) && chargeTypeRules[0].eventTypeId === 0;
			let chargeTypeRulesFilter;

			if (isChargeTypeAll) {
				chargeTypeRulesFilter = chargeTypeRules[0];
			}

			if (!isChargeTypeAll) {
				chargeTypeRulesFilter =
					this.parentFilter?.eventTypeId === 0 ? this.parentFilter : [...chargeTypeRules];
				if (this.parentFilter?.eventTypeId === 0) {
					chargeTypeRulesFilter.filters = isEmpty(chargeTypeRules) ? null : [...chargeTypeRules];
				}
			}
			payload = cloneDeep({
				...this.promotionChangeSetById,
				chargeTypeRules: isArray(chargeTypeRulesFilter)
					? chargeTypeRulesFilter
					: [chargeTypeRulesFilter],
				promotionInvoiceDescription: this.generatePromotionInvoice(),
				promotionName: this.promotion?.promotionName,
			});
		} else {
			payload = cloneDeep({
				...this.promotionChangeSetById,
				chargeTypeRules: !isModifyChargeTypeRule ? null : [...chargeTypeRules],
				promotionInvoiceDescription: this.generatePromotionInvoice(),
				promotionName: this.promotion?.promotionName,
			});
		}

		if (payload.chargeTypeRules.length) {
			if (payload.chargeTypeRules[0].eventTypeId === 0) {
				payload.chargeTypeRules[0].eventTypeId = null;
				payload.chargeTypeRules[0].filters?.map((charge) => {
					charge.eventTypeId = charge.eventTypeId === 0 ? null : charge.eventTypeId;
				});
			}
		}

		payload.action = this.isModifyPartner && this.promotion ? 'Modify' : 'Add';

		if (!isEmpty(this.promotionChangeSetById)) {
			this.$store
				.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_PROMOTION,
					payload,
				})
				.then(() => {
					this.updateChangeRequest();
				});
		} else {
			payload = { id: this.getPromotionId, ...payload };
			this.$store
				.dispatch('changeRequest/addToChangeSet', {
					action: WIZARD_ACTIONS.UPSERT_PROMOTION,
					payload,
				})
				.then(() => {
					this.updateChangeRequest();
				});
		}
	}

	public updateChangeRequest(): void {
		if (!this.isPrev)
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
	}

	public setChargeType(index: number, event: string): void {
		if (this.getAtributByPlan && event != '46') {
			this.showPopup = true;
			return;
		}
		this.chargeList[index].query = {};
		this.chargeList[index].chargeType = event;
		if (index === 0 && event === 'ALL') {
			this.isAddChargeDisabled = true;
			this.chargeList = [...[this.chargeList[0]]];
			return;
		}

		this.isAddChargeDisabled = false;
	}

	public addNewCharge(): void {
		this.chargeList.push({ query: {}, chargeType: '' });
	}

	public deleteCharge(index: number): void {
		this.chargeList.splice(index, 1);
	}

	public async fetchChargeType(): Promise<void> {
		try {
			const { data: chargeTypes }: { data: ChargeType[] } = await RepositoryFactory.get(
				'repoPromotion'
			).getChargeTypes();
			this.chargeTypeValues = chargeTypes;
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}

	public isChildrenChargeTypeAll(chargeTypeRules): boolean {
		if (
			!isEmpty(chargeTypeRules[0]?.filters) &&
			chargeTypeRules[0]?.filters[0]?.eventTypeId !== null &&
			parseInt(chargeTypeRules[0]?.filters[0]?.eventTypeId) > 0
		) {
			return false;
		}

		if (chargeTypeRules[0]?.eventTypeId !== null && parseInt(chargeTypeRules[0]?.eventTypeId) > 0) {
			return false;
		}
		return true;
	}

	mounted() {
		this.fetchChargeType();
		const getPromotion = this.promotionChangeSetById;
		const chargeTypeRules = getPromotion?.chargeTypeRules;
		if (!isEmpty(chargeTypeRules)) {
			this.chargeList = [];

			const isChildrenChargeTypeAll = this.isChildrenChargeTypeAll(chargeTypeRules);

			if (
				this.isModifyPromotion &&
				!isChildrenChargeTypeAll &&
				(chargeTypeRules[0].eventTypeId === 0 || chargeTypeRules[0].eventTypeId === null)
			) {
				this.parentFilter = chargeTypeRules[0];
				chargeTypeRules[0].filters.forEach((charge) => {
					this.chargeList.push({
						query: { filters: [cloneDeep(charge)] },
						chargeType:
							parseInt(charge.eventTypeId) === 0 || charge.eventTypeId === null
								? 'ALL'
								: charge.eventTypeId,
					});
				});
			} else {
				chargeTypeRules.forEach((charge) => {
					let item = {
						filters: [cloneDeep(charge)],
					};
					if (!(charge.hasOwnProperty('type') && charge.type === 'group')) {
						item = {
							filters: [{ operator: 'OR', type: 'group', filters: [cloneDeep(charge)] }],
						};
					}
					let chargeTypeValue =
						parseInt(charge.eventTypeId) === 0 || charge.eventTypeId === null
							? 'ALL'
							: charge.eventTypeId;
					if (charge.hasOwnProperty('filters')) {
						chargeTypeValue =
							parseInt(charge?.filters?.[0]?.eventTypeId) === 0 ||
							charge?.filters?.[0]?.eventTypeId === null
								? 'ALL'
								: charge?.filters?.[0]?.eventTypeId;
					}
					this.chargeList.push({
						query: item,
						chargeType: chargeTypeValue,
					});
				});
			}
		}
	}
}
</script>

<style scoped></style>
