<template>
	<div>
		<advanced-stepper
			:steps="computedSteps"
			:action-label="$t('app.label.CREATE_ACTION')"
			:permission-type="
				isOneTime ? 'ProdOfferingPriceChargeOneTimePlan' : 'ProdOfferingPriceChargePlan'
			"
			:start-from-step="startFromStep"
			@stepSelected="validateFn"
			@stepperExecuteAction="handleCreate"
			@cancel="handleCancelCreation"
		>
			<template v-slot:step.productOffering>
				<v-row>
					<v-col xl="4" lg="4" md="6" sm="12">
						<entity-form-reference-field
							:value="internalProductOffering"
							:form-field="poField"
							:label="$t(`app.dynamic.types.short.ProductOffering`)"
							:errors="computedProductOfferingErrors"
							filled
							rounded
							:disabled="!!(productOffering && productOffering.id)"
							@input="handleProductOfferingChange"
						/>
					</v-col>
				</v-row>
			</template>

			<template v-slot:stepAppend.productOffering>
				<div v-if="internalProductOffering" class="body-1 ml-2">
					{{ `[${internalProductOffering.name}]` }}
				</div>
			</template>

			<template v-slot:step.details="{ validate }">
				<entity-form
					ref="details"
					:action-override="action"
					:details-fields-name="computedDetailsFormName"
					disable-controls
					:default-values-locked="false"
					:dynamic-hide-and-nullify-config="dynamicHideInDetailsConfig"
					:default-values="computedDetailsDefaultValues"
					:reference-query-filters="computedTangibleProductSaleTypeFilter"
					:entity-name-generation-fn="generateName"
					@entity-updated-with-validators="handleDetailsUpdate($event, validate)"
				>
					<template
						v-if="isWithSaleType"
						v-slot:customNotValidated.tangibleProductSaleTypeId="{
							label,
							formField,
							simpleSetter,
							simpleGetter,
							fieldBlur,
							errors,
							disabled,
						}"
					>
						<entity-form-field
							:value="simpleGetter(formField.value)"
							:form-field="{ ...formField, type: 'reference', vee: 'required', returnObject: true }"
							:label="label"
							:errors="errors"
							:disabled="disabled"
							filled
							rounded
							@input="handleSelectSaleType($event, formField, simpleSetter)"
							@blur="fieldBlur"
						/>
					</template>
				</entity-form>
			</template>

			<template v-slot:step.conditions="{ validate }">
				<entity-form
					ref="conditions"
					:action-override="action"
					:details-fields-name="computedConditionsFormName"
					disable-controls
					:reference-query-filters="{
						pricePolicyConditionIds: computedPricePolicyConditionsFilter,
					}"
					@entity-updated-with-validators="handleConditionsUpdate($event, validate)"
				/>
			</template>

			<template v-slot:step.price="{ validate }">
				<entity-form
					ref="price"
					:action-override="action"
					:details-fields-name="computedPriceFormName"
					disable-controls
					:default-values="computedPriceDefaultValues"
					@entity-updated-with-validators="handlePriceUpdate($event, validate)"
				/>
			</template>

			<template v-slot:step.downPayment="{ validate }">
				<entity-form
					ref="downPayment"
					:action-override="action"
					details-fields-name="formProdOfferingPriceChargeOneTimePlanWizardDownPayment"
					disable-controls
					@entity-updated-with-validators="handleDownPaymentUpdate($event, validate)"
				/>
			</template>
		</advanced-stepper>
	</div>
</template>

<script>
import AdvancedStepper from '@/components/commons/utils/AdvancedStepper';
import EntityForm from '@/components/commons/EntityForm';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import EntityFormField from '@/components/commons/EntityFormField';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';
import cloneDeep from 'lodash-es/cloneDeep';
import { mapGetters } from 'vuex';

