<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header> {{ $t('app.tab.OFFERINGS') }} </v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-name="Product Offering"
					entity-short-name="Product Offering"
					entity-form-config-name="formProductOffering"
					entity-list-config-name="listProductOfferingsToEligibility"
					item-no-edit
					item-no-delete
					hide-creation-button
					:parent-entity-id="eligibility.id"
					parent-entity-id-key="eligibilityConditionId"
					:parent-entity-change-request-id="eligibility.changeRequestId"
					:card-wrapper="false"
					entity-type="temporal"
					:auto-inject-actions="false"
					permission-type="ProductOffering"
					allow-add-sub-entity-to-active-parent
					entity-repository-name="repoProductOffering"
					:additional-filter="selectedProductOfferingFilter"
				>
					<template v-slot:tableHeaderActionsPrepend>
						<tooltip-button-wrapper :message="$t('app.label.FILTER_ACTIVE')">
							<entity-data-table-search-chip
								:icon="globalIcons.label.active"
								:active="productOfferingActive"
								@click="productOfferingActive = !productOfferingActive"
							/>
						</tooltip-button-wrapper>
					</template>
				</entity-list>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>{{ $t('app.tab.PROMOTIONS') }} </v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-name="Promotion"
					entity-short-name="Promotion"
					entity-form-config-name="formPromotion"
					entity-repository-name="repoEligibilityConditionPromotions"
					entity-table-config-name="headersPromotion"
					item-no-edit
					item-no-delete
					hide-creation-button
					:parent-entity="eligibility"
					:parent-entity-id="eligibility.id"
					parent-entity-id-key="eligibilityConditionId"
					:parent-entity-change-request-id="eligibility.changeRequestId"
					:card-wrapper="false"
					entity-type="temporal"
					permission-type="Promotion"
					allow-add-sub-entity-to-active-parent
					:auto-inject-actions="false"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header> {{ $t('app.tab.BUNDLES') }} </v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-name="Bundle"
					entity-short-name="Bundle"
					entity-form-config-name="formSoftBundledOffering"
					entity-list-config-name="listBundlesToEligibility"
					item-no-edit
					item-no-delete
					hide-creation-button
					:card-wrapper="false"
					:auto-inject-actions="false"
					entity-type="immutable"
					permission-type="SoftBundledOffering"
					allow-add-sub-entity-to-active-parent
					:parent-entity-id="eligibility.id"
					parent-entity-id-key="eligibilityConditionId"
					:parent-entity-change-request-id="eligibility.changeRequestId"
					entity-repository-name="repoSoftBundledOffering"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import EntityList from '../../commons/EntityList';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';

export default {
	name: 'EligibilityConditionLinksListsComponent',
	components: {
		TooltipButtonWrapper,
		EntityDataTableSearchChip,
		EntityList,
	},
	props: {
		eligibility: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		panels: [0, 1, 2],
		productOfferingActive: true,
	}),
	computed: {
		computedActiveSwitchLabel() {
			if (this.productOfferingActive) {
				return this.$t('app.label.SHOW_ALL');
			}
			return this.$t('app.label.SHOW_ACTIVE');
		},
		selectedProductOfferingFilter() {
			return this.productOfferingActive ? { isActive: true } : null;
		},
	},
};
</script>

<style scoped></style>
