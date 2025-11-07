<template>
	<advanced-stepper
		:steps="steps"
		:action-label="$t('app.label.CREATE_ACTION')"
		permission-type="ProductOfferingTemplate"
		@stepSelected="validateFn"
		@stepperExecuteAction="create"
		@cancel="handleCancelCreation"
	>
		<template v-slot:step.details>
			<entity-form
				ref="createForm"
				details-fields-name="formProductOfferingTemplate"
				action-override="create"
				wizard-mode
				permission-type="ProductOfferingTemplate"
				:default-values="formDefaultValues"
				:default-values-locked="false"
				@entityUpdatedForWizard="templateUpdatedForWizard"
			/>
		</template>
		<template v-slot:step.billing="{ validate }">
			<div class="d-flex flex-row justify-end">
				<v-tooltip bottom :disabled="!computedAddBillingSpecButtonDisabled">
					<template v-slot:activator="{ on }">
						<div v-on="on">
							<v-btn
								color="primary"
								text
								:disabled="computedAddBillingSpecButtonDisabled"
								@click="addSpec"
							>
								<v-icon left>{{ globalIcons.actions.add }}</v-icon>
								{{ $t('app.label.ADD_BILLING_SPECIFICATION') }}
							</v-btn>
						</div>
					</template>
					<span v-show="computedAddBillingSpecButtonDisabled">
						{{
							$t('app.error.ONE_ELEMENT_ALLOWED_ONLY', {
								type: 'Billing Specification Link',
							})
						}}
					</span>
				</v-tooltip>
			</div>
			<v-form>
				<v-container fluid>
					<v-row v-for="(spec, i) in billingSpecsLinks" :key="i" align="center">
						<v-col cols="1">
							<v-btn icon class="mr-3" @click="removeSpec(i, validate)">
								<v-icon>{{ globalIcons.actions.remove }}</v-icon>
							</v-btn>
						</v-col>
						<v-col cols="11">
							<v-card flat outlined>
								<v-card-text>
									<v-row align="center">
										<v-col v-if="isSaleTypeTemplate" cols="6">
											<entity-reference-field-autocomplete
												v-model="spec.tangibleProductSaleTypeId"
												:items="
													getUniqueItems(
														spec['tangibleProductSaleTypeId'],
														'tangibleProductSaleTypeId',
														computedSaleTypes
													)
												"
												:label="computedSaleTypeLabel"
												:disabled="!isSaleTypeTemplate"
												:filled="getFormGlobalInputsStyleConfig.filled"
												:rounded="getFormGlobalInputsStyleConfig.rounded"
												:dense="getFormGlobalInputsStyleConfig.dense"
												:outlined="getFormGlobalInputsStyleConfig.outlined"
												:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
												hide-details
												@handleEntityReferenceFieldLookup="lookupSaleTypes"
												@input="validate"
											/>
										</v-col>
										<v-col cols="6">
											<entity-reference-field-autocomplete
												v-model="spec.billingSpecificationId"
												:items="getBillingSpecs(spec)"
												:label="`${$t('app.entity.BILLING_PRODUCT_SPEC')}*`"
												:filled="getFormGlobalInputsStyleConfig.filled"
												:rounded="getFormGlobalInputsStyleConfig.rounded"
												:dense="getFormGlobalInputsStyleConfig.dense"
												:outlined="getFormGlobalInputsStyleConfig.outlined"
												:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
												:disabled="isSaleTypeTemplate && !spec.tangibleProductSaleTypeId"
												hide-details
												@handleEntityReferenceFieldLookup="lookupBillingSpecs"
												@input="validate"
											/>
										</v-col>
									</v-row>
								</v-card-text>
							</v-card>
						</v-col>
					</v-row>
				</v-container>
			</v-form>
		</template>
	</advanced-stepper>
</template>
<script>
import EntityForm from '../commons/EntityForm';
import EntityReferenceFieldAutocomplete from '../commons/EntityReferenceFieldAutocomplete';