export default {
	name: 'ProductOfferingPricePlanUnifiedWizard',
	components: {
		EntityFormField,
		EntityFormReferenceField,
		EntityForm,
		AdvancedStepper,
	},
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
		oldPricePlan: {
			type: Object,
		},
	},
	data() {
		return {
			internalProductOffering: null,
			hasQuantityCharacteristic: false,
			productOfferingValid: true,
			startFromStep: 0,
			isOneTime: false,
			isWithSaleType: false,
			isWithInstallments: false,
			action: 'create',
			detailsData: null,
			detailsValid: true,
			startDate: null,
			selectedSaleType: null,
			conditionsData: null,
			conditionsValid: true,
			priceData: null,
			priceValid: true,
			downPaymentData: null,
			downPaymentValid: true,
			steps: [
				{
					textLocalizationKey: 'app.label.PRODUCT_OFFERING',
					name: 'productOffering',
					rules: [
						() => {
							return this.productOfferingValid;
						},
					],
				},
				{
					textLocalizationKey: 'app.label.DETAILS',
					name: 'details',
					rules: [
						() => {
							return this.detailsValid;
						},
					],
				},
				{
					textLocalizationKey: 'app.label.CONDITIONS',
					name: 'conditions',
					rules: [
						() => {
							return this.conditionsValid;
						},
					],
				},
				{
					textLocalizationKey: 'app.label.PRICE',
					name: 'price',
					rules: [
						() => {
							return this.priceValid;
						},
					],
				},
				{
					textLocalizationKey: 'app.label.INSTALLMENTS',
					name: 'downPayment',
					rules: [
						() => {
							return this.downPaymentValid;
						},
					],
				},
			],
			dynamicHideInDetailsConfig: {
				tangibleProductSaleTypeId: (_) => {
					if (this.isWithSaleType) return true;
				},
				quantityPriceCalculationType: (_) => {
					if (this.hasQuantityCharacteristic) return true;
				},
			},
			poField: {
				type: 'reference',
				referenceRepositoryName: 'repoProductOffering',
				returnObject: true,
			},
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedSteps() {
			return this.steps.filter((el) => {
				if ((!this.isOneTime || !this.isWithInstallments) && el.name === 'downPayment') {
					return false;
				}

				return true;
			});
		},
		computedPricePolicyConditionsFilter() {
			return `productOfferingTemplateId==${this.internalProductOffering?.templateId}`;
		},
		computedTangibleProductSaleTypeFilter() {
			return this.isOneTime
				? {
						tangibleProductSaleTypeId: 'productType==ONE_TIME_CHARGE',
				  }
				: {
						tangibleProductSaleTypeId: 'productType==PRODUCT_TYPE_STANDARD',
				  };
		},
		computedDetailsDefaultValues() {
			if (this.oldPricePlan) {
				let temp = cloneDeep(this.oldPricePlan);
				delete temp['availableFrom'];
				delete temp['availableTo'];
				delete temp['name'];
				return temp;
			}

			let result = {
				productOfferingId: this.internalProductOffering?.id,
			};

			return result;
		},
		computedPriceDefaultValues() {
			let result = {};

			if (this.isOneTime) {
			} else {
				result['appliedFrom'] = this.startDate;
			}

			return result;
		},
		computedDetailsFormName() {
			return this.isOneTime
				? 'formProdOfferingPriceChargeOneTimePlanWizardDetails'
				: 'formProdOfferingPriceChargePlanWizardDetails';
		},
		computedConditionsFormName() {
			return this.isOneTime
				? 'formProdOfferingPriceChargeOneTimePlanWizardConditions'
				: 'formProdOfferingPriceChargePlanWizardConditions';
		},
		computedPriceFormName() {
			return this.isOneTime
				? 'formProdOfferingPriceChargeOneTimePlanWizardPrice'
				: 'formProdOfferingPriceChargeComposite';
		},
		computedValid() {
			let result = this.detailsValid && this.conditionsValid && this.priceValid;

			if (this.isWithInstallments) {
				return result && this.downPaymentValid;
			}

			return result;
		},
		computedProductOfferingErrors() {
			if (this.internalProductOffering) return [];

			// eslint-disable-next-line @intlify/vue-i18n/no-missing-keys
			let message = this.$t('validations.messages.required', {
				_field_: this.$t(`app.dynamic.types.short.ProductOffering`),
			});
			return [message];
		},
	},
	mounted() {
		if (this.productOffering) {
			this.handleProductOfferingChange(this.productOffering);
			this.fetch();
			this.startFromStep = 1;
		}
	},
	methods: {
		fetch() {},
		validateFn() {
			this.$refs?.details?.handleEntityChange();
			this.$refs?.conditions?.handleEntityChange();
			this.$refs?.price?.handleEntityChange();
			this.$refs?.downPayment?.handleEntityChange();
		},
		handleProductOfferingChange(event) {
			this.isOneTime = !!event?.productOfferingTemplate?.['isOneTimeOffering'];
			this.isWithSaleType = !!event?.productOfferingTemplate?.['isProductWithSaleType'];
			if (event?.id) {
				this.productOfferingValid = true;
			} else {
				this.productOfferingValid = false;
			}
			this.internalProductOffering = event;
			if (!this.isOneTime) {
				this.getQuantityCharacteristic();
			}
		},
		handleDetailsUpdate(event, validate) {
			this.detailsValid = !!event?.validation?.valid;
			this.detailsData = event?.entity;
			this.startDate = event?.entity?.availableFrom;
			validate();
		},
		handleSelectSaleType(event, formField, simpleSetter) {
			simpleSetter(formField.value, event ? event.id : null);
			if (event?.['isWithInstallments']) {
				this.isWithInstallments = true;
			} else {
				this.isWithInstallments = false;
			}
			this.selectedSaleType = event;
		},
		handleConditionsUpdate(event, validate) {
			this.conditionsValid = !!event?.validation?.valid;
			this.conditionsData = event?.entity;
			validate();
		},
		handlePriceUpdate(event, validate) {
			this.priceValid = !!event?.validation?.valid;
			this.priceData = event?.entity;
			validate();
		},
		handleDownPaymentUpdate(event, validate) {
			this.downPaymentValid = !!event?.validation?.valid;
			this.downPaymentData = event?.entity;
			validate();
		},
		handleCancelCreation() {
			this.$emit('actionDiscardCreateEditEntity');
		},
		generateName(entity, entityDelta) {
			return `${this.internalProductOffering?.name} ${
				this.isOneTime ? 'One Time Price' : 'Periodic Price'
			} ${
				entity['availableFrom'] ? this.$moment(entity['availableFrom']).format('MM-DD-YYYY') : ''
			} ${this.isWithSaleType && this.selectedSaleType ? this.selectedSaleType.name : ''}`;
		},
		handleCreate() {
			if (this.oldPricePlan) {
				if (this.isOneTime) {
					this.closeOldOneTime().then(() => {
						this.createOneTime();
					});
				} else {
					this.closeOldPeriodic().then(() => {
						this.createPeriodic();
					});
				}
			} else {
				if (this.isOneTime) {
					this.createOneTime();
				} else {
					this.createPeriodic();
				}
			}
		},
		createPeriodic() {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargePlan'))
				.createWithOpts({
					payload: {
						...this.detailsData,
						...this.conditionsData,
					},
				})
				.then((pricePlanResponse) => {
					RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargeComposite'))
						.createWithOpts({
							payload: {
								...this.priceData,
								prodOfferingPriceChargePlanId: pricePlanResponse.data.id,
							},
						})
						.then((response) => {
							this.$emit('entityCreated', {
								entity: pricePlanResponse.data,
								navigateToEntity: true,
							});
							EventBus.$emit('refreshEntityList', 'ProdOfferingPriceChargePlan');
						})
						.catch((priceCompositeError) => {
							EventBus.$emit('global-error', priceCompositeError);
						});
				})
				.catch((pricePlanError) => {
					EventBus.$emit('global-error', pricePlanError);
				});
		},
		createOneTime() {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargeOneTimePlan'))
				.createWithOpts({
					payload: {
						...this.detailsData,
						...this.conditionsData,
						...this.priceData,
						...this.downPaymentData,
					},
				})
				.then((response) => {
					this.$emit('entityCreated', {
						entity: response.data,
						navigateToEntity: true,
					});
					EventBus.$emit('refreshEntityList', 'ProdOfferingPriceChargeOneTimePlan');
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		closeOldPeriodic() {
			return new Promise((resolve) => {
				let availableTo = (this.$moment(this.detailsData.availableFrom).unix() - 60) * 1000;

				RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargePlan'))
					.updateWithOpts({
						id: this.oldPricePlan.id,
						payload: {
							availableTo: this.$moment(availableTo),
						},
					})
					.then((response) => {
						resolve(response.data);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			});
		},
		closeOldOneTime() {
			return new Promise((resolve) => {
				let availableTo = (this.$moment(this.detailsData.availableFrom).unix() - 60) * 1000;

				RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargeOneTimePlan'))
					.updateWithOpts({
						id: this.oldPricePlan.id,
						payload: {
							availableTo: this.$moment(availableTo),
						},
					})
					.then((response) => {
						resolve(response.data);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			});
		},
		getQuantityCharacteristic() {
			if (this.internalProductOffering) {
				let templateId = this.internalProductOffering.templateId;
				RepositoryFactory.get('repoProdOfferingCharInvolvement')
					.getMergedByCRId({
						changeRequestId: this.getSelectedChangeRequestId,
						parentId: templateId,
					})
					.then((response) => {
						let involvements = response.data;
						involvements = involvements.filter((el) => {
							return el['isQuantityCharacteristic'];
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
