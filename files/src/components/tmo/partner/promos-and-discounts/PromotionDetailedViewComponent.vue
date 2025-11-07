<template>
	<v-container v-if="!loadingPromotionDetails" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="promotionDetails" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary" />

					<v-tab>{{ $t('app.tab.tmo.PROMOTION_INFO') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.DISCOUNT_STRUCTURE') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.ELIGIBILITY_RULE') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.CHARGE_TYPE_RULE') }}</v-tab>

					<v-tab-item>
						<v-card class="px-5 py-5">
							<entity-form
								details-fields-name="formViewPromotionInfoConfigurationForm"
								:input-entity="promotionDetails"
								disable-actions
							/>
						</v-card>
					</v-tab-item>
					<v-tab-item>
						<v-card class="px-5 py-5">
							<entity-form
								details-fields-name="formViewDiscountStructureConfigurationForm"
								:input-entity="promotionDetails"
								:dynamic-hide-config="dynamicHideConfig"
								disable-actions
							/>
							<div v-if="promotionDetails?.tierInfo" style="width: 33.3%">
								<entity-data-table
									entity-headers-name="headersTierDiscountSummary"
									:entities="promotionDetails?.tierInfo"
									:auto-inject-actions="false"
									:hide-search-row="true"
									hide-pagination
								/>
							</div>
						</v-card>
					</v-tab-item>
					<v-tab-item>
						<v-card class="px-5 py-5">
							<expression-component
								v-if="promotionDetails.eligibilityRules"
								v-model="eligibilityRules"
								:readonly="true"
								class="my-2 py-3"
							/>
							<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
								{{ $t('app.label.NO_DATA') }}
							</div>
						</v-card>
					</v-tab-item>
					<v-tab-item>
						<v-card class="px-5 py-5">
							<div v-if="promotionDetails.chargeTypeRules">
								<template v-for="(charge, index) in chargeRules">
									<div :key="index" class="py-3">
										<v-row>
											<v-col :cols="4">
												<div class="d-flex body-2 mr-1 px-2">
													<span class="font-weight-bold d-flex">
														{{ `${$t('app.label.CHARGE_TYPE')}` }}
														<entity-form-field-hint
															class="mr-4"
															:formField="{
																tooltipMessageCode: 'formPromotionInfo.chargeType',
															}"
														/>
													</span>
													<span>
														{{ chargeTypeById(charge.chargeType) }}
													</span>
												</div>
											</v-col>
										</v-row>
										<expression-component
											v-model="charge.query"
											:charge-type-mode="true"
											:event-type-id="charge.chargeType?.toString()"
											:readonly="true"
											class="my-2 py-3"
										/>
										<v-divider v-if="index < chargeRules?.length - 1" />
									</div>
								</template>
							</div>
							<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
								{{ $t('app.label.NO_DATA') }}
							</div>
						</v-card>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<tmo-loader v-else :loading="loadingPromotionDetails" bigger />
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader.vue';
import { ChargeType } from '@/components/tmo/change-requests/wizard/change-request-promos-and-discounts/promos-and-discounts-wizard-steps/models/chargeType.model';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { cloneDeep, isEmpty } from 'lodash-es';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import ExpressionComponent from '@/components/business-rule/business-policy-rule/components/expression-group/ExpressionComponent.vue';
import { SimpleObject } from '@/models/SimpleObject.model';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint.vue';

@Component({
	components: {
		EntityDetailsViewHeader,
		EntityForm,
		EntityReferenceFieldAutocomplete,
		EntityDataTable,
		ExpressionComponent,
		TmoLoader,
		EntityFormFieldHint,
	},
})
export default class PromotionDetailedViewComponent extends Vue {
	@Prop({ type: String })
	public readonly promotionId!: any;

	@Prop({ type: String })
	public readonly partnerId!: any;

	public chargeTypeValues: ChargeType[] = [];

	get dynamicHideConfig(): any {
		return {
			percentage: () => !Object.hasOwn(this.promotionDetails, 'flatRateAmount'),
			flatRateAmount: () => !Object.hasOwn(this.promotionDetails, 'percentage'),
		};
	}

	public chargeTypeById(id): string | undefined {
		return parseInt(id) === 0
			? 'ALL'
			: this.chargeTypeValues.find((item) => item.id === id.toString())?.name;
	}

