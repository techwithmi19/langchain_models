<template>
	<entity-list
		v-if="productOfferingId && productOffering"
		ref="list"
		permission-type="ProdOfferingPriceChargeOneTimePlan"
		entity-type="temporal"
		:default-values="computedDefaultValues"
		:pre-filter-query="`productOfferingId==${productOfferingId}`"
		delegate-creation
		temporal-entity-allow-delete-only-first-version
		delegate-modification
		render-as-expandable-list
		render-as-expandable-list-show-toggle
		render-as-expandable-list-no-expand
		:card-wrapper="false"
		@initModifyEntityDelegate="handleInitModify"
	>
		<template v-slot:customCreationHeader>
			<entity-creation-button
				permission-type="ProdOfferingPriceChargeOneTimePlan"
				:parent-entity="productOffering"
				allow-add-sub-entity-to-active-parent
				@click="handleInitCreate"
			/>
		</template>

		<template v-slot:customPanelHeaderTitle="{ entity }">
			<product-offering-price-plan-list-title-component :price-plan="entity" />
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
				entity-type="ProdOfferingPriceChargeOneTimePlan"
				action="edit"
				@close="handleDiscardEdit"
			>
				<template v-slot:default="{ requestClosureConfirmation }">
					<entity-form
						v-if="editDialog && tempEntity"
						action-override="edit"
						:input-entity="tempEntity"
						entity-repository-name="repoProdOfferingPriceChargeOneTimePlan"
						:details-fields-name="computedFormConfigName"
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
									vee: 'required',
									returnObject: true,
								}"
								:label="label"
								:disabled="disabled"
								filled
								rounded
								dense
								@input="handleSelectSaleType($event, formField, simpleSetter)"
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
import { mapGetters } from 'vuex';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import { v4 as uuidv4 } from 'uuid';
import { EventBus } from '@/plugins/event-bus';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import EntityFormField from '@/components/commons/EntityFormField';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import ProductOfferingPricePlanListTitleComponent from '@/components/product-offering-price/price-plans/components/ProductOfferingPricePlanListTitleComponent';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'ProductOfferingPriceOneTimePlanListComponent',
	components: {
		EntitySecureButton,
		ProductOfferingPricePlanListTitleComponent,
		EntityFormField,
		EntityForm,
		EntityDialog,
		EntityCreationButton,
		EntityList,
	},
	props: {
		productOffering: {
			type: Object,
		},
		productOfferingId: {
			type: String,
		},
	},
	data() {
		return {
			tempEntity: null,
			editDialog: false,
			isProductWithSaleType: false,
			isWithInstallments: false,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedDefaultValues() {
			return {
				productOfferingId: this.productOfferingId,
			};
		},
		computedFormConfigName() {
			if (this.isWithInstallments) {
				return 'formProdOfferingPriceChargeOneTimePlan';
			} else {
				return 'formProdOfferingPriceChargeOneTimePlanWithoutInstallments';
			}
		},
	},
	mounted() {
		this.isProductWithSaleType =
			!!this.productOffering?.productOfferingTemplate?.isProductWithSaleType;
	},
	methods: {
		getCurrencyById(id) {
			return this.getStoreReferenceValue('currencies', id)?.isoCode;
		},
		fetchPricePolicyConditions() {
			if (this.productOffering.templateId) {
				RepositoryFactory.get('repoProductOfferingTemplate')
					.getPOPPolicyConditions(
						this.productOffering.templateId,
						'mergedChangeRequest',
						this.getSelectedChangeRequestId
					)
					.then((response) => {
						this.pricePolicyConditions = response.data;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		created(rule) {
			this.$refs.list.entityCreated(rule);
			this.wizardDialog = false;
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
					entityType: 'ProdOfferingPriceChargeOneTimePlan',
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
		},
		handleDiscardEdit() {
			this.editDialog = false;
			this.tempEntity = null;
		},
		handleSelectSaleType(event, formField, simpleSetter) {
			simpleSetter(formField.value, event ? event.id : null);
			if (event?.['isWithInstallments']) {
				this.isWithInstallments = true;
			} else {
				this.isWithInstallments = false;
			}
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
					entityType: 'ProdOfferingPriceChargeOneTimePlan',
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
	},
};
</script>

<style scoped></style>
