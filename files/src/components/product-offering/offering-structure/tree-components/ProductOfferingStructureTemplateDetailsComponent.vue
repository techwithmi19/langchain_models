<template>
	<div>
		<template v-if="computedTemplate">
			<entity-router-link :entity="computedTemplate" class="py-1" />
			<div class="d-flex flex-row flex-wrap">
				<v-chip v-if="computedTemplate['isOneTimeOffering']" small class="chip-with-margin">
					{{ $t('app.label.OTS') }}
				</v-chip>
				<v-chip v-if="computedTemplate['isProductWithSaleType']" small class="chip-with-margin">
					{{ $t('app.label.WITH_SALE_TYPE') }}
				</v-chip>
			</div>
		</template>
	</div>
</template>

<script>
import EntityRouterLink from '@/components/commons/EntityRouterLink';
export default {
	name: 'ProductOfferingStructureTemplateDetailsComponent',
	components: { EntityRouterLink },
	props: {
		entity: {
			type: Object,
		},
	},
	computed: {
		computedTemplate() {
			return this.entity?.['originalEntity']?.['productOfferingTemplate'];
		},
	},
};
</script>

<style scoped></style>
