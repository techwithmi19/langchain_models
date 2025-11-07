<template>
	<div v-if="!isReadOnly" class="my-0 py-1 d-flex flex-row flex-nowrap align-center">
		<div class="dash" v-if="showDash"></div>
		<div class="px-2 mt-7">
			<entity-reference-field-autocomplete
				class="autocomplete"
				:value="transformToString(internalValue.attributeId)"
				:items="attributesValues"
				label="Attribute"
				:readonly="isReadOnly"
				:disabled="
					!isUserAllowedToChangeField(detailsFieldsName, 'attribute', null, tabRestriction)
				"
				hide-refresh
				return-object
				filled
				rounded
				dense
				clearable
				@input="setAttribute"
			/>
		</div>
		<div class="px-2 mt-7">
			<entity-reference-field-autocomplete
				class="autocomplete"
				:value="transformToString(internalValue.matchTypeId)"
				:items="getMatchTypes()"
				label="Match Type"
				:readonly="isReadOnly"
				:disabled="
					!isUserAllowedToChangeField(detailsFieldsName, 'matchType', null, tabRestriction)
				"
				hide-refresh
				return-object
				filled
				rounded
				dense
				clearable
				@input="setMatchType"
			/>
		</div>
		<div class="px-2 mt-7">
			<entity-form-field
				v-if="internalValue?.attributeId && getFormField?.type !== 'custom'"
				class="autocomplete"
				filled
				rounded
				dense
				:value="internalValue.matchValue?.name"
				label="Value"
				:disabled="
					!isUserAllowedToChangeField(detailsFieldsName, 'value', null, tabRestriction) ||
					isReadOnly
				"
				:form-field="getFormField"
				@input="setValue"
			/>
			<entity-reference-field-autocomplete
				v-if="getFormField.type === 'custom'"
				class="autocomplete"
				:value="internalValue.matchValue"
				:items="attributeAvaliableValues"
				label="Value"
				:readonly="isReadOnly"
				:disabled="!isUserAllowedToChangeField(detailsFieldsName, 'value', null, tabRestriction)"
				hide-refresh
				return-object
				filled
				rounded
				dense
				clearable
				@input="setValue"
			/>
		</div>

		<v-btn
			icon
			:disabled="!isUserAllowedToClickButton(getDeleteBtnType, null, tabRestriction) || isReadOnly"
			@click="deleteItem"
		>
			<v-icon>{{ globalIcons.actions.delete }}</v-icon>
		</v-btn>
	</div>
	<div v-else class="my-0 d-flex flex-row flex-nowrap align-center">
		<div class="readOnlydash" v-if="showDash"></div>
		<div class="pl-2">
			<span>{{ readonlyAttribute?.name }}</span>
			<span class="font-weight-bold primary--text mx-2">{{ readonlyMatchType?.name }}</span>
			<span>{{ readonlyValue }}</span>
		</div>
	</div>
</template>

<script>
import EntityReferenceFieldAutocomplete from '../../../../commons/EntityReferenceFieldAutocomplete';
import EntityFormField from '@/components/commons/EntityFormField';
import cloneDeep from 'lodash-es/cloneDeep';
import {
	ATTRIBUTES,
	CUSTOM_ATTRIBUTES,
	BILLING_RATING_EVENT_TYPE_ID,
	PROMOTION_COMMON_CONSTANTS,
	MATCH_TYPE_REFERENCE_VALUES,
	MATCH_TYPE_COUNT_ACTIVE_DAYS_VALUES,
} from '@/utils/mixins/enums/tmo/promotion';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { EXPRESSION_COMPONENT_FORM_TYPE } from '@/utils/mixins/enums/tmo/common-constants';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { mapGetters } from 'vuex';
import { isEmpty } from 'lodash';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { FIELD_TYPE } from '@/utils/mixins/enums/tmo/constants';
import Formatters from '@/utils/Formatters';