	//TODO create model
	public promotionDetails = {};
	public eligibilityRules = [];
	public chargeRules: any = [];
	public loadingPromotionDetails = false;

	private allAttributes: Array<SimpleObject> = [];

	created() {
		this.fetchChargeType();
		this.setStoreValues();
		this.initPromotionDetailsConfiguration();
	}

	public async initPromotionDetailsConfiguration(): Promise<void> {
		try {
			this.loadingPromotionDetails = true;
			this.promotionDetails = await this.fetchPromotionDetails();
			this.eligibilityRules = !isEmpty(this.promotionDetails?.eligibilityRules)
				? { filters: [this.promotionDetails?.eligibilityRules[0]] }
				: {};
			if (!isEmpty(this.promotionDetails.chargeTypeRules)) {
				const expressionHasOnlyOneCondition = isEmpty(
					this.promotionDetails.chargeTypeRules[0]?.filters
				);
				const promotionHasOnlyOneCharge =
					parseInt(this.promotionDetails.chargeTypeRules[0].eventTypeId) > 0;
				const promotionHasOnlyAllCharge =
					parseInt(this.promotionDetails.chargeTypeRules[0].eventTypeId) === 0 &&
					(isEmpty(this.promotionDetails.chargeTypeRules[0]?.filters) ||
						!this.promotionDetails.chargeTypeRules[0]?.filters[0].eventTypeId);

				if (
					expressionHasOnlyOneCondition ||
					promotionHasOnlyOneCharge ||
					promotionHasOnlyAllCharge
				) {
					this.chargeRules.push({
						query: { filters: [this.promotionDetails.chargeTypeRules[0]] },
						chargeType: this.promotionDetails.chargeTypeRules[0].eventTypeId ?? 'ALL',
					});
				} else {
					this.promotionDetails.chargeTypeRules[0]?.filters?.forEach((charge) => {
						this.chargeRules.push({
							query: { filters: [cloneDeep(charge)] },
							chargeType: charge.eventTypeId ?? 'ALL',
						});
					});
				}
			}
			this.fetchAllAttributes();
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	//TODO add model
	public async fetchPromotionDetails(): Promise<any> {
		try {
			const { data } = await RepositoryFactory.get('repoWholesalePrice').getDetailedInfo(
				this.partnerId,
				this.promotionId
			);
			if (
				data[0]?.chargeTypeRules?.length &&
				!data[0]?.chargeTypeRules[0]?.hasOwnProperty('eventTypeId')
			) {
				data[0].chargeTypeRules[0].eventTypeId = 0;
			}
			//TODO evaluate if we can change the name of the repo without affecting more parts of the system
			// let formattedData = data[0];

			let formattedData = data[0];
			formattedData.discountPeriodType =
				data[0].discountPeriodType == '1'
					? { id: 'Duration Based', name: 'Duration Based' }
					: { id: 'Calendar Based', name: 'Calendar Based' };
			formattedData.promotionDefaultOffering = 'Yes';
			formattedData.name = data[0].promotionName;
			formattedData.priceAlterationType =
				data[0].tieredPromotionFlag == 'N' ? 'Standard Discounting' : 'Tiered Discounting';
			formattedData.tierInfo = data[0]?.tierPricing ? this.formatTiers(data[0]?.tierPricing) : null;

			this.loadingPromotionDetails = false;

			return formattedData;
		} catch (e) {
			EventBus.$emit('global-error', e);
			return [];
		}
	}

	formatTiers(unformattedTier: any): any {
		return unformattedTier.map((tier) => ({
			name: `Tier ${tier.tierInteger}`,
			volumeRange: `${tier.from} - ${tier.to}`,
			discount: tier.amount,
		}));
	}

	async fetchAllAttributes(): Promise<void> {
		const { data } = await RepositoryFactory.get('repoAttribute').fetchAttributes();

		this.allAttributes = data;
		this.promotionDetails.tierAttribute = this.allAttributes.find(
			(attribute) => attribute.id === this.promotionDetails.tierAttributeId
		);
	}
	setStoreValues() {
		this.$store.dispatch('promotion/fetchPromotion');
	}
	async fetchChargeType(): Promise<void> {
		try {
			const { data: chargeTypes }: { data: ChargeType[] } = await RepositoryFactory.get(
				'repoPromotion'
			).getChargeTypes();
			this.chargeTypeValues = chargeTypes;
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}
}
</script>

<style scoped></style>
