<template>
	<div class="d-flex flex-row">
		<div v-if="!isReadOnly" class="d-flex flex-column justify-start">
			<div
				:class="
					isFirst
						? 'd-flex flex-row align-center pl-2 body-2'
						: 'd-flex flex-row align-center pl-2 body-2 button-group'
				"
				:style="'height:' + computedButtonHeight + 'px; margin-top:' + computedButtonMargin + 'px'"
			>
				<v-menu bottom nudge-bottom="35">
					<template v-slot:activator="{ on }">
						<template v-if="!isFirst">
							<v-btn-toggle v-model="queryItem.operator" class="toggle-group">
								<v-btn
									class="toggle-btn"
									value="OR"
									:disabled="
										!isUserAllowedToClickButton(getAddBtnType, null, tabRestriction) || isReadOnly
									"
									@click="changeGroupOperator('OR')"
									>Or</v-btn
								>
								<v-btn
									class="toggle-btn"
									value="AND"
									:disabled="
										!isUserAllowedToClickButton(getAddBtnType, null, tabRestriction) || isReadOnly
									"
									@click="changeGroupOperator('AND')"
									>And</v-btn
								>
							</v-btn-toggle>
							<div class="justify-center">
								<div
									class="group-line-filler"
									:style="'height:' + computedGroupExtraLineHeight + 'px'"
									v-if="!isFirst && computedChildrenGroup.length > 0"
								></div>
								<v-btn
									tile
									:disabled="
										!isUserAllowedToClickButton(getAddBtnType, null, tabRestriction) ||
										isReadOnly ||
										disableConfigBtn
									"
									class="elevation-1 add-btn-internal"
									v-on="on"
								>
									<v-icon>{{ globalIcons.actions.add }}</v-icon>
								</v-btn>
								<div
									class="group-line-start"
									:style="'height:' + computedGroupExtraLineHeight + 'px'"
									v-if="!isFirst && computedChildrenGroup.length > 0"
								></div>
							</div>
						</template>
						<template v-else>
							<v-btn
								tile
								:disabled="
									!isUserAllowedToClickButton(getAddBtnType, null, tabRestriction) ||
									computedChildrenLength > 0 ||
									isReadOnly ||
									disableConfigBtn
								"
								:class="computedChildrenLength > 0 ? 'd-none' : 'add-btn'"
								@click="addGroup('OR')"
							>
								<v-icon>{{ globalIcons.actions.add }}</v-icon>
							</v-btn>
						</template>
					</template>
					<v-list v-if="!isReadOnly">
						<v-list-item :disabled="computedMainGroupButtonDisabled" @click="addGroup('OR')">
							{{ $t('app.label.ADD_AND_OR_GROUP') }}
						</v-list-item>
						<v-list-item :disabled="computedMainGroupButtonDisabled" @click="addRule">
							{{ $t('app.label.ADD_CONDITION') }}
						</v-list-item>
					</v-list>
				</v-menu>
				<div
					class="ml-2 dash"
					v-if="computedChildrenRule.length > 1"
					:style="'height: ' + computedDashHeight + 'px, margin-top: ' + computedDashHeight + 'px'"
				></div>
			</div>
			<template v-if="!isFirst && computedChildrenGroup.length > 0">
				<div
					class="d-flex flex-row group-line"
					:style="'padding-top:' + computedGroupLineHeight(i) + 'px'"
					v-for="(group, i) in computedChildrenGroup"
					v-bind:key="i"
				></div>
			</template>
		</div>

		<div v-else-if="queryItem.operator" class="d-flex flex-column justify-start">
			<div
				class="d-flex flex-row align-center pl-2 body-2 button-group"
				:style="
					'height:' +
					computedOperatorHeight +
					'px; margin-top:' +
					computedOperatorMargin +
					'px; margin-bottom:' +
					computedOperatorMargin +
					'px;'
				"
			>
				<div class="py-1 pr-2">
					<span class="font-weight-bold primary--text">{{ queryItem.operator }}</span>
				</div>
				<div class="dash"></div>
			</div>
			<div v-if="!isFirst">
				<div
					class="d-flex flex-row ml-auto ldashBox"
					:style="'top: -' + computedLDashNegativeTop + 'px;'"
					v-for="(group, i) in computedChildrenGroup"
					:key="i"
				>
					<div class="Ldash" :style="'height:' + computedLDashHeight + 'px;'"></div>
				</div>
			</div>
		</div>

		<div class="d-flex flex-column px-0">
			<template v-for="(child, i) in queryItem.filters">
				<expression-group-component
					v-if="child.type === 'group' || child.filters"
					:key="`group-${i}`"
					:query-item.sync="child"
					:operators="operators"
					:actions="i !== queryItem.filters.length - 1"
					:is-read-only="isReadOnly"
					:is-modify="isModify"
					:attributes-values="attributesValues"
					:match-type-values="matchTypeValues"
					:modify-values="modifyValues"
					:details-fields-name="detailsFieldsName"
					:event-type-id="eventTypeId"
					:tab-restriction="tabRestriction"
					@deleteGroup="deleteItem(i)"
					@input="handleGroupComponentInput"
				/>
				<expression-item-component
					v-else-if="child.type === 'rule' || !child.filters"
					:key="`item-${i}`"
					:rule="child"
					:operator="getOperatorName(queryItem)"
					:is-modify="isModify"
					:actions="i !== queryItem.filters.length - 1"
					:is-read-only="isReadOnly"
					:modify-values="modifyValues"
					:attributes-values="attributesValues"
					:match-type-values="matchTypeValues"
					:show-dash="computedChildrenRule.length > 1"
					:details-fields-name="detailsFieldsName"
					:tab-restriction="tabRestriction"
					@deleteItem="deleteItem(i)"
					@input="handleItemComponentInput(i, $event)"
					@disable-config="disableConfig"
				/>
			</template>
		</div>
	</div>
