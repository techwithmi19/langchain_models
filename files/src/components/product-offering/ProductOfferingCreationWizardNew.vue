<template>
	<advanced-stepper
		:steps="computedSteps"
		:action-label="$t('app.label.CREATE_ACTION')"
		permission-type="ProductOffering"
		@stepSelected="validateFn"
		@stepperExecuteAction="handleCreate"
		@cancel="handleCancelCreation"
	>
		<template v-slot:step.template>
			<entity-form-reference-field
				:value="productOfferingTemplate"
				:form-field="{
					value: '',
					type: 'reference',
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					returnObject: true,
				}"
				:label="`${$t('app.entity.PRODUCT_OFFERING_TEMPLATE')}*`"
				:errors="computedTemplateErrors"
				:disabled="!!(template && template.id)"
				filled
				rounded
				@input="handleSelectTemplate"
			/>
		</template>

		<template v-slot:step.details="{ validate }">
			<entity-form
				ref="details"
				permission-type="ProductOffering"
				disable-controls
				details-fields-name="formProductOfferingWizardDetails"
				action-override="create"
				:default-values="computedDetailsDefaults"
				@entity-updated-with-validators="handleDetailsUpdate($event, validate)"
			/>
		</template>

		<template v-slot:step.catalogs="{ validate }">
			<product-offering-wizard-catalog-component @input="handleCatalogsUpdate($event, validate)" />
		</template>

		<template v-slot:step.defaultPrice="{ validate }">
			<template v-if="computedDefaultPricingConfig === 'granular'">
				<product-offering-wizard-default-granular-price-component
					v-if="productOfferingTemplate"
					ref="defaultPrices"
					:product-offering-template="productOfferingTemplate"
					@input="handleGranularPriceUpdate($event, validate)"
				/>
				<template v-else>
					<v-alert
						type="warning"
						colored-border
						border="left"
						color="orange"
						class="inner-card-shadow"
					>
						{{ $t('app.label.SELECT_PRODUCT_OFFERING_TEMPLATE') }}
					</v-alert>
				</template>
			</template>
			<template v-else>
				<product-offering-wizard-default-price-plan-component
					v-if="productOfferingTemplate"
					ref="defaultPricePlan"
				/>
				<template v-else>
					<v-alert
						type="warning"
						colored-border
						border="left"
						color="orange"
						class="inner-card-shadow"
					>
						{{ $t('app.label.SELECT_PRODUCT_OFFERING_TEMPLATE') }}
					</v-alert>
				</template>
			</template>
		</template>
	</advanced-stepper>
</template>

