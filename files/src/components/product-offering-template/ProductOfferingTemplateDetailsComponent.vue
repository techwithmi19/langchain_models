<template>
	<v-expansion-panels v-model="openPanels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-form
					details-fields-name="formProductOfferingTemplate"
					entity-repository-name="repoProductOfferingTemplate"
					permission-type="ProductOfferingTemplate"
					:input-entity="productOfferingTemplate"
					@actionEditEntity="enableEditMode"
					@entitySaved="entitySaved"
					@actionDiscardCreateEditEntity="disableEditMode"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel v-if="computedBillingSubModule">
			<v-expansion-panel-header>
				{{ $t('app.tab.BILLING_SPECIFICATIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					ref="list"
					entity-name="Billing Specification Link"
					entity-short-name="Billing Specification Link"
					:parent-entity-id="productOfferingTemplate.id"
					:parent-entity-change-request-id="productOfferingTemplate.changeRequestId"
					parent-entity-id-key="productOfferingTemplateId"
					create-button-name="Add"
					create-dialog-title-localization-key="app.label.ADD"
					item-no-edit
					permission-type="ProductOfferingTemplateToBillingSpecification"
					entity-type="immutable"
					custom-creation-button
					:card-wrapper="false"
					:dynamic-hide-and-nullify-config="{
						tangibleProductSaleTypeId: (_) => isSaleTypeTemplate,
					}"
					allow-add-sub-entity-to-active-parent
					table-no-padding
					:enable-draft-tabs="false"
					@initCreateNewEntity="initCreateNewEntity"
					@entityCreated="refreshBillingSpecLinks"
					@entitySaved="refreshBillingSpecLinks"
					@entityDeleted="refreshBillingSpecLinks"
				>
					<template v-slot:entityCreationButton="{ buttonDisabled, allowed }">
						<v-tooltip :disabled="allowNewBillSpecLink()" bottom top>
							<template v-slot:activator="{ on }">
								<div v-on="on">
									<v-btn
										color="primary"
										:disabled="buttonDisabled || !allowed || !allowNewBillSpecLink()"
										@click="createBillingLinkEntityDialog"
									>
										{{ $t('app.label.ADD_BILLING_SPECIFICATION_LINK') }}
									</v-btn>
								</div>
							</template>
							<span v-if="!allowNewBillSpecLink()">
								{{ $t('app.notification.ONE_BILLING_ALLOWED') }}
							</span>
						</v-tooltip>
					</template>
					<template v-slot:entity-form="{ formEntity, action, parentEntityId, parentEntityIdKey }">
						<entity-form
							v-if="!deleteBillingSpecLinkForm"
							ref="billingSpecLinkForm"
							details-fields-name="formProductOfferingTemplateToBillingSpecification"
							entity-repository-name="repoProductOfferingTemplateToBillingSpecification"
							:input-entity="formEntity"
							:parent-entity-id="parentEntityId"
							:parent-entity-id-key="parentEntityIdKey"
							:action-override="action"
							:dynamic-hide-and-nullify-config="{
								tangibleProductSaleTypeId: (_) => isSaleTypeTemplate,
							}"
							@entityCreated="billingSpecLinkCreated"
							@entitySaved="billingSpecLinkSaved"
							@actionDiscardCreateEditEntity="billingSpecLinkDiscardCreationEditing"
						>
							<template
								v-slot:custom.tangibleProductSaleTypeId="{
									entity,
									disabled,
									readonly,
									label,
									errors,
									outlined,
									backgroundColor,
									dense,
									filled,
									rounded,
									fieldLengthOverride,
									setter,
									formField,
									simpleGetter,
									fieldBlur,
								}"
							>
								<entity-reference-field-autocomplete
									:value="simpleGetter('tangibleProductSaleTypeId')"
									:items="getTangibleSaleTypes()"
									:disabled="disabled"
									:readonly="readonly"
									:label="label"
									:error-messages="errors"
									:outlined="outlined"
									:field-length-override="fieldLengthOverride"
									:dense="dense"
									:background-color="backgroundColor"
									:filled="filled"
									:rounded="rounded"
									@input="setter(formField, $event)"
									@handleEntityReferenceFieldChange="changeTangibleSaleType(entity)"
									@handleEntityReferenceFieldLookup="
										lookupStoreReference('TangibleProductSaleType')
									"
									@blur="fieldBlur($event)"
								/>
							</template>
							<template
								v-slot:custom.billingSpecificationId="{
									entity,
									disabled,
									readonly,
									label,
									errors,
									outlined,
									backgroundColor,
									dense,
									filled,
									rounded,
									fieldLengthOverride,
									setter,
									formField,
									simpleGetter,
									fieldBlur,
								}"
							>
								<entity-reference-field-autocomplete
									:value="simpleGetter('billingSpecificationId')"
									:items="getBillingSpecs(entity)"
									:disabled="disabled || (isSaleTypeTemplate && !entity.tangibleProductSaleTypeId)"
									:readonly="readonly"
									:label="label"
									:error-messages="errors"
									:outlined="outlined"
									:field-length-override="fieldLengthOverride"
									:dense="dense"
									:background-color="backgroundColor"
									:filled="filled"
									:rounded="rounded"
									@input="setter(formField, $event)"
									@handleEntityReferenceFieldLookup="lookupStoreReference('BillingSpecification')"
									@blur="fieldBlur($event)"
								/>
							</template>
						</entity-form>
					</template>
				</entity-list>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel v-if="getLocalizationState">
			<v-expansion-panel-header>
				<span>
					{{ $t('app.label.LOCALIZATION') }}
					<v-icon small>{{ globalIcons.actions.localize }} </v-icon>
				</span>
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-localization-form
					:input-entity="productOfferingTemplate"
					entity-repository-name="repoProductOfferingTemplate"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { BillingSpecsToTemplateCollectionManagement } from '@/components/product-offering-template/utils/BillingSpecsToTemplateCollectionManagement';

