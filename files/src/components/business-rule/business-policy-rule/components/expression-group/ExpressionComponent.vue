<template>
	<div class="v-card overflow-x-auto">
		<div
			v-if="value && isQueryInvalid(value, true) && !readonly"
			class="d-flex flex-row align-center flex-wrap"
		>
			<div class="flex-column body-2 mr-1 px-2">
				<span class="font-weight-bold error--text">
					{{ `${$t('app.error.INVALID_EXPRESSION')}` }}
				</span>
			</div>
		</div>

		<div v-if="expression" class="d-flex flex-row align-center flex-wrap">
			<div class="flex-column body-2 mr-1 px-2">
				<span class="font-weight-bold">
					{{ `${$t('app.label.EXPRESSION')}:` }}
				</span>
			</div>

			<div v-for="(item, i) in expression" :key="i" class="d-flex flex-row align-center body-2">
				<template v-if="item.rule">
					<div class="mx-1" v-if="item.attribute">{{ getAttributeById(item.attribute) }}</div>
					<div class="font-weight-black primary--text mx-1" v-if="item.matchType">
						{{ getMatchTypeById(item.matchType) }}
					</div>
					<div class="mx-1">{{ item.condition.name }}</div>
					<div v-if="item.operator" class="font-weight-black primary--text mx-1">
						{{ item.operator }}
					</div>
				</template>

				<template v-else-if="item.groupStart">
					<div class="text-h6 font-weight-black mx-1">{{ $t('app.label.LEFT_PARENTHESES') }}</div>
				</template>

				<template v-else-if="item.groupEnd">
					<div class="text-h6 font-weight-black mx-1">{{ $t('app.label.RIGHT_PARENTHESES') }}</div>
					<div v-if="item.operator" class="font-weight-black primary--text mx-1">
						{{ item.operator }}
					</div>
				</template>
			</div>
		</div>

		<v-expand-transition>
			<expression-group-component
				v-if="!isRuleEmpty && loadingPromotionStoreValues"
				:is-read-only="readonly"
				:query-item.sync="value"
				:operators="operators"
				:tab-restriction="tabRestriction"
				:match-type-values="matchTypeValues()"
				:attributes-values="attributes"
				:event-type-id="eventTypeId"
				:is-modify="isModify"
				:modify-values="modifyValues"
				:details-fields-name="detailsFieldsName"
				is-first
				class="my-3 pt-3"
				@input="expressionGroupInputHandle"
			/>
		</v-expand-transition>
	</div>
</template>
<script>
import ExpressionGroupComponent from './ExpressionGroupComponent';
import {
	PROMOTION_COMMON_CONSTANTS,
	OPERATOR,
	ATTRIBUTES,
} from '@/utils/mixins/enums/tmo/promotion';
import { mapGetters } from 'vuex';
import { v4 as uuidv4 } from 'uuid';
import { isEmpty } from 'lodash';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { FIELD_TYPE } from '@/utils/mixins/enums/tmo/constants';
import Formatters from '@/utils/Formatters';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';

