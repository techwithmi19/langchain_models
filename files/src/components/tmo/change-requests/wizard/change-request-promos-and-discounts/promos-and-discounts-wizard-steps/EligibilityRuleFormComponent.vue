<template>
	<div v-if="!isItaPartner">
		<expression-component
			:readonly="canModifyRule"
			v-model="query"
			:is-modify="isModifyPartner"
			:tab-restriction="TAB_RESTRICTION_ELIGIBILITY"
			details-fields-name="formEligibilityRule"
			class="my-2 py-3"
		/>
	</div>
	<div v-else>
		<entity-banner
			class="mb-2"
			:banner-text="$t(`app.label.ELIGIBILITY_RULE_ITA_PARTNER`)"
			:icon="globalIcons.result.alert"
			banner-width="100%"
		>
		</entity-banner>
	</div>
</template>

<script lang="ts">
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import ExpressionComponent from '@/components/business-rule/business-policy-rule/components/expression-group/ExpressionComponent.vue';
import { namespace } from 'vuex-class';
import { cloneDeep, isEmpty } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { PROMOTION_STATUS } from '@/utils/mixins/enums/tmo/promotion';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const changeRequest = namespace('changeRequest');

@Component({
	components: { ExpressionComponent, EntityBanner },
})
export default class EligibilityRuleFormComponent extends Vue {
	public query: any = {};
	public TAB_RESTRICTION_ELIGIBILITY: string = TAB_RESTRICTION_KEYS.ELIGIBILITY_RULE;

	@Prop()
	public readonly promotion: any;

	@Prop()
	public readonly partner: any;

	@Prop()
	public readonly step: number | undefined;

	@changeRequest.Getter
	public getPromotionId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public isModifyPromotion!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	get isModifyPartner(): boolean {
		return !isEmpty(this.partner);
	}

	get canModifyRule(): boolean {
		if (this.isModifyPromotion) {
			return this.promotion?.promotionStatus?.id == PROMOTION_STATUS.ACTIVE;
		}
		return false;
	}

	get isItaPartner(): any {
		const partnerInfo: any = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		return partnerInfo?.itaPartner || this.partner?.itaPartner;
	}

	get promotionChangeSetById(): any {
		return this.getChangeSetPayloadByActionAndId(
			this.getPromotionId,
			WIZARD_ACTIONS.UPSERT_PROMOTION
		);
	}

	@Watch('promotion')
	getExistingPromotion(newPromotionValue) {
		if (
			newPromotionValue?.eligibilityRules &&
			!this.promotionChangeSetById?.hasOwnProperty('eligibilityRules')
		) {
			this.query = { filters: [cloneDeep(newPromotionValue.eligibilityRules[0])] };
		}
	}

	@Watch('step')
	onStepChanged(nextStep, prevStep) {
		if (nextStep === 4 || prevStep === 4) {
			this.updateChangeSet();
		}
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

	public updateChangeSet(): void {
		if (this.promotion) {
			if (isEmpty(this.query?.filters) && isEmpty(this.promotion?.eligibilityRules)) {
				return;
			}

			const currentQuery = this.stringifyQuery(this.query.filters?.[0] ?? {});
			const existingQuery = this.stringifyQuery(this.promotion.eligibilityRules?.[0] ?? {});

			if (currentQuery === existingQuery) {
				return;
			}
		}

		let payload = cloneDeep({
			...this.promotionChangeSetById,
			promotionName: this.promotion?.promotionName,
			eligibilityRules: isEmpty(this.query.filters)
				? null
				: this.generateFilterPayload(this.query.filters),
		});

		payload.action = this.isModifyPartner && this.promotion ? 'Modify' : 'Add';

		if (!isEmpty(this.promotionChangeSetById)) {
			this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_PROMOTION,
				payload,
			});
		} else {
			payload = {
				id: this.getPromotionId,
				...payload,
			};
			this.$store.dispatch('changeRequest/addToChangeSet', {
				action: WIZARD_ACTIONS.UPSERT_PROMOTION,
				payload,
			});
		}
	}

	mounted() {
		const eligibilityRules = this.promotionChangeSetById?.eligibilityRules;
		if (!isEmpty(eligibilityRules)) {
			if (!eligibilityRules?.filters?.length) {
				this.query = {
					filters: [{ operator: 'OR', type: 'group', filters: [cloneDeep(eligibilityRules)] }],
				};
			} else {
				this.query = { filters: [cloneDeep(eligibilityRules)] };
			}
		}
	}
}
</script>

<style scoped></style>
