<template>
	<entity-list
		ref="offers"
		entity-type="temporal"
		enable-entity-list
		permission-type="ProductOffering"
		temporal-entity-allow-delete-only-first-version
		:custom-creation-button="true"
		:custom-dynamic-hide-filter-rules="{
			isActive: () => false,
		}"
		:additional-filter="selectedProductCatalogFilter"
		:custom-actions="computedCopyAction"
		custom-draft-tab
		:enable-draft-tabs="false"
	>
		<template v-slot:entityCreationButton>
			<entity-creation-button
				permission-type="ProductOffering"
				content-class="mr-2"
				@click="handleInitCreate"
			/>
		</template>

		<template v-slot:searchPrepend>
			<entity-reference-field-autocomplete
				v-model="selectedProductCatalog"
				:items="productCatalogs"
				:label="$t('app.entity.PRODUCT_CATALOG')"
				:placeholder="$t('app.entity.PRODUCT_CATALOG')"
				hide-refresh
				filled
				rounded
				dense
				hide-details
				single-line
				class="mr-2"
			/>
		</template>

		<template v-slot:tableHeaderActionsPrepend>
			<tooltip-button-wrapper :message="$t('app.label.FILTER_ACTIVE')">
				<entity-data-table-search-chip
					:icon="globalIcons.label.active"
					:active="active"
					@click="active = !active"
				/>
			</tooltip-button-wrapper>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="copyDialog"
				entity-type="ProductOffering"
				action="copy"
				content-class="px-5 py-4"
				@close="copyDialogDiscard"
			>
				<entity-copy-form
					v-if="copyDialog && entityToCopy"
					:input-entity="entityToCopy"
					entity-repository-name="repoProductOffering"
					entity-copy-form-config-name="formProductOfferingCopy"
					permission-type="ProductOffering"
					@entityCopied="entityCopied"
					@copyDiscard="copyDialogDiscard"
				/>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import EntityCopyForm from '../commons/EntityCopyForm';
import EntityList from '../commons/EntityList';
import EntityReferenceFieldAutocomplete from '../commons/EntityReferenceFieldAutocomplete';
import IconsConfiguration from '@/utils/mixins/icons/icons-configuration';

import { mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntityDialog from '@/components/commons/EntityDialog';
import { EventBus } from '@/plugins/event-bus';
import EntityCreationButton from '../commons/EntityCreationButton';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';
import { ProductOfferingManagementUtils } from '@/components/product-offering/ProductOfferingManagementUtils';

export default {
	name: 'ProductOfferingListComponent',
	components: {
		EntityDataTableSearchChip,
		TooltipButtonWrapper,
		EntityCreationButton,
		EntityDialog,
		EntityReferenceFieldAutocomplete,
		EntityList,
		EntityCopyForm,
	},
	mixins: [globalFetchMixin, IconsConfiguration],
	props: {
		hideTitle: Boolean,
	},
	data() {
		return {
			productCatalogs: [],
			selectedProductCatalog: null,
			subscription: null,
			active: true,
			copyDialog: false,
			entityToCopy: null,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('versioning', {
			getBranchStatus: 'getBranchStatus',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		computedActiveSwitchLabel() {
			if (this.active) {
				return this.$t('app.label.SHOW_ALL');
			}
			return this.$t('app.label.SHOW_ACTIVE');
		},
		selectedProductCatalogFilter() {
			let result = this.selectedProductCatalog ? { catalogId: this.selectedProductCatalog } : null;
			if (this.active) {
				if (!result) {
					result = { isActive: true };
				}
				result.isActive = true;
			}
			return result;
		},
		computedDisable() {
			if (!this.getSelectedChangeRequest) {
				return this.$t('app.error.NO_SELECTED_CHANGE_REQUEST');
			}
			return !this.getBranchStatus(this.getSelectedChangeRequest.branch.status).isItemsEditable
				? this.$t('app.error.ENTITY_NOT_EDITABLE')
				: null;
		},
		computedCopyAction() {
			return [
				{
					type: 'create',
					action: 'create',
					visible: true,
					icon: this.globalIcons.actions.copy,
					disable: true,
					label: this.$t('app.label.COPY_ACTION'),
					disableFunction: () => this.computedDisable,
					actionFunction: (entity) => this.copyEntity(entity),
				},
			];
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.fetchProductCatalog();
			}
		});
	},

	beforeDestroy() {
		this.subscription();
	},
	mounted() {
		this.fetchProductCatalog();

		EventBus.$on('productOfferingCreated', (productOffering) => {
			this.$refs?.offers?.fetch();
		});
	},
	activated() {
		this.copyDialog = false;
	},
	methods: {
		fetchProductCatalog() {
			this.globalFetch('repoProductCatalog', this.getFetchMode, this.getFetchModeId).then(
				(response) => {
					this.productCatalogs = response.data;
				}
			);
		},
		entityCopied(entity) {
			this.$refs?.offers?.entityCreated(entity);
			this.copyDialogDiscard();
		},
		copyEntity(entity) {
			let result = Object.assign({}, entity, {
				billingName: entity.billingName ? 'Copy of ' + entity.billingName : '',
			});
			this.$refs?.offers?.cleanUpMutationOnGraphQLQueryMode(result);
			this.entityToCopy = result;
			this.copyDialog = true;
		},
		copyDialogDiscard() {
			this.copyDialog = false;
			this.entityToCopy = null;
		},
		handleInitCreate() {
			ProductOfferingManagementUtils.initCreateProductOffering({
				event: 'productOfferingCreated',
			});
		},
	},
};
</script>

<style scoped></style>
