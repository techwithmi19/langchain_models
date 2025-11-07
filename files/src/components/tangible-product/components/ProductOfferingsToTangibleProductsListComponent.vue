<template>
	<entity-list
		v-if="tangibleProduct && tangibleProduct.id"
		ref="list"
		entity-form-config-name="formProductOffering"
		entity-repository-name="repoProductOfferingToTangibleProduct"
		entity-table-config-name="headersProductOfferingToTangible"
		entity-type="temporal"
		permission-type="ProductOffering"
		:parent-entity-id="tangibleProduct.id"
		:parent-entity-change-request-id="tangibleProduct.changeRequestId"
		parent-entity-id-key="tangibleProductId"
		entity-name="Product Offering"
		entity-short-name="Product Offering Link"
		custom-creation-button
		:card-wrapper="false"
		allow-add-sub-entity-to-active-parent
		:custom-actions="computedCopyAction"
		table-no-padding
		:enable-draft-tabs="false"
	>
		<template v-slot:entityCreationButton="{ buttonDisabled, allowed, label }">
			<v-btn
				color="primary"
				:disabled="buttonDisabled || !allowed"
				class="mr-2"
				@click="handleInitCreateProductOffering"
			>
				{{ label }}
			</v-btn>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-if="removePOFromTangibleProductEntity"
				v-model="removePOFromTangibleProductDialog"
				:width="600"
				title="Remove Product Offerings From Tangible Product"
				@close="closeRemoveDialog"
			>
				<span class="body-1 black--text py-4">
					{{ $t('app.dynamic.types.full.ProductOffering') }}
					<span class="font-weight-bold">{{ removePOFromTangibleProductEntity.name }}</span>
					{{ $t('app.notification.REMOVED_FROM_TANGIBLE_PROD') }}
					<span class="font-weight-bold">{{ tangibleProduct.name }}</span>
				</span>
				<div class="pt-4 pb-2 d-flex flex-row">
					<entity-secure-button
						permission-type="Promotion"
						action="update"
						:label="$t('app.label.REMOVE_ACTION')"
						color="primary"
						:disabled="offeringsProcessing"
						class="mr-2"
						@click="removePOFromTangibleProduct"
					>
						<template v-slot:progress>
							<v-progress-circular
								v-if="offeringsProcessing"
								indeterminate
								color="white"
								class="ml-2"
								size="25"
								width="2"
							/>
						</template>
					</entity-secure-button>
					<cancel-action-button @cancelAction="closeRemoveDialog" />
				</div>
			</entity-dialog>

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
					name-prefix=""
					@entityCopied="entityCopied"
					@copyDiscard="copyDialogDiscard"
				/>
			</entity-dialog>

			<entity-dialog
				v-model="loaderDialog"
				title="Load Product Offerings"
				@close="loaderDialog = false"
			>
				<v-row>
					<v-col>
						<loaders-form-component
							v-if="tangibleProduct && tangibleProduct.id"
							preselected-loader-type="ProductOffering"
							:preselected-loader-parent-id="tangibleProduct.templateId"
							hide-hint
						/>
					</v-col>
				</v-row>
				<v-row>
					<v-col>
						<loader-job-component />
					</v-col>
				</v-row>
			</entity-dialog>
		</template>
	</entity-list>
</template>
<script>
import EntityList from '@/components/commons/EntityList';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import EntityDialog from '@/components/commons/EntityDialog';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';
import IconsConfiguration from '@/utils/mixins/icons/icons-configuration';
import EntityCopyForm from '@/components/commons/EntityCopyForm';
import cloneDeep from 'lodash-es/cloneDeep';
import LoadersFormComponent from '@/components/settings/loader/LoadersFormComponent';
import LoaderJobComponent from '@/components/settings/loader/LoaderJobComponent';
import { ProductOfferingManagementUtils } from '@/components/product-offering/ProductOfferingManagementUtils';

export default {
	name: 'ProductOfferingsToTangibleProductsListComponent',
	components: {
		LoaderJobComponent,
		LoadersFormComponent,
		EntityCopyForm,
		EntityDialog,
		EntityList,
		EntitySecureButton,
		CancelActionButton,
	},
	mixins: [IconsConfiguration],
	props: {
		tangibleProduct: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		wizardDialog: false,
		addOfferDialog: false,
		offeringsToAdd: [],
		productOfferings: [],
		offeringsLoading: false,
		offeringsProcessing: false,
		removePOFromTangibleProductEntity: null,
		removePOFromTangibleProductDialog: false,
		copyDialog: false,
		entityToCopy: null,
		loaderDialog: false,
	}),
	computed: {
		...mapGetters('versioning', {
			getBranchStatus: 'getBranchStatus',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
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
	deactivated() {
		this.wizardDialog = false;
		this.addOfferDialog = false;
		this.offeringsToAdd = [];
		this.removePOFromTangibleProductDialog = false;
		this.removePOFromTangibleProductEntity = null;
	},
	mounted() {
		EventBus.$on('tangibleProductProductOfferingCreated', (productOffering) => {
			this.$refs?.list?.fetch();
		});
	},
	methods: {
		checkEntityManageable(offer) {
			return ManageableEntityChecker.checkEntityManageable(offer, 'update');
		},
		closeRemoveDialog() {
			this.removePOFromTangibleProductDialog = false;
			this.removePOFromTangibleProductEntity = null;
		},
		removePOFromTangibleProduct() {
			this.offeringsProcessing = true;
			RepositoryFactory.get('repoProductOfferingToTangibleProduct')
				.update(this.removePOFromTangibleProductEntity.id, {
					tangibleProductId: null,
				})
				.then((_) => {
					this.$refs.list.fetch();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.offeringsProcessing = false;
					this.closeRemoveDialog();
				});
		},
		productOfferingCreated() {
			this.wizardDialog = false;
			this.$refs.list.fetch();
		},
		dismissProductOfferingCreationDialog() {
			this.wizardDialog = false;
		},
		entityCopied(entity) {
			this.$refs.offers.entityCreated(entity);
			this.copyDialogDiscard();
		},
		copyEntity(entity) {
			let temp = cloneDeep(entity);
			temp['name'] = this.tangibleProduct.name;
			temp['billingName'] = this.tangibleProduct.displayName;
			this.entityToCopy = temp;
			this.copyDialog = true;
		},
		copyDialogDiscard() {
			this.copyDialog = false;
			this.entityToCopy = null;
		},
		handleInitCreateProductOffering() {
			ProductOfferingManagementUtils.initCreateProductOffering({
				template: this.tangibleProduct.templateId
					? {
							id: this.tangibleProduct.templateId,
					  }
					: null,
				event: 'tangibleProductProductOfferingCreated',
				tangibleProduct: this.tangibleProduct,
			});
		},
	},
};
</script>
