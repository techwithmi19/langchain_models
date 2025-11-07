<template>
	<div>
		<entity-tree-data-table
			:headers-override="headers"
			:entities="entities"
			:inject-actions="false"
			@refreshTreeTableData="$emit('refresh')"
		>
			<template v-slot:item.name="{ entity, header }">
				<template v-if="entity.type === 'PromotionPattern'">
					<entity-value-render :definition="header" :entity="entity.promo" />
				</template>
			</template>

			<template v-slot:item.eligibilityConditionId="{ entity, header }">
				<template
					v-if="
						['ProdOfferingPriceChargePlan', 'ProdOfferingPriceChargeOneTimePlan'].includes(
							entity.type
						)
					"
				>
					<entity-value-render
						:definition="{
							...header,
							value: 'priceEligibilityConditionId',
							referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
						}"
						:entity="entity"
						fetch-reference
					>
						<template v-slot:appendBottom>
							<span style="font-size: 0.75rem; font-style: italic">
								{{ `(${$t('app.label.PRICE')})` }}
							</span>
						</template>
					</entity-value-render>
				</template>
				<template v-else>
					<entity-value-render :definition="header" :entity="entity" fetch-reference />
				</template>
			</template>

			<template v-slot:item.PromotionPattern.name="{ entity, header }">
				<template
					v-if="entity.type === 'PromotionPattern' && header.value === 'promotionPatternName'"
				>
					{{ entity.name }}
				</template>
			</template>

			<template v-slot:cell="{ entity, header }">
				<template v-if="header.type === 'money' && entity.type === 'PromotionPattern'">
					<entity-value-render
						v-if="header['customAlterationValue']"
						:definition="{
							...header,
							value: header['customAlterationValue'],
						}"
						:entity="entity"
						class="discounted-amount"
					>
						<template v-slot:appendTop="{ entityValue }">
							<template v-if="entityValue !== null && entityValue !== undefined">
								<entity-value-render :definition="header" :entity="entity">
									<template v-slot:appendBottom>
										<div>
											{{ $t('app.label.DISCOUNTED') }}
										</div>
									</template>
								</entity-value-render>
							</template>
							<template v-else>
								<entity-value-render
									:definition="header"
									:entity="entity"
									class="non-discounted-amount"
								/>
							</template>
						</template>
					</entity-value-render>
				</template>
			</template>

			<template v-slot:actions="{ entity }">
				<div v-if="entity.type === 'ProductOffering'">
					<tooltip-button-wrapper message="Add Promotion">
						<entity-secure-button
							icon="mdi-tag-plus-outline"
							icon-size="20"
							permission-type="PromotionPattern"
							@click="handleAddPromoToProductOffering(entity)"
						/>
					</tooltip-button-wrapper>
				</div>
			</template>
		</entity-tree-data-table>

		<entity-dialog
			v-model="addPromoDialog"
			title="Add Promotion to Product Offering"
			@close="handleCloseAddPromoToProductOffering"
		>
			<template v-if="addPromoDialog">
				<price-promotion-view-add-prod-offering-to-promo-component
					:product-offering="tempProductOffering"
					@promotionAdded="handlePromotionAdded"
					@discard="handleCloseAddPromoToProductOffering"
				/>
			</template>
		</entity-dialog>
	</div>
</template>

<script>
import EntityTreeDataTable from '@/components/commons/EntityTreeDataTable';
import EntityValueRender from '@/components/commons/EntityValueRender';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityDialog from '@/components/commons/EntityDialog';
import PricePromotionViewAddProdOfferingToPromoComponent from '@/components/product-offering-price/price-promotion/components/PricePromotionViewAddProdOfferingToPromoComponent';

export default {
	name: 'PricePromotionViewTreeComponent',
	components: {
		PricePromotionViewAddProdOfferingToPromoComponent,
		EntityDialog,
		EntitySecureButton,
		TooltipButtonWrapper,
		EntityValueRender,
		EntityTreeDataTable,
	},
	props: {
		headers: {
			type: Array,
		},
		entities: {
			type: Array,
		},
	},
	data() {
		return {
			addPromoDialog: false,
			tempProductOffering: null,
		};
	},
	deactivated() {
		this.addPromoDialog = false;
		this.tempProductOffering = null;
	},
	methods: {
		handleAddPromoToProductOffering(event) {
			this.tempProductOffering = event;
			this.addPromoDialog = true;
		},
		handleCloseAddPromoToProductOffering() {
			this.addPromoDialog = false;
			this.tempProductOffering = null;
		},
		handlePromotionAdded() {
			this.handleCloseAddPromoToProductOffering();
			this.$emit('refresh');
		},
	},
};
</script>

<style scoped>
.discounted-amount {
	font-style: italic;
	font-weight: 700;
	color: darkgreen;
}

.non-discounted-amount {
	font-style: normal;
	font-weight: normal;
	color: rgba(0, 0, 0, 0.87);
}
</style>