import EntityForm from '../commons/EntityForm';
import EntityList from '../commons/EntityList';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'ProductOfferingTemplateDetailsComponent',
	components: { EntityReferenceFieldAutocomplete, EntityForm, EntityList, EntityLocalizationForm },
	mixins: [StoreReferenceList],
	props: {
		productOfferingTemplate: {
			type: Object,
			required: true,
		},
	},
	data() {
		return {
			specLinks: [],
			openPanels: [0, 1],
			editModeEnabled: false,
			deleteBillingSpecLinkForm: true,
			dynamicDisableAndNullifyConfig: {
				installmentDetailsId: (entity) => {
					return entity.isOneTimeOffering;
				},
			},
		};
	},
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		computedBillingSubModule() {
			return this.getSubModule(this.enums.SUB_MODULES.billing);
		},
		isSaleTypeTemplate() {
			return BillingSpecsToTemplateCollectionManagement.isSaleTypeTemplate(
				this.productOfferingTemplate
			);
		},
		isTLO() {
			return this.productOfferingTemplate['isSaleableStandAlone'];
		},

		isOneTimeCharge() {
			return BillingSpecsToTemplateCollectionManagement.isOneTimeCharge(
				this.productOfferingTemplate
			);
		},
		computedSaleTypes() {
			return this.getStoreReferenceList('tangibleProductSaleTypes', this.getSelectedChangeRequest);
		},
		computedSaleTypesMap() {
			return new Map(this.computedSaleTypes.map((el) => [el.id, el]));
		},
	},
	watch: {
		getSelectedChangeRequestId() {
			if (this.editModeEnabled) {
				this.fetchBillingSpecs();
			}
		},
	},
	methods: {
		initCreateNewEntity() {
			this.deleteBillingSpecLinkForm = false;
		},
		entitySaved(event) {
			this.editModeEnabled = false;
			this.$emit('productOfferingTemplateUpdated', event);
		},
		allowNewBillSpecLink() {
			if (!this.$refs.list) return true;
			return !(
				!this.productOfferingTemplate.isProductWithSaleType &&
				this.$refs.list.entityCollection.length > 0
			);
		},
		createBillingLinkEntityDialog() {
			if (!this.allowNewBillSpecLink()) {
				EventBus.$emit('global-error', this.$t('app.notification.ONE_BILLING_ALLOWED'));
			} else {
				this.$refs.list.createNewEntity();
			}
		},
		changeTangibleSaleType(entity) {
			if (this.isSaleTypeTemplate) {
				this.$refs.billingSpecLinkForm.simpleSetter('billingSpecificationId', null);
			}
		},
		isSaleTypeWithoutInstallment(billingSpecLink) {
			let selectedSaleType = this.computedSaleTypesMap.get(
				billingSpecLink.tangibleProductSaleTypeId
			);
			return !selectedSaleType?.isWithInstallments;
		},
		getTangibleSaleTypes() {
			return this.computedSaleTypes.filter((el) => {
				return !this.$refs.list?.entityCollection.some(
					(el1) => el.id === el1.tangibleProductSaleTypeId
				);
			});
		},
		getBillingSpecs(entity) {
			return BillingSpecsToTemplateCollectionManagement.getBillingSpecs(
				entity,
				this.isSaleTypeTemplate,
				this.isOneTimeCharge,
				this.isTLO
			);
		},
		billingSpecLinkCreated(entity) {
			this.$refs.list.entityCreated(entity);
			this.deleteBillingSpecLinkForm = true;
		},
		billingSpecLinkSaved(entity) {
			this.$refs.list.entitySaved(entity);
			this.deleteBillingSpecLinkForm = true;
		},
		billingSpecLinkDiscardCreationEditing() {
			this.$refs.list.discardEntityDetailsDialog();
			this.deleteBillingSpecLinkForm = true;
		},
		lookupStoreReference(type) {
			this.$store.dispatch('catalog/refreshReferenceByType', type);
		},
		enableEditMode() {
			this.editModeEnabled = true;
			this.fetchBillingSpecs();
		},
		disableEditMode() {
			this.editModeEnabled = false;
			this.specLinks = [];
		},
		fetchBillingSpecs() {
			RepositoryFactory.get('repoProductOfferingTemplateToBillingSpecification')
				.getMergedByCRId({
					changeRequestId: this.getSelectedChangeRequestId,
					parentId: this.productOfferingTemplate.id,
				})
				.then((response) => {
					this.specLinks = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		refreshBillingSpecLinks() {
			if (this.editModeEnabled) {
				this.fetchBillingSpecs();
			}
		},
	},
};
</script>
