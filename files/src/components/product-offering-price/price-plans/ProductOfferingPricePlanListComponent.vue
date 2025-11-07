<template>
	<entity-list
		v-if="productOfferingId"
		ref="list"
		permission-type="ProdOfferingPriceChargePlan"
		entity-type="temporal"
		delegate-creation
		delegate-modification
		render-as-expandable-list
		render-as-expandable-list-show-toggle
		temporal-entity-allow-delete-only-first-version
		:card-wrapper="false"
		:default-values="computedDefaultValues"
		:pre-filter-query="computedDefaultFilter"
		show-expand
		:multiple-value-filters="listMultiValueFilters"
		@initModifyEntityDelegate="handleInitModify"
		@entityListRefreshed="handleEntityListRefreshed"
	>
		<template v-slot:customCreationHeader>
			<entity-creation-button
				permission-type="ProdOfferingPriceChargePlan"
				:parent-entity="productOffering"
				allow-add-sub-entity-to-active-parent
				@click="handleInitCreate"
			/>
		</template>

		<template v-slot:customPanelHeaderTitle="{ entity }">
			<product-offering-price-plan-list-title-component :price-plan="entity" />
		</template>

		<template v-slot:customPanelContent="{ entity }">
			<product-offering-price-plan-list-content-component
				:key="renderingKeyContent"
				:price-plan="entity"
				class="pa-2"
				@refresh="refresh"
			/>
		</template>

		<template v-slot:entityManagementActionsPrepend="{ entity }">
			<entity-secure-button
				:icon="globalIcons.actions.timeline"
				icon-size="20"
				permission-type="ProdOfferingPriceChargePlan"
				action="create"
				content-class="mr-3"
				@click="initCreateVersionOfPricePlan(entity)"
			/>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="editDialog"
				:width="1000"
				entity-type="ProdOfferingPriceChargePlan"
				action="edit"
				@close="handleDiscardEdit"
			>
				<template v-slot:default="{ requestClosureConfirmation }">
					<entity-form
						v-if="editDialog && tempEntity"
						action-override="edit"
						:input-entity="tempEntity"
						entity-repository-name="repoProdOfferingPriceChargePlan"
						details-fields-name="formProdOfferingPriceChargePlan"
						:dynamic-hide-and-nullify-config="dynamicHideInDetailsConfig"
						:reference-query-filters="{
							pricePolicyConditionIds: `productOfferingTemplateId==${productOffering.templateId}`,
						}"
						@entitySaved="handleEntitySaved"
						@entity-updated="requestClosureConfirmation(true)"
						@actionDiscardCreateEditEntity="handleDiscardEdit"
					>
						<template
							v-if="isProductWithSaleType"
							v-slot:customNotValidated.tangibleProductSaleTypeId="{
								label,
								formField,
								simpleSetter,
								simpleGetter,
								fieldBlur,
								disabled,
							}"
						>
							<entity-form-field
								:value="simpleGetter(formField.value)"
								:form-field="{
									...formField,
									type: 'reference',
									returnObject: false,
								}"
								:label="label"
								:disabled="disabled"
								filled
								rounded
								dense
								@input="simpleSetter(formField.value, $event)"
								@blur="fieldBlur"
							/>
						</template>
					</entity-form>
				</template>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import { v4 as uuidv4 } from 'uuid';
