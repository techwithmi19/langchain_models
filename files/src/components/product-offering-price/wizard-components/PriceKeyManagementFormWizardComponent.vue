<template>
	<div>
		<entity-form
			ref="form"
			details-fields-name="formProdOfferingPriceChargeKey"
			:action-override="actionOverride"
			:input-entity="priceKey"
			:default-values="defaultValues"
			:default-values-locked="false"
			:dynamic-hide-and-nullify-config="formHideConfig"
			:dynamic-disable-and-nullify-config="formDisableConfig"
			:highlighted-fields="businessAction === 'version' ? highlights : null"
			wizard-mode
			permission-type="ProdOfferingPriceChargeKey"
			:draft-values="draftValues"
			@entity-updated-with-validators="$emit('priceKeyUpdated', $event)"
		>
			<template
				v-slot:custom.prodOfferingPricePolicyConditionIds="{
					entity,
					label,
					errors,
					disabled,
					readonly,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					fieldBlur,
				}"
			>
				<entity-reference-field-autocomplete
					v-model="entity['prodOfferingPricePolicyConditionIds']"
					:label="label"
					:items="pricePolicyConditions"
					item-value="id"
					item-text="name"
					multiple
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					@blur="fieldBlur($event)"
				/>
			</template>

			<template
				v-slot:custom.alternatePriceKeyId="{
					entity,
					label,
					errors,
					disabled,
					readonly,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					fieldBlur,
				}"
			>
				<entity-reference-field-autocomplete
					v-model="entity['alternatePriceKeyId']"
					:label="label"
					:items="alternatePriceKeys"
					item-value="id"
					item-text="name"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					@handleEntityReferenceFieldLookup="fetchAlternatePriceKeys"
					@blur="fieldBlur($event)"
				/>
			</template>

			<template
				v-slot:custom.tangibleProductSaleTypeId="{
					label,
					errors,
					disabled,
					readonly,
					fieldBlur,
					simpleSetter,
					simpleGetter,
					formField,
				}"
			>
				<price-key-tangible-product-sale-type-component
					:value="simpleGetter('tangibleProductSaleTypeId')"
					:template-id="computedTemplateId"
					:label="label"
					:error-messages="errors"
					:disabled="disabled"
					:readonly="readonly"
					:form-field="formField"
					@input="simpleSetter('tangibleProductSaleTypeId', $event)"
					@blur="fieldBlur($event)"
				/>
			</template>
		</entity-form>
		<v-btn color="primary" @click="nextStep">
			{{ $t('app.label.NEXT') }}
		</v-btn>
	</div>
</template>

<script>
import EntityForm from '../../commons/EntityForm';
import EntityReferenceFieldAutocomplete from '../../commons/EntityReferenceFieldAutocomplete';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters, mapState } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import PriceKeyTangibleProductSaleTypeResolver from '@/components/product-offering-price/PriceKeyTangibleProductSaleTypeComponent';
import PriceKeyTangibleProductSaleTypeComponent from '@/components/product-offering-price/PriceKeyTangibleProductSaleTypeComponent';

export default {
	name: 'PriceKeyManagementFormWizardComponent',
	components: {
		PriceKeyTangibleProductSaleTypeComponent,
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [globalFetchMixin, PriceKeyTangibleProductSaleTypeResolver],
	props: {
		productOffering: {
			type: Object,
		},
		priceKey: {
			type: Object,
		},
		actionOverride: {
			type: String,
		},
		productWithSaleType: {
			type: Boolean,
		},
		defaultValues: {
			type: Object,
		},
		businessAction: {
			type: String,
		},
		draftValues: {
			type: Object,
		},
	},
	data() {
		return {
			pricePolicyConditions: [],
			alternatePriceKeys: [],
			pricePolicyVariables: [],
			selectionFetchMode: null,
			selectionFetchModeId: null,
			subscription: null,
			highlights: {
				availableFrom: {
					class: 'yellow lighten-4',
				},
			},
		};
	},
	computed: {
		...mapState('catalog', ['fetchMode', 'fetchModeId', 'references']),
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValues: 'getStoreReferenceValues',
		}),
		formHideConfig() {
			return {
				installmentDetailsId: () => this.productWithSaleType,
				tangibleProductSaleTypeId: () => this.productWithSaleType,
			};
		},
		formDisableConfig() {
			let _this = this;
			return {
				adpId: (entity) => {
					if (entity.prodOfferingPriceSpecId) {
						let spec = this.computedPriceSpecifications.find((el1) => {
							return el1.id === entity.prodOfferingPriceSpecId;
						});
						return spec.priceType === _this.enums.PRICE_SPECIFICATION_TYPE.RECURRENT;
					}
					return true;
				},
			};
		},
		computedTemplateId() {
			return this.productOffering?.templateId;
		},
		computedPriceSpecifications() {
			return this.getStoreReferenceValues('ProdOfferingPriceSpecification'); //, this.selectedChangeRequest);
		},
	},
	watch: {
		productOffering: {
			handler(value) {
				if (value) {
					this.fetchPricePolicyConditions();
					this.fetchAlternatePriceKeys();
					this.setMandatorySaleType(this.productWithSaleType);
				}
			},
			deep: true,
		},
		productWithSaleType(value) {
			this.setMandatorySaleType(value);
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.fetchPricePolicyConditions();
				this.fetchAlternatePriceKeys();
			}
		});
	},
	mounted() {
		this.fetchPricePolicyConditions();
		this.fetchAlternatePriceKeys();
		this.setMandatorySaleType(this.productWithSaleType);
	},
	methods: {
		setMandatorySaleType(productWithSaleType) {
			let formRef = this.$refs.form;
			if (!productWithSaleType) {
				formRef.editFieldConfiguration('tangibleProductSaleTypeId', 'vee', null, false);
			} else {
				formRef.editFieldConfiguration('tangibleProductSaleTypeId', 'vee', 'required', false);
			}
		},
		fetchPricePolicyConditions() {
			if (this.productOffering && this.selectedChangeRequest) {
				RepositoryFactory.get('repoProductOfferingTemplate')
					.getPOPPolicyConditions(
						this.productOffering['templateId'],
						'mergedChangeRequest',
						this.selectedChangeRequest.id
					)
					.then((response) => {
						this.pricePolicyConditions = response.data;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		fetchAlternatePriceKeys() {
			if (this.productOffering) {
				let lFetchMode = this.selectionFetchMode ? this.selectionFetchMode : this.fetchMode;
				let lFetchModeId = this.selectionFetchMode ? this.selectionFetchModeId : this.fetchModeId;
				this.globalFetch(
					'repoProductOfferingSubPriceKey',
					lFetchMode,
					lFetchModeId,
					this.productOffering['id']
				)
					.then((response) => {
						this.alternatePriceKeys = response.data.filter((el) => {
							return el['isAlternate'];
						});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		nextStep() {
			this.$refs.form.handleEntityChange();
			this.$emit('nextStep');
		},
	},
};
</script>

<style scoped></style>
