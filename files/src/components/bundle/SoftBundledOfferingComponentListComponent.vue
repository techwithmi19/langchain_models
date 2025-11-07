<template>
	<div v-frag>
		<entity-list
			entity-list-config-name="listSoftBundledOfferingComponent"
			permission-type="SoftBundledOfferingComponent"
			render-as-expandable-list
			render-as-expandable-list-no-expand
			:parent-entity-id="softBundledOffering.id"
			parent-entity-id-key="softBundledOfferingId"
			:parent-entity="softBundledOffering"
			:parent-entity-change-request-id="softBundledOffering.changeRequestId"
			:pre-filter-query="`softBundledOfferingId==${softBundledOffering.id}`"
			:card-wrapper="false"
			entity-type="immutable"
			:enable-draft-tabs="false"
		>
			<template v-slot:customPanelHeaderAdditionalDetails="{ entity }">
				<template v-if="entity['productOfferingId']">
					<entity-flat-list-header
						:entity="entity.productOffering[0]"
						headers-name="headersSoftBundledOfferingComponentProductOffering"
						single-column
					/>
				</template>
				<template v-if="entity['productCatalogId']">
					<entity-flat-list-header
						:entity="entity.productCatalog[0]"
						headers-name="headersSoftBundledOfferingComponentProductCatalog"
						single-column
					/>
					<entity-flat-list-header
						:entity="entity['defaultProductOffering'][0]"
						headers-name="headersSoftBundledOfferingComponentDefaultProductOffering"
						single-column
					/>
				</template>
			</template>
		</entity-list>
	</div>
</template>

<script>
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntityList from '@/components/commons/EntityList';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';

export default {
	name: 'SoftBundledOfferingComponentListComponent',
	components: {
		EntityFlatListHeader,
		EntityList,
	},
	mixins: [globalFetchMixin],
	props: {
		softBundledOffering: { type: Object },
		selectionFetchMode: { type: String },
		selectionFetchModeId: { type: String },
	},
	watch: {
		softBundledOffering: {
			handler(value) {
				this.fetch();
			},
			deep: true,
		},
	},
};
</script>

<style scoped></style>
