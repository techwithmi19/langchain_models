<template>
	<div>
		<v-radio-group
			:value="computedExistingQuoteItemOffering"
			@change="handleToggleExclusiveQuoteItem"
		>
			<template v-for="c2o of item['children'][0]['children']">
				<template v-for="offering of c2o['children']">
					<v-radio :key="offering.id" :value="offering.id">
						<template v-slot:label>
							<div class="d-flex flex-column">
								<div>
									<entity-router-link
										:entity="offering['originalEntity']"
										icon
										icon-size="18"
										icon-label
										no-text
										request-navigation-confirmation
									/>
								</div>
								<div v-if="computedExistingQuoteItemOffering === offering.id">
									{{ computedExistingQuoteItem.id }}
								</div>
							</div>
						</template>
					</v-radio>
				</template>
				<v-radio
					v-if="item['children'][0]['originalEntity']['offeringsMinNew'] === 0"
					:key="c2o.id"
					:label="$t('app.label.NOT_SELECTED')"
					:value="-1"
				/>
			</template>
		</v-radio-group>
	</div>
</template>

<script>
import EntityRouterLink from '@/components/commons/EntityRouterLink';
export default {
	name: 'QuoteItemConfigChildRelationsRadio',
	components: { EntityRouterLink },
	props: {
		item: {
			type: Object,
		},
		productOfferingId: {
			type: String,
		},
		quoteItem: {
			type: Object,
		},
		quote: {
			type: Object,
		},
	},
	computed: {
		computedChildQuoteItems() {
			return this.quote?.['quoteItem']?.filter((el) => el.parentQuoteItemId === this.quoteItem.id);
		},
		computedExistingQuoteItemOffering() {
			return this.computedExistingQuoteItem?.productOffering?.id ?? -1;
		},
		computedExistingQuoteItem() {
			let relations = this.item['children'][0]['children'];
			let allOfferings = [];
			for (let c2o of relations) {
				allOfferings.push(...c2o['children']);
			}
			allOfferings = allOfferings.map((el) => el.id);
			let items = this.computedChildQuoteItems?.filter((el) => {
				return allOfferings.includes(el.productOffering.id);
			});
			if (items?.length > 1) {
				return null;
			} else {
				return items[0] ?? null;
			}
		},
	},
	methods: {
		handleToggleExclusiveQuoteItem(targetProductOfferingId) {
			if (this.computedExistingQuoteItem) {
				this.$emit('removeQuoteItem', this.computedExistingQuoteItem.id);
			}

			if (targetProductOfferingId && targetProductOfferingId !== -1) {
				this.$emit('addQuoteItem', { id: targetProductOfferingId });
			}
		},
	},
};
</script>

<style scoped></style>
