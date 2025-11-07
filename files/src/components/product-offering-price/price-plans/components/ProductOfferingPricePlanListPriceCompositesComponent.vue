<template>
	<div>
		<entity-tree-data-table
			:entities="computedTree"
			:headers-override="treeHeaders"
			name-column-key="appliedFrom"
			@refreshTreeTableData="fetch"
		>
			<template v-slot:headerActions>
				<entity-creation-button
					permission-type="ProdOfferingPriceChargeComposite"
					:parent-entity="pricePlan"
					button-name="New"
					allow-add-sub-entity-to-active-parent
					@click="initAddPriceComposite"
				/>
			</template>

			<template v-slot:cell="{ header, entity }">
				<template v-if="header.type === 'pricePlanAmount'">
					<product-offering-price-composite-amount-render
						v-if="entity.type === 'ProdOfferingPriceChargeComposite'"
						:price-plan="pricePlan"
						:price-composite="entity"
						:price-amount-definition="getPriceAmountDefinition(header.value)"
						@select="handleSelectPrice(header, entity)"
					/>
					<product-offering-price-composite-quantity-modifier-amount-render
						v-else
						:price-plan="pricePlan"
						:price-composites="composites"
						:quantity-modifier="entity"
						:price-amount-definition="getPriceAmountDefinition(header.value)"
						@select="handleSelectPrice(header, entity)"
					/>
				</template>
			</template>

			<template v-slot:actions="{ entity }">
				<entity-management-actions
					:entity="entity"
					@editManagedEntity="handleSelectComposite"
					@deleteManagedEntity="handleInitDelete"
				>
					<template v-slot:entityManagementActionsPrepend>
						<template v-if="entity.type === 'ProdOfferingPriceChargeComposite'">
							<entity-secure-button
								:icon="globalIcons.actions.addToList"
								icon-size="20"
								permission-type="ProdOfferingPriceChargeCompositeQuantityModifier"
								action="create"
								content-class="mr-2"
								:disabled="!computedIsParametric"
								:disabled-message="$t('app.notification.PRICE_PLAN_IS_NOT_PARAMETRIC')"
								@click="initAddModifyQuantityModifier(entity, 'create')"
							/>
						</template>
					</template>
				</entity-management-actions>
			</template>
		</entity-tree-data-table>

		<entity-dialog
			v-model="compositeEditDialog"
			:width="1000"
			action="edit"
			entity-type="ProdOfferingPriceChargeComposite"
			@close="discardDialogs"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<entity-form
					v-if="compositeEditDialog && tempComposite"
					permission-type="ProdOfferingPriceChargeComposite"
					:input-entity="tempComposite"
					:parent-entity-id="pricePlan.id"
					parent-entity-id-key="prodOfferingPriceChargePlanId"
					action-override="edit"
					details-fields-name="formProdOfferingPriceChargeComposite"
					entity-repository-name="repoProdOfferingPriceChargeComposite"
					@actionDiscardCreateEditEntity="discardDialogs"
					@entitySaved="handleChange"
					@entity-updated="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="compositeAddDialog"
			:width="1000"
			action="create"
			entity-type="ProdOfferingPriceChargeComposite"
			@close="discardDialogs"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<entity-form
					v-if="compositeAddDialog"
					permission-type="ProdOfferingPriceChargeComposite"
					action-override="create"
					:parent-entity-id="pricePlan.id"
					parent-entity-id-key="prodOfferingPriceChargePlanId"
					details-fields-name="formProdOfferingPriceChargeComposite"
					entity-repository-name="repoProdOfferingPriceChargeComposite"
					:default-values="{
						prodOfferingPriceChargePlanId: pricePlan.id,
					}"
					@actionDiscardCreateEditEntity="discardDialogs"
					@entityCreated="handleChange"
					@entity-updated="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="compositeDetailsDialog"
			:action="tempCompositeDetailsAction"
			action-title-localization-key="app.label.ADD"
			entity-type="ProdOfferingPriceChargeCompositeDetails"
			@close="discardDialogs"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<entity-form
					v-if="compositeDetailsDialog"
					permission-type="ProdOfferingPriceChargeCompositeDetails"
					:input-entity="tempCompositeDetails"
					:parent-entity-id="tempComposite.id"
					:action-override="tempCompositeDetailsAction"
					:default-values="
						tempCompositeDetailsAction === 'create' ? tempCompositeDetailsDefaults : null
					"
					details-fields-name="formProdOfferingPriceChargeCompositeDetails"
					entity-repository-name="repoProdOfferingPriceChargeCompositeDetails"
					@actionDiscardCreateEditEntity="discardDialogs"
					@entity-updated="requestClosureConfirmation(true)"
					@entityCreated="handleChange"
					@entitySaved="handleChange"
				/>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="quantityModifierDialog"
			:action="quantityModifierAction"
			action-title-localization-key="app.label.ADD"
			entity-type="ProdOfferingPriceChargeCompositeQuantityModifier"
			@close="discardQuantityModifier"
		>
			<template v-slot:default>
				<template v-if="quantityModifierDialog">
					<entity-form
						permission-type="ProdOfferingPriceChargeCompositeQuantityModifier"
						entity-repository-name="repoProdOfferingPriceChargeCompositeQuantityModifier"
						:action-override="quantityModifierAction"
						details-fields-name="formProdOfferingPriceChargeCompositeQuantityModifier"
						:parent-entity-id="tempQuantityModifierParentId"
						parent-entity-id-key="prodOfferingPriceChargeCompositeId"
						:input-entity="tempQuantityModifier"
						@entitySaved="handleQuantityModifierUpdated"
						@entityCreated="handleQuantityModifierUpdated"
						@actionDiscardCreateEditEntity="discardQuantityModifier"
					/>
				</template>
			</template>
		</entity-dialog>

		<entity-delete
			:entity-delete-dialog="compositeRemovalDialog"
			:entity="tempComposite"
			:parent-entity-id="pricePlan.id"
			entity-repository-name="repoProdOfferingPriceChargeComposite"
			@entityDeletionCancelled="discardDialogs"
			@entityDeleted="handleChange"
		/>

		<entity-delete
			:entity-delete-dialog="quantityModifierRemovalDialog"
			:entity="tempQuantityModifier"
			:parent-entity-id="tempQuantityModifierParentId"
			entity-repository-name="repoProdOfferingPriceChargeCompositeQuantityModifier"
			@entityDeletionCancelled="discardDialogs"
			@entityDeleted="handleQuantityModifierUpdated"
		/>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import {
	chargeTypeMap,
	getSortedPriceCompositesTree,
	priceAmountsDefinitionList,
} from '@/components/product-offering-price/ProductOfferingPriceUtils';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import ProductOfferingPriceCompositeAmountRender from '@/components/product-offering-price/price-plans/components/ProductOfferingPriceCompositeAmountRender';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityDelete from '@/components/commons/EntityDelete';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityTreeDataTable from '@/components/commons/EntityTreeDataTable';
import EntityManagementActions from '@/components/commons/EntityManagementActions';
import cloneDeep from 'lodash-es/cloneDeep';
import ProductOfferingPriceCompositeQuantityModifierAmountRender from '@/components/product-offering-price/price-plans/components/ProductOfferingPriceCompositeQuantityModifierAmountRender';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ProductOfferingPricePlanListPriceCompositesComponent',
	components: {
		EntitySecureButton,
		ProductOfferingPriceCompositeQuantityModifierAmountRender,
		EntityManagementActions,
		EntityTreeDataTable,
		EntityDelete,
		EntityCreationButton,
		ProductOfferingPriceCompositeAmountRender,
		EntityForm,
		EntityDialog,
	},
	props: {
		pricePlan: {
			type: Object,
		},
		productOffering: {
			type: Object,
		},
	},
	data() {
		return {
			compositeDetailsDialog: false,
			compositeEditDialog: false,
			compositeAddDialog: false,
			quantityModifierDialog: false,
			quantityModifierAction: 'create',
			tempComposite: null,
			tempCompositeDetails: null,
			tempCompositeDetailsDefaults: null,
			tempCompositeDetailsAction: 'create',
			tempQuantityModifier: null,
			tempQuantityModifierParentId: null,
			compositeRemovalDialog: false,
			quantityModifierRemovalDialog: false,
			composites: [],
			tree: [],
			hasQuantityCharacteristic: false,
			treeHeaders: [
				{
					value: 'appliedFrom',
					text: 'Applied From',
					align: 'left',
					display: true,
					type: 'date',
					cellClass: 'body-1 text-no-wrap',
				},
				{
					value: 'quantityThreshold',
					text: 'Quantity Threshold',
					align: 'right',
					display: true,
					type: 'text',
				},
				{
					value: 'recurringChargeType',
					text: 'Recurring Charge Type',
					align: 'left',
					type: 'list',
					listName: 'ProdOfferingPriceRecurringChargeType',
					display: false,
				},
				{
					value: 'recurringAmount',
					text: 'Recurring Amount',
					align: 'right',
					type: 'pricePlanAmount',
					display: true,
					isInlineEdit: true,
				},
				{
					value: 'suspensionRecurringAmount',
					text: 'Suspension Recurring Amount',
					align: 'right',
					type: 'pricePlanAmount',
					display: true,
				},
				{
					value: 'activationAmount',
					text: 'Activation Amount',
					align: 'right',
					type: 'pricePlanAmount',
					display: true,
				},
				{
					value: 'deactivationAmount',
					text: 'Deactivation Amount',
					align: 'right',
					type: 'pricePlanAmount',
					display: true,
				},
				{
					value: 'suspensionAmount',
					text: 'Suspension Amount',
					align: 'right',
					type: 'pricePlanAmount',
					display: true,
				},
				{
					value: 'reactivationAmount',
					text: 'Reactivation Amount',
					align: 'right',
					type: 'pricePlanAmount',
					display: true,
				},
				{
					value: 'ageDependentPriceId',
					text: 'Age Dependent Price',
					align: 'left',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceAgeDependentPrice',
					referenceType: 'ProdOfferingPriceAgeDependentPrice',
					display: false,
				},
			],
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedPriceAmounts() {
			return priceAmountsDefinitionList;
		},
		computedTree() {
			return getSortedPriceCompositesTree(this.tree, this.$moment);
		},
		computedIsParametric() {
			// assumption: quantityPriceCalculationType can be filled only if template has quantity characteristic
			return !!this.pricePlan?.['quantityPriceCalculationType'];
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.tree = [];
			this.composites = [];
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargeComposite'))
				.list({
					parentId: this.pricePlan.id,
					fetchMode: this.getFetchMode,
					changeRequestId: this.getFetchModeId,
					branchId: this.getFetchModeId,
				})
				.then((response) => {
					this.composites = response.data;

					for (let composite of response.data) {
						RepositoryFactory.get(
							TypeMetaFactory.getRepoName('ProdOfferingPriceChargeCompositeQuantityModifier')
						)
							.list({
								parentId: composite.id,
								fetchMode: this.getFetchMode,
								changeRequestId: this.getFetchModeId,
								branchId: this.getFetchModeId,
							})
							.then((responseQtyModifier) => {
								this.tree.push({
									key: composite.id,
									data: composite,
									children:
										responseQtyModifier?.data?.map((el) => {
											return {
												key: el.id,
												data: el,
												leaf: true,
											};
										}) || [],
								});
							});
					}
				});
		},
		handleSelectComposite(event) {
			if (event.type === 'ProdOfferingPriceChargeComposite') {
				this.tempComposite = cloneDeep(event);
				this.compositeEditDialog = true;
			} else if (event.type === 'ProdOfferingPriceChargeCompositeQuantityModifier') {
				this.tempQuantityModifier = cloneDeep(event);
				this.tempQuantityModifierParentId = event['prodOfferingPriceChargeCompositeId'];
				this.quantityModifierAction = 'edit';
				this.quantityModifierDialog = true;
			}
		},
		handleChange(event) {
			this.discardDialogs();
			this.$emit('refresh');
			this.fetch();
		},
		handleSelectPrice(pricePoint, priceComposite) {
			const selectedChargeType = chargeTypeMap[pricePoint.value];

			const selectedCompositeDetails = priceComposite?.['priceCompositeDetails']?.find(
				(el) => el['chargeType'] === selectedChargeType
			);

			if (selectedCompositeDetails) {
				this.tempCompositeDetails = selectedCompositeDetails;
				if (this.getChangeRequestById(selectedCompositeDetails.changeRequestId)?.branch?.isActive) {
					this.tempCompositeDetailsAction = 'view';
				} else {
					this.tempCompositeDetailsAction = 'edit';
				}
			} else {
				this.tempCompositeDetails = null;
				this.tempCompositeDetailsAction = 'create';
				this.tempCompositeDetailsDefaults = {
					chargeType: selectedChargeType,
				};
			}

			this.tempComposite = priceComposite;

			this.compositeDetailsDialog = true;
		},
		discardDialogs() {
			this.compositeDetailsDialog = false;
			this.compositeEditDialog = false;
			this.compositeAddDialog = false;
			this.compositeRemovalDialog = false;
			this.tempCompositeDetails = null;
			this.tempCompositeDetailsAction = 'create';
			this.tempCompositeDetailsDefaults = null;
			this.tempComposite = null;
			this.discardQuantityModifier();
		},
		initAddPriceComposite() {
			this.compositeAddDialog = true;
		},
		handleInitDelete(event) {
			if (event.type === 'ProdOfferingPriceChargeComposite') {
				this.tempComposite = event;
				this.compositeRemovalDialog = true;
			} else if (event.type === 'ProdOfferingPriceChargeCompositeQuantityModifier') {
				this.tempQuantityModifier = event;
				this.tempQuantityModifierParentId = event['prodOfferingPriceChargeCompositeId'];
				this.quantityModifierRemovalDialog = true;
			}
		},
		getPriceAmountDefinition(value) {
			return priceAmountsDefinitionList.find((el) => el.value === value);
		},
		initAddModifyQuantityModifier(composite, action) {
			this.tempQuantityModifierParentId = composite.id;
			this.quantityModifierAction = action;
			this.quantityModifierDialog = true;
		},
		handleQuantityModifierUpdated() {
			this.discardQuantityModifier();
			this.fetch();
		},
		discardQuantityModifier() {
			this.quantityModifierDialog = false;
			this.quantityModifierRemovalDialog = false;
			this.tempQuantityModifierParentId = null;
			this.tempQuantityModifier = null;
		},
		getQuantityCharacteristic() {
			if (this.productOffering) {
				let templateId = this.productOffering.templateId;
				RepositoryFactory.get('repoProdOfferingCharInvolvement')
					.getMergedByCRId({
						changeRequestId: this.getSelectedChangeRequestId,
						parentId: templateId,
					})
					.then((response) => {
						let involvements = response.data;
						involvements = involvements.filter((el) => {
							return el.isQuantityCharacteristic;
						});
						if (involvements.length) {
							this.hasQuantityCharacteristic = true;
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
	},
};
</script>

<style scoped></style>