export default {
	name: 'ExpressionItemComponent',
	components: { EntityReferenceFieldAutocomplete, EntityFormField },
	props: {
		rule: {
			type: Object,
		},
		operator: {
			type: String,
			required: true,
		},
		actions: {
			type: Boolean,
		},
		isModify: {
			type: Boolean,
			default: false,
		},
		isReadOnly: {
			type: Boolean,
			default: false,
		},
		modifyValues: {
			type: Object,
			required: true,
		},
		attributesValues: {
			type: Array,
			required: true,
		},
		matchTypeValues: {
			type: Array,
			required: true,
		},
		showDash: {
			type: Boolean,
			default: false,
		},
		detailsFieldsName: {
			type: String,
		},
		tabRestriction: {
			type: String,
		},
	},
	data() {
		return {
			internalValue: null,
			readonlyAttribute: null,
			readonlyMatchType: null,
			readonlyValue: null,
			triggerComputed: 0,
		};
	},
	watch: {
		rule: {
			handler(newValue) {
				if (newValue) {
					this.internalValue = cloneDeep(newValue);
					if (
						this.internalValue?.attributeId == CUSTOM_ATTRIBUTES.COST_BAND &&
						!this.internalValue.hasOwnProperty('getCostBandList')
					)
						this.setCostBandList(this.ratingId);
					if (
						this.internalValue?.attributeId == CUSTOM_ATTRIBUTES.EVENT_CLASS &&
						!this.internalValue.hasOwnProperty('getEventClassList')
					)
						this.setEventClassList(this.ratingId);
					this.calculateReadOnlyFields(newValue);
				}
			},
			deep: true,
			immediate: true,
		},
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getPartnerPricePlan',
		]),
		...mapGetters('promotion', ['getEventClass', 'getProduct', 'getOverage', 'getCostBand']),
		...mapGetters('permission', ['isUserAllowedToChangeField', 'isUserAllowedToClickButton']),
		getFormField() {
			const field = ATTRIBUTES.find((item) => item.id == this.internalValue?.attributeId);

			if (!field) {
				return {};
			}

			if (field.fieldType === 'number-input') {
				return {
					value: 'value',
					text: 'Value',
					type: field.fieldType,
					vee: 'required|min_value:0|maxIntegerDigits:5',
					notAllowedDecimal: true,
				};
			}

			if (field.name.includes('SPID')) {
				return {
					value: 'value',
					text: 'Value',
					type: field.fieldType,
					vee: 'required|alphaNumeric|max:5',
				};
			}

			return {
				value: 'value',
				text: 'Value',
				type: field.fieldType,
				vee: 'required',
			};
		},

		getDeleteBtnType() {
			switch (this.detailsFieldsName) {
				case EXPRESSION_COMPONENT_FORM_TYPE.ELIGIBILITY_RULE:
					return PERMISSION_KEYS_ENUM.DELETE_ELIGIBILITY_CONDITION;
				case EXPRESSION_COMPONENT_FORM_TYPE.CHARGE_TYPE:
					return PERMISSION_KEYS_ENUM.DELETE_CHARGE_TYPE_CONDITION;
			}
			return '';
		},

		ratingId() {
			return BILLING_RATING_EVENT_TYPE_ID[this.internalValue.eventTypeId]?.ratingId;
		},

		attributeAvaliableValues() {
			this.triggerComputed;
			return this.getAvailableValues(this.internalValue.attributeId);
		},

		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
	},
	methods: {
		transformToString(value) {
			return value?.toString();
		},
		deleteItem() {
			this.$emit('deleteItem');
		},
		getMatchTypes() {
			if (
				this.internalValue.attributeId === PROMOTION_COMMON_CONSTANTS.COUNT_ACTIVE_DAYS_ATTRIBUTE
			) {
				return MATCH_TYPE_COUNT_ACTIVE_DAYS_VALUES;
			}
			return ['custom', 'text-input'].includes(this.getFormField.type)
				? MATCH_TYPE_REFERENCE_VALUES
				: this.matchTypeValues;
		},
		getAvailableValues(attribute) {
			switch (this.transformToString(attribute)) {
				case CUSTOM_ATTRIBUTES.COST_BAND: {
					return this.ratingId
						? this.internalValue?.getCostBandList ?? this.getCostBand
						: this.getCostBand;
				}
				case CUSTOM_ATTRIBUTES.EVENT_CLASS: {
					return this.ratingId
						? this.internalValue?.getEventClassList ?? this.getEventClass
						: this.getEventClass;
				}
				case CUSTOM_ATTRIBUTES.OVERAGE:
					return this.getOverage;
				case CUSTOM_ATTRIBUTES.PRODUCT:
					return this.getProduct;
				case CUSTOM_ATTRIBUTES.TLO2:
				case CUSTOM_ATTRIBUTES.TLO: {
					const offeringChangeSet =
						this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO)?.map((item) => {
							return { id: item.id, name: item.name };
						}) ?? [];
					return this.isModify
						? [...this.modifyValues?.offerings, ...offeringChangeSet]
						: offeringChangeSet;
				}
				case CUSTOM_ATTRIBUTES.BRAND2:
				case CUSTOM_ATTRIBUTES.BRAND: {
					const brandsFromChangeSet =
						this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand?.map((item) => {
							return { id: item, name: item };
						}) ?? [];

					return this.isModify
						? [...this.modifyValues?.brands, ...brandsFromChangeSet]
						: brandsFromChangeSet;
				}
				case CUSTOM_ATTRIBUTES.PRICE_PLAN2:
				case CUSTOM_ATTRIBUTES.PRICE_PLAN: {
					let promotionsChangeSet = [];
					if (this.isITAPartner) {
						let allPricePlans = [];
						if (this.isModify) {
							allPricePlans = [
								...(this.getPartnerPricePlan ?? []),
								...(this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? []),
							];
						} else {
							allPricePlans =
								this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
						}
						const defaultPP = allPricePlans
							? allPricePlans.filter((item) => item.defaultPlan == true || item.defaultPlan == 'T')
							: [];

						promotionsChangeSet =
							defaultPP && defaultPP.length
								? defaultPP.map((item) => {
										return { id: item.id, name: item.name };
								  })
								: [];
					} else {
						promotionsChangeSet =
							this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN)?.map((item) => {
								return { id: item.id, name: item.name };
							}) ?? [];
					}
					return this.isModify
						? this.isITAPartner
							? [...promotionsChangeSet]
							: [...this.modifyValues?.prices, ...promotionsChangeSet]
						: promotionsChangeSet;
				}
			}
			return [];
		},
		async setAttribute(event) {
			if (event?.id == CUSTOM_ATTRIBUTES.COST_BAND)
				this.internalValue.eventTypeId
					? await this.setCostBandList(this.ratingId)
					: this.getCostBand;
			if (event?.id == CUSTOM_ATTRIBUTES.EVENT_CLASS)
				this.internalValue.eventTypeId
					? await this.setEventClassList(this.ratingId)
					: this.getEventClass;

			this.internalValue = { ...this.internalValue, attributeId: event?.id ?? null };
			this.internalValue = { ...this.internalValue, matchValue: null };
			this.$emit('input', this.internalValue);
		},
		setMatchType(event) {
			this.internalValue.matchTypeId = event?.id ?? null;
			this.$emit('input', this.internalValue);
		},
		setValue(event) {
			this.internalValue.matchValue = event?.id ? event : { id: event, name: event };
			this.$emit('input', this.internalValue);
		},
		calculateReadOnlyFields(rule) {
			if (isEmpty(rule)) return;

			this.readonlyAttribute = this.attributesValues.find(
				(attribute) => attribute.id == rule.attributeId
			);
			this.readonlyMatchType = this.matchTypeValues.find(
				(matchType) => matchType.id == rule.matchTypeId
			);

			this.readonlyValue = rule.matchValue?.name ?? rule.matchValue;

			const isDateCondition =
				rule.attributeId &&
				ATTRIBUTES.find((attribute) => attribute.id === rule.attributeId?.toString())?.[
					'fieldType'
				] === FIELD_TYPE.dateInput;
			const conditionName = rule.matchValue?.name;
			const conditionId = rule.matchValue?.id;

			// because of moment and date-picker behavior conditionId and conditionName should have the same value,
			// and conditionId should be in 'yyyy-MM-DD' format
			if (isDateCondition && conditionName && conditionId) {
				this.readonlyValue = this.$moment(conditionId, Formatters.DATE_FORMAT).format(
					Formatters.DATE_FORMAT_VIEWONLY
				);
			}
		},
		async setCostBandList(ratingId) {
			await RepositoryFactory.get('repoPromotion')
				.getCostBandList(ratingId)
				.then(async ({ data }) => {
					this.internalValue.getCostBandList = data;
					this.getAvailableValues(this.internalValue.attributeId);
					this.triggerComputed++;
				});
		},
		async setEventClassList(ratingId) {
			await RepositoryFactory.get('repoPromotion')
				.getEventClassList(ratingId)
				.then(async ({ data }) => {
					this.internalValue.getEventClassList = data;
					this.getAvailableValues(this.internalValue.attributeId);
					this.triggerComputed++;
				});
		},
	},
};
</script>

<style scoped lang="scss">
@import '~@/assets/styles/common/colors.scss';

.readOnlydash {
	height: 29px;
	width: 5px;
	margin-top: 29px;
	border-top: 1px solid $periwinkle;
}

.dash {
	height: 54px;
	width: 5px;
	margin-top: 54px;
	border-top: 1px solid $periwinkle;
}
.autocomplete {
	min-width: 200px;
}
</style>