import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import StoreReferenceList from '../../utils/mixins/StoreReferenceList';
import cloneDeep from 'lodash-es/cloneDeep';
import { BillingSpecsToTemplateCollectionManagement } from '@/components/product-offering-template/utils/BillingSpecsToTemplateCollectionManagement';
import AdvancedStepper from '@/components/commons/utils/AdvancedStepper';
import store from '@/store/store';

export default {
	name: 'ProductOfferingTemplateWizardNewComponent',
	components: {
		EntityForm,
		EntityReferenceFieldAutocomplete,
		AdvancedStepper,
	},
	mixins: [StoreReferenceList],
	props: {
		draftData: {
			type: [Object, Array],
		},
	},
	data() {
		return {
			steps: [
				{
					name: 'details',
					textLocalizationKey: 'app.label.DETAILS',
					rules: [
						() => {
							return this.templateDetailsRule();
						},
					],
				},
				{
					name: 'billing',
					textLocalizationKey: 'app.label.ADD_BILLING_SPECIFICATION',
					rules: [
						() => {
							return this.billingSpecsRules();
						},
					],
				},
			],
			// eslint-disable-next-line @intlify/vue-i18n/no-raw-text
			template: null,
			invalid: false,
			billingSpecsLinks: [],
			templateErrorMessage: null,
			billingSpecMessage: null,
			resultErrorMessage: null,
			busy: false,
			formDefaultValues: null,
			draftCollection: {},
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
		}),
		isSaleTypeTemplate() {
			return BillingSpecsToTemplateCollectionManagement.isSaleTypeTemplate(this.template);
		},
		isOneTimeCharge() {
			return BillingSpecsToTemplateCollectionManagement.isOneTimeCharge(this.template);
		},
		isTLO() {
			return !!this.template?.['isSaleableStandAlone'];
		},
		computedSaleTypeLabel() {
			return 'Sale Type' + (this.isSaleTypeTemplate ? '*' : '');
		},
		computedAddBillingSpecButtonDisabled() {
			return !this.isSaleTypeTemplate && this.billingSpecsLinks.length > 0;
		},
		computedSaleTypesMap() {
			return new Map(this.computedSaleTypes.map((el) => [el.id, el]));
		},
		computedSaleTypes() {
			let localSaleTypes = this.getStoreReferenceList(
				'tangibleProductSaleTypes',
				this.getSelectedChangeRequest
			);
			if (this.template?.['isOneTimeOffering']) {
				return localSaleTypes.filter((el) => {
					return el?.['productType'] === 'ONE_TIME_CHARGE';
				});
			}
			return localSaleTypes;
		},
	},
	watch: {
		isSaleTypeTemplate(value) {
			if (!value && this.billingSpecsLinks.length) {
				this.billingSpecsLinks.splice(1);
				this.billingSpecsLinks[0]['tangibleProductSaleTypeId'] = null;
			}
		},
		billingSpecsLinks: {
			handler() {
				this.draftCollection['1'] = this.billingSpecsLinks;
				this.updateDraft();
			},
			deep: true,
		},
	},
	created() {
		if (this.draftData) {
			this.initDraftData();
		}
	},
	methods: {
		validateFn() {
			this.$refs?.createForm?.handleEntityChange();
		},
		templateDetailsRule() {
			if (this.template && this.invalid) {
				this.templateErrorMessage = this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
					type: 'Product Offering Template',
				});
				return false;
			}
			this.templateErrorMessage = null;
			return true;
		},
		billingSpecsRules() {
			if (this.billingSpecsLinks.length > 0) {
				if (this.isSaleTypeTemplate) {
					if (
						!this.billingSpecsLinks.every((spec) => {
							return spec.billingSpecificationId && spec.tangibleProductSaleTypeId;
						})
					) {
						this.billingSpecMessage = this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
							type: 'Product Offering Template To Billing Specification',
						});
						return false;
					}
				} else {
					if (this.billingSpecsLinks.length === 1) {
						if (!this.billingSpecsLinks[0].billingSpecificationId) {
							this.billingSpecMessage = this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
								type: 'Product Offering Template To Billing Specification',
							});
							return false;
						}
					} else {
						this.billingSpecMessage = this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
							type: 'Product Offering Template To Billing Specification',
						});
						return false;
					}
				}
			}
			this.billingSpecMessage = null;
			return true;
		},
		createTemplateRule() {
			let result = true;
			if (!this.template) {
				this.resultErrorMessage = this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
					type: 'Product Offering Template',
				});
				result = false;
			} else if (!this.templateDetailsRule()) {
				this.resultErrorMessage = this.templateErrorMessage;
				result = false;
			} else if (!this.billingSpecsRules()) {
				this.resultErrorMessage = this.billingSpecMessage;
				result = false;
			}
			return result;
		},
		templateUpdatedForWizard(value) {
			this.template = cloneDeep(value.entity);
			this.invalid = value.invalid;
			this.draftCollection['0'] = cloneDeep(value.entity);
			this.updateDraft();
			this.$emit('update');
		},
		getUniqueItems(currentValue, field, items) {
			if (this.billingSpecsLinks.length === 1 || !this.isSaleTypeTemplate) {
				return items;
			}
			let result = [];
			if (currentValue) {
				result.push(items.find((el) => el.id === currentValue));
			}
			result.push(
				...items.filter((el) => this.billingSpecsLinks.every((el1) => el1[field] !== el.id))
			);
			return result;
		},
		create() {
			this.busy = true;
			RepositoryFactory.get('repoProductOfferingTemplate')
				.create(this.template)
				.then((response) => {
					let template = response.data;
					if (
						this.billingSpecsLinks.filter(
							(billingSpecLink) => billingSpecLink.billingSpecificationId
						).length
					) {
						let templateToBillingSpecRepository = RepositoryFactory.get(
							'repoProductOfferingTemplateToBillingSpecification'
						);
						Promise.all(
							this.billingSpecsLinks
								.filter((billingSpecLink) => billingSpecLink.billingSpecificationId)
								.map((spec) => {
									spec['productOfferingTemplateId'] = template.id;
									return templateToBillingSpecRepository.create(spec, template.id);
								})
						)
							.then((_) => {
								this.$emit('created', template);
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							});
					} else {
						this.$emit('created', template);
					}
					store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingTemplate');
					this.$emit('entityCreated', {
						entity: template,
						navigateToEntity: true,
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.busy = false;
				});
		},
		addSpec() {
			this.billingSpecsLinks.push({
				billingSpecificationId: null,
				tangibleProductSaleTypeId: null,
			});
		},
		removeSpec(link, validate) {
			this.billingSpecsLinks.splice(link, 1);
			validate();
		},
		lookupBillingSpecs() {
			this.$store.dispatch('catalog/refreshBilling');
		},
		handleCancelCreation() {
			this.$emit('actionDiscardCreateEditEntity');
		},
		lookupSaleTypes() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'TangibleProductSaleType');
		},
		isSaleTypeWithoutInstallment(billingSpecLink) {
			let selectedSaleType = this.computedSaleTypesMap.get(
				billingSpecLink.tangibleProductSaleTypeId
			);
			return !selectedSaleType?.isWithInstallments;
		},
		getBillingSpecs(billingSpecLink) {
			return BillingSpecsToTemplateCollectionManagement.getBillingSpecs(
				billingSpecLink,
				this.isSaleTypeTemplate,
				this.isOneTimeCharge,
				this.isTLO
			);
		},
		updateDraft() {
			this.$emit('draftUpdated', this.draftCollection);
		},
		initDraftData() {
			if (this.draftData) {
				if (this.draftData['0']) {
					this.formDefaultValues = this.draftData['0'];
				}
				if (this.draftData['1']) {
					this.billingSpecsLinks.push(...this.draftData['1']);
				}
			}
		},
	},
};
</script>