export default {
	name: 'ExpressionComponent',
	components: {
		ExpressionGroupComponent,
	},
	props: {
		value: {
			type: Object,
			default: () => ({}),
		},
		isModify: {
			type: Boolean,
			default: false,
		},
		tabRestriction: {
			type: String,
		},
		disabled: Boolean,
		readonly: {
			type: Boolean,
			default: false,
		},
		disabledMessage: String,
		operators: {
			type: Array,
			default: () => ['AND', 'OR'],
		},
		chargeTypeMode: Boolean,
		eventTypeId: {
			type: [String, Number],
			default: PROMOTION_COMMON_CONSTANTS.ELIGIBILITY,
		},
		detailsFieldsName: {
			type: String,
		},
	},
	data: () => ({
		expression: [],
		key: null,
		modifyValues: { prices: [], offerings: [], brands: [] },
		attributes: [],
	}),
	computed: {
		...mapGetters('promotion', ['getEligibilityAttributes', 'getMatchTypes']),
		loadingPromotionStoreValues() {
			return !isEmpty(this.matchTypeValues()) && !isEmpty(this.attributes);
		},
		isRuleEmpty() {
			return this.readonly ? isEmpty(this.value) : false;
		},
		...mapGetters('changeRequest', ['getCurrentPartner', 'getChangeSetPayloadByAction']),
		...mapGetters('offerings', ['getOfferings']),
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
	},
	watch: {
		value: {
			deep: true,
			immediate: true,
			handler(value) {
				if (!value || isEmpty(value)) {
					this.expression = [];
					return;
				}
				if (this.getCurrentPartner) {
					this.fetch();
				}
				this.$emit('expressionInvalid', this.isQueryInvalid(value));
				this.expression = this.resolveQuery(value);
			},
		},
		eventTypeId: {
			handler() {
				this.fetchAttributes();
			},
		},
	},
	mounted() {
		this.fetchAttributes();
	},
	methods: {
		fetchAttributes() {
			if (!this.eventTypeId || isEmpty(this.eventTypeId)) {
				return;
			}

			if (!this.chargeTypeMode) {
				this.attributes = this.getEligibilityAttributes;
				return;
			}

			if (
				this.eventTypeId === 'ALL' ||
				parseInt(this.eventTypeId) === 0 ||
				this.eventTypeId === null
			) {
				RepositoryFactory.get('repoPromotion')
					.getChargeTypeAttributes()
					.then(({ data }) => {
						this.attributes = data;
					});
				return;
			}

			RepositoryFactory.get('repoPromotion')
				.getAttributesByChargeType(this.eventTypeId)
				.then(({ data }) => {
					if (this.isITAPartner && this.eventTypeId == 46) {
						data = data?.filter((item) => item.name !== 'PricePlan');
					}
					this.attributes = data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		matchTypeValues() {
			return this.getMatchTypes;
		},
		getMatchTypeById(id) {
			return this.getMatchTypes.find((item) => item.id === id.toString())?.name.toUpperCase();
		},
		getAttributeById(id) {
			return this.attributes.find((item) => item.id === id.toString())?.name;
		},
		getOperatorName(query) {
			if (query.operator) {
				return query.operator;
			} else {
				return Object.keys(OPERATOR).find((key) => OPERATOR[key] == query?.filterTypeId) || '';
			}
		},
		fetch() {
			RepositoryFactory.get('repoPricePlans')
				.list({ parentId: this.getCurrentPartner?.id })
				.then(({ data: pricePlans }) => {
					this.modifyValues.prices =
						pricePlans.map((el) => {
							return {
								id: el.ratingAccountTariffID?.toString(),
								name: el.name,
							};
						}) ?? [];
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
			this.modifyValues.offerings =
				this.getOfferings?.map((el) => {
					return {
						id: el.id,
						name: el.name,
					};
				}) ?? [];
			this.modifyValues.brands =
				this.getCurrentPartner?.brand?.map((el) => {
					return {
						id: el,
						name: el,
					};
				}) ?? [];
		},
		expressionGroupInputHandle() {
			this.key = uuidv4();
			this.$set(this.value, 'key', uuidv4());
			this.$emit('expressionInvalid', this.isQueryInvalid(this.value));
		},

		isQueryInvalid(query, isFirstLevel = true) {
			let filters = query.filters;
			if (!filters) {
				return false;
			}

			for (let i = 0; i < filters.length; i++) {
				let child = filters[i];
				if (
					child &&
					child.type === 'rule' &&
					(!child.matchValue || !child.matchTypeId || !child.attributeId)
				) {
					return true;
				}
				if (!isFirstLevel && child && child.type === 'group' && child.filters.length < 2) {
					return true;
				}
				if (child && child.type === 'group') {
					return this.isQueryInvalid(child, false);
				}
			}
			return false;
		},
		resolveQuery(query) {
			let result = [];
			let queryOperator = this.getOperatorName(query);
			let filters = query.filters;
			if (!filters || !filters.length) {
				return result;
			}
			for (let i = 0; i < filters.length - 1; i++) {
				let child = filters[i];
				if (child && (child.type === 'rule' || !child.filters) && child.matchValue) {
					result.push({
						condition: child.matchValue,
						attribute: child.attributeId,
						matchType: child.matchTypeId,
						operator: queryOperator,
						rule: true,
					});
				} else if (child && (child.type === 'group' || child.filters)) {
					let childResult = this.resolveQuery(child);
					if (childResult && childResult.length) {
						result.push({
							groupStart: true,
						});
						result.push(...childResult);
						result.push({
							groupEnd: true,
							operator: queryOperator,
						});
					}
				}
			}
			let child = filters[filters.length - 1];
			if (child && (child.type === 'rule' || !child.filters) && child.matchValue) {
				result.push({
					condition: child.matchValue,
					attribute: child.attributeId,
					matchType: child.matchTypeId,
					rule: true,
				});
			} else if (child && (child.type === 'group' || child.filters)) {
				let childResult = this.resolveQuery(child);
				if (childResult && childResult.length) {
					result.push({
						groupStart: true,
					});
					result.push(...childResult);
					result.push({
						groupEnd: true,
					});
				}
			}

			// need to modify date condition, according to TMONEXTG-178861
			return result.map((filterItem) => {
				const isDateCondition =
					filterItem.attribute &&
					ATTRIBUTES.find((attribute) => attribute.id === filterItem.attribute?.toString())?.[
						'fieldType'
					] === FIELD_TYPE.dateInput;
				const conditionName = filterItem.condition?.name;
				const conditionId = filterItem.condition?.id;

				// because of moment and date-picker behavior conditionId and conditionName should have the same value,
				// and conditionId should be in 'yyyy-MM-DD' format
				if (isDateCondition && conditionName && conditionId) {
					const convertedConditionName = this.$moment(conditionId, Formatters.DATE_FORMAT).format(
						Formatters.DATE_FORMAT_VIEWONLY
					);

					return { ...filterItem, condition: { id: conditionId, name: convertedConditionName } };
				}

				return filterItem;
			});
		},
	},
};
</script>
