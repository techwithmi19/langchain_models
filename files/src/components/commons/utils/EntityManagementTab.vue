<template>
	<div style="height: 100% !important" class="px-3 pt-2">
		<v-card elevation="1" style="height: 100%">
			<v-card-title class="d-flex flex-row justify-space-between align-center">
				<div class="font-weight-bold">{{ computedTitle }}</div>
			</v-card-title>
			<v-card-text>
				<component
					:is="component.componentName"
					v-if="component"
					ref="comp"
					:key="component.componentKey"
					v-bind="component.componentProps"
					v-on="component.componentEvents"
				></component>
			</v-card-text>
		</v-card>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import cloneDeep from 'lodash-es/cloneDeep';
import find from 'lodash-es/find';
import set from 'lodash-es/set';

import EntityForm from '@/components/commons/EntityForm';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityTestFormComponent from '@/components/versioning/entity-test/EntityTestFormComponent';
import BusinessRuleWizardComponent from '@/components/business-rule/business-policy-rule/BusinessRuleWizardComponent';
import BusinessRuleConditionCreationWizard from '@/components/business-rule/business-policy-condition/BusinessRuleConditionCreationWizard';
import PriceManagementWizardComponent from '@/components/product-offering-price/wizard-components/PriceManagementWizardComponent';
import EligibilityConditionCreationWizard from '@/components/eligibility/conditions/wizard/EligibilityConditionCreationWizard';
import ProductOfferingPricePlanUnifiedWizard from '@/components/product-offering-price/price-plans/wizards/ProductOfferingPricePlanUnifiedWizard';
import ProductOfferingCreationWizardNew from '@/components/product-offering/ProductOfferingCreationWizardNew';
import ProductOfferingTemplateWizardNewComponent from '@/components/product-offering-template/ProductOfferingTemplateWizardNewComponent';
import { EntityRouteResolver } from '@/utils/TypeRouteList';

export default {
	name: 'EntityManagementTab',
	components: {
		EntityForm,
		EntityDialog,
		EntityTestFormComponent,
		BusinessRuleWizardComponent,
		BusinessRuleConditionCreationWizard,
		PriceManagementWizardComponent,
		EligibilityConditionCreationWizard,
		ProductOfferingCreationWizardNew,
		ProductOfferingTemplateWizardNewComponent,
		ProductOfferingPricePlanUnifiedWizard,
		PricePolicyConditionCreationWizard: () =>
			import(
				'@/components/product-offering-price-supplementary/price-policy-condition/wizard/PricePolicyConditionCreationWizard'
			),
	},
	data() {
		return {
			component: null,
			originalComponent: null,
			tempCreateReference: {
				dialog: false,
			},
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getGlobalSubTabs: 'getGlobalSubTabs',
			getUser: 'getUser',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		computedTitle() {
			if (this.component) {
				let prefix =
					this.component.action === 'create'
						? this.component.createDialogTitleLocalizationKey
							? this.$t(this.component.createDialogTitleLocalizationKey)
							: this.$t('app.label.CREATION')
						: this.component.action === 'edit'
						? this.$t('app.label.EDIT_ACTION')
						: '';
				return `${prefix} ` + this.$t(`app.dynamic.types.full.${this.component.entityType}`);
			} else {
				return '';
			}
		},
	},
	created() {
		this.originalComponent = cloneDeep(
			find(this.getGlobalSubTabs, ['componentKey', this.$route.params.id])
		);
		let component = cloneDeep(find(this.getGlobalSubTabs, ['componentKey', this.$route.params.id]));

		if (component && component.componentEvents) {
			let events = {};
			for (let evt in component.componentEvents) {
				if (this.hasOwnProperty(component.componentEvents[evt])) {
					events[evt] = this[component.componentEvents[evt]];
				}
			}
			component.componentEvents = events;
		}

		if (component.draftData) {
			set(component, 'componentProps.draftData', component.draftData);
		}

		set(component, 'componentProps.action', component.action);
		this.component = component;
	},
	methods: {
		handleComplete(event) {
			if (event.navigateToEntity && event.entity) {
				EventBus.$emit('global-sub-tab-close-without-routing', this.component);
				EntityRouteResolver.navigateToEntity(event.entity);
			} else {
				EventBus.$emit('global-sub-tab-close', this.component);
			}
		},
		handleCancel() {
			EventBus.$emit('global-sub-tab-close', this.component);
		},
	},
};
</script>

<style scoped></style>
