<template>
	<div v-frag>
		<entity-list
			ref="list"
			entity-form-config-name="formProductOfferingTechnicalCategoryToProductOffering"
			entity-repository-name="repoProdOfferTechCatParentToProdOfferRepository"
			entity-type="temporal"
			permission-type="ProductOfferingTechnicalCategoryToProductOffering"
			:parent-entity-id="techCategory.id"
			:parent-entity-change-request-id="techCategory.changeRequestId"
			parent-entity-id-key="techCategoryId"
			entity-name="Product Offering Link"
			entity-short-name="Product Offering Link"
			entity-type-name="TechnicalCategoryToProductOfferingLink"
			item-no-edit
			create-button-name="Add"
			create-dialog-title-localization-key="app.label.ADD"
			allow-add-sub-entity-to-active-parent
			entity-list-config-name="listTechCategoriesSubOfferings"
			delegate-creation
			@initCreateEntityDelegate="initCategoryReferenceAdding"
		/>

		<entity-dialog
			v-model="categoryReferenceAddingDialog"
			entity-type="ProductOfferingTechnicalCategoryToProductOffering"
			:title="`${$t('app.label.ADD')} ${$t('app.label.PRODUCT_OFFERING_TO_TECH_CATEGORY_LINK')}`"
			@close="discardCategoryReferenceAdding"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<product-offering-link-bulk-adding
					v-if="categoryReferenceAddingDialog"
					:parent-entity-id="techCategory.id"
					:parent-entity-change-request-id="techCategory.changeRequestId"
					entity-type="ProductOffering"
					entity-form-config-name="formProductOfferingTechnicalCategoryToProductOffering"
					entity-repository-name="repoProdOfferTechCatParentToProdOfferRepository"
					permission-type="ProductOfferingTechnicalCategoryToProductOffering"
					parent-entity-id-key="techCategoryId"
					@closePOLinkBulkAddingDialog="discardCategoryReferenceAdding"
					@updateReferences="fetch"
					@update="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>
	</div>
</template>
<script>
import EntityList from '@/components/commons/EntityList';
import EntityDialog from '@/components/commons/EntityDialog';
import ProductOfferingLinkBulkAdding from '@/components/product-offering/ProductOfferingLinkBulkAdding';

export default {
	name: 'ProductOfferingTechnicalCategoryOfferingsListComponent',
	components: {
		EntityList,
		EntityDialog,
		ProductOfferingLinkBulkAdding,
	},
	props: {
		techCategory: {
			type: Object,
			required: true,
		},
	},
	data() {
		return {
			categoryReferenceAddingDialog: false,
		};
	},
	computed: {},
	methods: {
		initCategoryReferenceAdding() {
			this.categoryReferenceAddingDialog = true;
		},
		discardCategoryReferenceAdding() {
			this.categoryReferenceAddingDialog = false;
		},
		fetch() {
			this.$refs?.list?.fetch();
		},
	},
};
</script>