import { EventBus } from '@/plugins/event-bus';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityFormField from '@/components/commons/EntityFormField';
import { mapGetters } from 'vuex';
import ProductOfferingPricePlanListContentComponent from '@/components/product-offering-price/price-plans/components/ProductOfferingPricePlanListContentComponent';
import ProductOfferingPricePlanListTitleComponent from '@/components/product-offering-price/price-plans/components/ProductOfferingPricePlanListTitleComponent';
import { getCurrentPriceComposite } from '@/components/product-offering-price/ProductOfferingPriceUtils';
import cloneDeep from 'lodash-es/cloneDeep';
import _toString from 'lodash-es/toString';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'ProductOfferingPricePlanListComponent',
	components: {
		EntitySecureButton,
		ProductOfferingPricePlanListTitleComponent,
		ProductOfferingPricePlanListContentComponent,
		EntityFormField,
		EntityForm,
		EntityDialog,
		EntityCreationButton,
		EntityList,
	},
	props: {
		productOffering: {
			type: [Object, Array],
		},
		productOfferingId: {
			type: [String, Array],
		},
	},
	data() {
		return {
			tempEntity: null,
			editDialog: false,
			versioningDialog: false,
			isProductWithSaleType: false,
			hasQuantityCharacteristic: false,
			renderingKeyCurrentPrice: '1234',
			renderingKeyContent: '1234',
			listMultiValueFilters: {
				priceComposites: (priceComposites) => {
					return getCurrentPriceComposite(priceComposites, this.$moment);
				},
			},
			tempPriceComposite: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		dynamicHideInDetailsConfig() {
			return {
				quantityPriceCalculationType: (_) => {
					if (this.hasQuantityCharacteristic) return true;
				},
			};
		},
		computedDefaultValues() {
			return {
				productOfferingId: this.productOfferingId,
			};
		},
		computedDefaultFilter() {
			return Array.isArray(this.productOfferingId)
				? `productOfferingId=in=(${_toString(this.productOfferingId)})`
				: `productOfferingId==${this.productOfferingId}`;
		},
	},
	watch: {},
	mounted() {
		this.fetch();
		this.isProductWithSaleType =
			!!this.productOffering?.productOfferingTemplate?.isProductWithSaleType;
	},
	methods: {
		fetch() {
			if (!this.editDialog) return;
			this.getQuantityCharacteristic();
		},
		getCurrencyById(id) {
			return this.getStoreReferenceValue('currencies', id)?.isoCode;
		},
		handleInitCreate() {
			let uuid = uuidv4();

			let events = {
				entityCreated: 'handleComplete',
				actionDiscardCreateEditEntity: 'handleCancel',
			};

			let props = {
				productOffering: this.productOffering,
			};

			this.$store
				.dispatch('applicationState/addGlobalSubTab', {
					routeName: 'new-entity',
					entityType: 'ProdOfferingPriceChargePlan',
					action: 'create',
					actionNameLocalizationKey: 'app.label.CREATION',
					componentName: 'ProductOfferingPricePlanUnifiedWizard',
					componentKey: uuid,
					componentEvents: events,
					componentProps: props,
				})
				.then((_) => {
					this.$router.push({
						name: 'new-entity',
						params: {
							id: uuid,
						},
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleInitModify(event) {
			this.tempEntity = event;
			if (event?.['tangibleProductSaleTypeId']) {
				this.isWithInstallments = !!this.getStoreReferenceValue(
					'TangibleProductSaleType',
					event?.['tangibleProductSaleTypeId']
				)?.isWithInstallments;
			}
			this.editDialog = true;
			this.fetch();
		},
		handleDiscardEdit() {
			this.editDialog = false;
			this.tempEntity = null;
		},
		handleEntitySaved() {
			this.editDialog = false;
			this.tempEntity = null;
			this.$refs?.list?.fetch({
				withAppend: false,
				withResetSearch: true,
				withResetFetchOptions: true,
			});
		},
		handleEntityListRefreshed() {
			this.renderingKeyCurrentPrice = uuidv4();
			this.renderingKeyContent = uuidv4();
		},
		refresh() {
			this.$refs?.list?.fetch({
				withAppend: false,
				withResetSearch: true,
				withResetFetchOptions: true,
			});
		},
		initCreateVersionOfPricePlan(oldPricePlan) {
			let uuid = uuidv4();

			let events = {
				entityCreated: 'handleComplete',
				actionDiscardCreateEditEntity: 'handleCancel',
			};

			let props = {
				productOffering: this.productOffering,
				oldPricePlan: cloneDeep(oldPricePlan),
			};

			this.$store
				.dispatch('applicationState/addGlobalSubTab', {
					routeName: 'new-entity',
					entityType: 'ProdOfferingPriceChargePlan',
					action: 'create',
					actionNameLocalizationKey: 'app.label.CREATION',
					componentName: 'ProductOfferingPricePlanUnifiedWizard',
					componentKey: uuid,
					componentEvents: events,
					componentProps: props,
				})
				.then((_) => {
					this.$router.push({
						name: 'new-entity',
						params: {
							id: uuid,
						},
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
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
						} else {
							this.hasQuantityCharacteristic = false;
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