</template>
<script>
import ExpressionItemComponent from './ExpressionItemComponent';
import { mapGetters } from 'vuex';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { EXPRESSION_COMPONENT_FORM_TYPE } from '@/utils/mixins/enums/tmo/common-constants';
import { OPERATOR, PROMOTION_COMMON_CONSTANTS } from '@/utils/mixins/enums/tmo/promotion';

export default {
	name: 'ExpressionGroupComponent',
	components: {
		ExpressionItemComponent,
	},
	props: {
		queryItem: {
			type: Object,
			required: true,
		},
		isModify: {
			type: Boolean,
			default: false,
		},
		modifyValues: {
			type: Object,
			required: true,
		},
		tabRestriction: {
			type: String,
		},
		operators: {
			type: Array,
			required: true,
		},
		actions: {
			type: Boolean,
		},
		isFirst: {
			type: Boolean,
			default: false,
		},
		isReadOnly: {
			type: Boolean,
			default: false,
		},
		attributesValues: {
			type: Array,
			required: true,
		},
		matchTypeValues: {
			type: Array,
			required: true,
		},
		eventTypeId: {
			type: String,
		},
		detailsFieldsName: {
			type: String,
		},
	},
	computed: {
		...mapGetters('permission', ['isUserAllowedToChangeField', 'isUserAllowedToClickButton']),
		computedMainGroupButtonDisabled() {
			return (this.isFirst && this.queryItem?.filters?.length) || this.isReadOnly ? true : false;
		},
		computedChildrenLength() {
			return this.queryItem?.filters?.length || 0;
		},
		computedChildrenItem() {
			return this.queryItem?.filters?.filter((filter) => filter.type === 'rule' || !filter.filters);
		},
		computedOperatorHeight() {
			let groupRuleMultiplier = 0;

			if (this.isFirst) {
				this.computedChildrenGroup.forEach((group) =>
					group.filters.forEach((filter) =>
						filter.type === 'rule' ? (groupRuleMultiplier += 0.5) : groupRuleMultiplier++
					)
				);
				return (
					this.defaultReadOnlyItemHeight *
						(this.computedChildrenItem?.length + groupRuleMultiplier) -
					(groupRuleMultiplier === 0 ? this.defaultReadOnlyItemHeight : 0) -
					(this.computedChildrenItem?.length % 2 ? 1 : 0)
				);
			}
			return (
				this.defaultReadOnlyItemHeight * (this.computedChildrenItem?.length + groupRuleMultiplier) -
				this.defaultReadOnlyItemHeight -
				(this.computedChildrenItem?.length % 2 ? 1 : 0)
			);
		},
		computedOperatorMargin() {
			if (this.computedChildrenItem?.length) {
				return Math.floor(this.defaultReadOnlyItemHeight / 2);
			} else {
				return Math.floor(this.defaultReadOnlyItemHeight);
			}
		},
		computedDashHeight() {
			return (this.defaultItemHeight * this.computedChildrenRule?.length) / 2 ?? 0;
		},
		computedLDashHeight() {
			return (
				this.defaultReadOnlyItemHeight * 1.7 +
				this.computedOperatorMargin * (this.computedChildrenItem?.length - 2)
			);
		},
		computedLDashNegativeTop() {
			return (
				this.computedOperatorMargin * 1.45 +
				this.computedOperatorMargin * (this.computedChildrenItem?.length - 2)
			);
		},
		computedChildrenGroup() {
			return (
				this.queryItem?.filters?.filter((filter) => filter.type === 'group' || filter.filters) ?? 0
			);
		},
		computedChildrenRule() {
			return (
				this.queryItem?.filters?.filter((filter) => filter.type === 'rule' || !filter.filters) ?? 0
			);
		},
		computedButtonHeight() {
			return (
				this.defaultItemHeight * this.computedChildrenRule?.length - this.defaultItemHeight ?? 0
			);
		},
		computedButtonMargin() {
			return this.isFirst ? 0 : this.defaultItemHeight / 2;
		},
		computedGroupExtraLineHeight() {
			if (this.computedChildrenRule.length === 0 && this.computedChildrenGroup === 1) return 0;
			return (this.computedButtonHeight - 52) / 2;
		},
		computedLinesPerChildGroup() {
			return this.computedChildrenGroup.map((group) => this.recursiveChildLineSum(group.filters));
		},
		computedRulesPerChildGroup() {
			return this.computedChildrenGroup.map(
				(group) => group.filters.filter((f) => f.type === 'rule').length
			);
		},
		getAddBtnType() {
			switch (this.detailsFieldsName) {
				case EXPRESSION_COMPONENT_FORM_TYPE.ELIGIBILITY_RULE:
					return PERMISSION_KEYS_ENUM.ADD_ELIGIBILITY_CONDITION;
				case EXPRESSION_COMPONENT_FORM_TYPE.CHARGE_TYPE:
					return PERMISSION_KEYS_ENUM.ADD_CHARGE_TYPE_CONDITION;
			}
			return '';
		},
	},
	watch: {
		queryItem: {
			deep: true,
			immediate: true,
			handler(value) {
				if (!value) {
					return;
				}
				if (!value.operator && value.filterTypeId) {
					Object.assign(value, {
						operator: value.filterTypeId == '4' ? this.operators[0] : this.operators[1],
					});
				}
			},
		},
		eventTypeId: {
			handler(value) {
				if (!this.queryItem.filters) {
					return;
				}

				const filters = this.queryItem.filters.map((filter) => {
					filter.eventTypeId = value === this.ALL_EVENTS ? null : value;
					return filter;
				});

				this.$set(this.queryItem, 'filters', filters);
			},
		},
	},
	data() {
		return {
			ALL_EVENTS: 'ALL',
			defaultReadOnlyItemHeight: 59,
			defaultItemHeight: 116,
			disableConfigBtn: false,
		};
	},
	methods: {
		getOperatorName(query) {
			if (query.operator) {
				return query.operator;
			} else {
				return Object.keys(OPERATOR).find((key) => OPERATOR[key] == query?.filterTypeId) || '';
			}
		},
		addRule() {
			if (!this.queryItem.filters) {
				this.$set(this.queryItem, 'filters', []);
			}

			const rule = {
				matchValue: null,
				filterTypeId: OPERATOR.STANDARD,
				type: 'rule',
				eventTypeId: this.eventTypeId === this.ALL_EVENTS ? null : this.eventTypeId,
			};

			this.queryItem.filters.push(rule);
		},
		addGroup(groupOperator) {
			if (!this.queryItem.filters) {
				this.$set(this.queryItem, 'filters', []);
			}
			let group = {
				type: 'group',
				operator: groupOperator,
				filterTypeId: OPERATOR[groupOperator],
				eventTypeId: this.eventTypeId === this.ALL_EVENTS ? null : this.eventTypeId,
				filters: [
					{
						matchValue: null,
						filterTypeId: OPERATOR.STANDARD,
						type: 'rule',
						eventTypeId: this.eventTypeId === this.ALL_EVENTS ? null : this.eventTypeId,
					},
				],
			};
			this.queryItem.filters.push(group);
		},
		changeGroupOperator(operator) {
			this.$set(this.queryItem, 'filterTypeId', OPERATOR[operator]);
		},
		deleteItem(index) {
			this.queryItem.filters.splice(index, 1);
			if (!this.queryItem.filters?.length) {
				this.deleteGroup();
			}
		},
		deleteGroup() {
			this.$emit('deleteGroup');
		},
		handleItemComponentInput(i, event) {
			this.queryItem.filters[i] = event;
			this.$emit('input', this.queryItem);
		},
		handleGroupComponentInput() {
			this.$emit('input');
		},
		computedGroupLineHeight(index) {
			const ruleQtyInCurrentGroup = this.computedChildrenGroup[index]?.filters?.filter(
				(filter) => filter.type === 'rule'
			)?.length;
			const ruleQtyInCurrentGroupMulti = ruleQtyInCurrentGroup / 2 + 0.5;

			const ruleQtyInPreviousGroup = index === 0 ? 0 : this.computedRulesPerChildGroup[index - 1];
			const ruleQtyInPreviousGroupMulti =
				ruleQtyInPreviousGroup === 0 ? 0 : ruleQtyInPreviousGroup / 2 - 0.5;

			const additionalLinesInPreviousGroup =
				index === 0 ? 0 : this.computedLinesPerChildGroup[index - 1] - ruleQtyInPreviousGroup;

			let finalMultiplication =
				ruleQtyInCurrentGroupMulti + ruleQtyInPreviousGroupMulti + additionalLinesInPreviousGroup;

			if (this.computedChildrenRule.length === 0 && index === 0) {
				finalMultiplication--;
			}

			return this.defaultItemHeight * finalMultiplication ?? 0;
		},
		recursiveChildLineSum(child) {
			let childSum = 0;
			child.forEach((filter) => {
				if (filter.filters) {
					childSum += this.recursiveChildLineSum(filter.filters);
				} else {
					childSum++;
				}
			});

			return childSum;
		},
		disableConfig(event) {
			this.disableConfigBtn = event;
		},
	},
};
</script>

<style scoped lang="scss">
@import '~@/assets/styles/common/colors.scss';
.add-btn {
	padding: 0 !important;
	height: 38px !important;
	min-width: 38px !important;
}
.add-btn-internal {
	padding: 0 !important;
	min-width: 52px !important;
	height: 52px !important;
}
.toggle-group {
	margin-right: 8px;
}
.toggle-btn {
	height: 52px !important;
}
.button-group {
	border-right: solid 1px $periwinkle;
}
.dash {
	width: 5px;
	border-top: 1px solid $periwinkle;
}
.Ldash {
	border-left: 1px solid $periwinkle;
	border-bottom: 1px solid $periwinkle;
	width: 100%;
}

.ldashBox {
	position: relative;
	width: 50%;
}
.group-line {
	border-bottom: 1px solid $periwinkle;
	border-left: 1px solid $periwinkle;
	width: 40px;
	margin-left: 162.23px;
}
.group-line-filler {
	width: 50%;
	margin-left: 50%;
}
.group-line-start {
	width: 50%;
	margin-left: 50%;
	border-left: 1px solid $periwinkle;
}
</style>