<script>
import AdvancedStepper from '@/components/commons/utils/AdvancedStepper';
import EntityForm from '@/components/commons/EntityForm';
import ProductOfferingWizardCatalogComponent from '@/components/product-offering/offering-creation-wizard/ProductOfferingWizardCatalogComponent';
import { mapGetters } from 'vuex';
import Formatters from '@/utils/Formatters';
import ProductOfferingWizardDefaultGranularPriceComponent from '@/components/product-offering/offering-creation-wizard/ProductOfferingWizardDefaultGranularPriceComponent';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import ProductOfferingWizardDefaultPricePlanComponent from './offering-creation-wizard/ProductOfferingWizardDefaultPricePlanComponent';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
export default {
	name: 'ProductOfferingCreationWizardNew',
	components: {
		EntityFormReferenceField,
		ProductOfferingWizardDefaultPricePlanComponent,
		ProductOfferingWizardDefaultGranularPriceComponent,
		ProductOfferingWizardCatalogComponent,
		EntityForm,
		AdvancedStepper,
	},
	props: {
		template: {
			type: Object,
		},
		tangibleProduct: {
			type: Object,
		},
		creationEvent: {
			type: String,
		},
	},
	data() {
		return {
			productOfferingTemplate: null,
			productOfferingTemplateValid: true,
			templateWasSelected: false,
			productCatalogs: [],
			productCatalogsValid: false,
			detailData: null,
			detailsValid: true,
			priceData: null,
			priceValid: true,
			steps: [
				{
					name: 'template',
					textLocalizationKey: 'app.label.TEMPLATE',
					rules: [
						() => {
							return this.productOfferingTemplateValid;
						},
					],
				},
				{
					name: 'details',
					textLocalizationKey: 'app.label.DETAILS',
					rules: [
						() => {
							return this.detailsValid;
						},
					],
				},
				{
					name: 'catalogs',
					textLocalizationKey: 'app.label.CATALOG_LINKS',
					rules: [
						() => {
							return this.productCatalogsValid;
						},
					],
				},
				{
					name: 'defaultPrice',
					textLocalizationKey: 'app.label.DEFAULT_PRICE',
					rules: [
						() => {
							return this.priceValid;
						},
					],
				},
			],
		};
	},
	computed: {
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
			getDefaultPricing: 'getDefaultPricing',
		}),
		computedSteps() {
			return this.steps.filter((el) => {
				if (!this.computedIsSaleableStandalone && el.name === 'catalogs') {
					return false;
				}
				if (
					(this.computedDefaultPricingConfig === 'pricePlans' ||
						this.computedDefaultPricingConfig === 'both') &&
					el.name === 'defaultPrice'
				) {
					return false;
				}
				return true;
			});
		},
		computedDetailsDefaults() {
			return {
				templateId: this.productOfferingTemplate?.id,
				tangibleProductId: this.tangibleProduct?.id,
			};
		},
		computedIsProductWithSaleType() {
			return !!this.productOfferingTemplate?.['isProductWithSaleType'];
		},
		computedIsOneTimeOffering() {
			return !!this.productOfferingTemplate?.['isOneTimeOffering'];
		},
		computedIsSaleableStandalone() {
			return !!this.productOfferingTemplate?.['isSaleableStandAlone'];
		},
		computedTemplateErrors() {
			if (!this.productOfferingTemplate && this.templateWasSelected) {
				return ['Product Offering Template is required'];
			} else {
				return null;
			}
		},
		computedDefaultPricingConfig() {
			return this.getDefaultPricing;
		},
	},
	mounted() {
		if (this.template) {
			this.handleSelectTemplate(this.template);
		}
	},
	methods: {
		handleSelectTemplate(event) {
			this.productOfferingTemplate = event;
			this.productOfferingTemplateValid = !!event;
			this.templateWasSelected = true;
		},
		handleCatalogsUpdate(event, validate) {
			this.productCatalogs = event;
			this.productCatalogsValid = event && event.length > 0;
			validate();
		},
		handleDetailsUpdate(event, validate) {
			this.detailsValid = !!event?.validation?.valid;
			this.detailsData = event?.entity;
			validate();
		},
		handleGranularPriceUpdate(event, validate) {
			this.priceData = event.entity?.prices?.map((el) => {
				return {
					priceKey: {
						priceListId: event.entity.priceListId,
						currencyId: event.entity.currencyId,
						prodOfferingPriceSpecId: el.priceSpecification?.id,
						isDefault: true,
						isBase: true,
						tangibleProductSaleTypeId: el.tangibleProductSaleTypeId
							? el.tangibleProductSaleTypeId
							: null,
					},
					priceSpecName: el?.['priceSpecification']?.['name'],
					priceItem: {
						amount: el.amount,
						revenueCodeId: el.revenueCodeId ? el.revenueCodeId : null,
					},
				};
			});
			this.priceValid = event.validation.valid;
			validate();
		},
		validateFn() {
			this.productOfferingTemplateValid = !!this.productOfferingTemplate;
			this.$refs?.details?.handleEntityChange();
			this.$refs?.defaultPrices?.validate();
			this.productCatalogsValid = this.productCatalogs && this.productCatalogs.length > 0;
		},
		handleCreate() {
			let payload = {
				...this.detailsData,
				templateId: this.productOfferingTemplate.id,
			};
			RepositoryFactory.get('repoProductOffering')
				.createWithOpts({
					payload: payload,
				})
				.then((response) => {
					let createdOffer = response.data;

					this.priceData?.forEach((price, index) => {
						let priceKeyName = `${createdOffer.name} ${price.priceSpecName} PK Default Base`;
						let pricePayload = {
							...price.priceKey,
							name: priceKeyName,
							availableFrom: createdOffer.availableFrom,
							prodOfferingId: createdOffer.id,
						};

						RepositoryFactory.get('repoProdOfferingPriceChargeKey')
							.createWithOpts({
								payload: pricePayload,
							})
							.then((priceKeyResponse) => {
								let priceKeyId = priceKeyResponse.data.id;

								RepositoryFactory.get('repoProdOfferingPriceChargeItem')
									.createWithOpts({
										payload: {
											...price.priceItem,
											priceKeyId: priceKeyId,
											appliedFrom: this.$moment(createdOffer.availableFrom).format(
												Formatters.DATE_FORMAT
											),
										},
									})
									.then((_) => {})
									.catch((errorPriceItem) => {
										EventBus.$emit('global-error', errorPriceItem);
									});
							})
							.catch((errorPriceKey) => {
								EventBus.$emit('global-error', errorPriceKey);
							});
					});

					this.productCatalogs?.forEach((catalog) => {
						RepositoryFactory.get('repoProductCatalogSubProdCatProdOffer')
							.createWithOpts({
								payload: {
									productOfferingId: createdOffer.id,
								},
								parentId: catalog,
							})
							.then((_) => {})
							.catch((errorCatalog) => {
								EventBus.$emit('global-error', errorCatalog);
							});
					});

					this.$emit('productOfferingCreated', createdOffer);
					this.$emit('entityCreated', {
						entity: createdOffer,
						navigateToEntity: true,
					});
					if (this.creationEvent) {
						EventBus.$emit(this.creationEvent, createdOffer);
					}
				})
				.catch((errorProductOffering) => {
					EventBus.$emit('global-error', errorProductOffering);
				})
				.finally((_) => {
					this.busy = false;
				});
		},
		handleCancelCreation() {
			this.$emit('actionDiscardCreateEditEntity');
		},
	},
};
</script>

<style scoped></style>
