<template>
	<div class="otc-pricing-create-form">
		<entity-banner
			v-if="invoiceByBrandDisabled"
			class="mb-2"
			banner-width="100%"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			:banner-text="$t('app.label.tmo.OTC_BRAND_BANNER')"
		/>
		<entity-form
			ref="OTCFeeConfigurationForm"
			details-fields-name="formOTCFeeConfiguration"
			:action-override="actionOverride"
			:input-entity="OTCFeeConfiguration"
			:tab-restriction="TAB_RESTRICTION_OTC_CONFIGURATION"
			:dynamic-hide-and-nullify-config="hideNullifyConfig"
			@entity-updated-field="handleEntityUpdated"
			@input="handleInput"
			disable-controls
		>
			<template
				v-slot:custom.otcFee="{
					label,
					disabled,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					setter,
					fieldBlur,
					simpleGetter,
					formField,
				}"
			>
				<entity-reference-field-autocomplete
					:value="simpleGetter('otcFee')"
					:items="otcFeeValues"
					:label="label"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					hide-refresh
					return-object
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
			<template
				v-slot:custom.chargeOtcFee="{
					label,
					disabled,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					setter,
					fieldBlur,
					simpleGetter,
					formField,
				}"
			>
				<entity-reference-field-autocomplete
					:value="simpleGetter('chargeOtcFee')"
					:items="chargeOtcFee"
					:label="label"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					hide-refresh
					return-object
					@input="handleChargeOtcFeeUpdate"
					@blur="fieldBlur(formField)"
				/>
			</template>
			<template
				v-slot:custom.glMapping="{
					label,
					disabled,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					setter,
					fieldBlur,
					simpleGetter,
					formField,
				}"
			>
				<entity-reference-field-autocomplete
					:value="selectedGlMapping"
					:items="glMapping"
					:label="label"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					hide-refresh
					return-object
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
			<template
				v-slot:custom.defaultTaxCategory="{
					label,
					disabled,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					setter,
					fieldBlur,
					simpleGetter,
					formField,
				}"
			>
				<entity-reference-field-autocomplete
					:value="defaultTaxCategory"
					:items="defaultTaxCategoryValues"
					:label="label"
					:disabled="disabled"
					:readonly="readonly"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					hide-refresh
					return-object
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
		</entity-form>
	</div>
</template>

<script lang="ts">
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { isEmpty } from 'lodash-es';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { PRICING_OTC_VOICE_OR_DATA_ENABLED } from '@/utils/mixins/enums/price/pricePlansEnum';
import { PRICING_OTC_TIER_LEVEL } from '@/utils/mixins/enums/price/pricePlansEnum';
import { namespace } from 'vuex-class';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { cloneDeep } from 'lodash-es';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const changeRequest = namespace('changeRequest');
const dictionary = namespace('dictionary');
@Component({
	components: {
		EntityForm,
		EntityReferenceFieldAutocomplete,
		EntityBanner,
	},
})
export default class OTCConfigurationCreateMode extends Vue {
	@Prop() readonly step!: any;
	@Prop() readonly editOtc!: any;
	@Prop() readonly existingOTCS!: any;

	@changeRequest.Getter
	getChangeSetPayloadsByAction!: any;
	@dictionary.Getter
	public getDictionaryListValueText!: any;
	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;
	@changeRequest.Getter
	public getChangeRequest!: any;
	@changeRequest.Getter
	public getPartnerBilling!: any;
	@changeRequest.Getter
	public getCurrentPartner!: any;
	public selectedOTCFee: any = null;
	/* LOCAL VARIABLES */
	public OTCFeeConfiguration: any = {};
	public selectedOTCFeeId: any = {};
	public chargeOtcFee: any = [];
	public selectedChargeOtcFee: any = null;
	public glMapping: any = [];
	public selectedGlMapping: any = {};
	public otcFeeValues: any = [];
	public defaultTaxCategoryValues: any = [];
	public selectedOTCFeeName: any = {};
	public defaultTaxCategory: any = null;
	public voiceOrData: any = null;
	public otcTierLevel: any = null;
	public entity: any = null;
	public TAB_RESTRICTION_OTC_CONFIGURATION: string = TAB_RESTRICTION_KEYS.OTC_FEE_CONFIGURATION;

	@Watch('step')
	onStepChanged(nextStep, prevStep) {
		if (prevStep === 1 && nextStep === 2) {
			this.save();
		}
	}

	@Watch('editOtc')
	onEditChange(editOtc) {
		this.setEditMode(editOtc);
	}

	@Watch('otcTierLevel')
	disableNext() {
		let valid = false;
		if (this.otcTierLevel !== null && !this.invoiceByBrandDisabled) {
			valid = true;
		}
		this.$emit('nextStepValidationChange', valid);
	}

	get actionOverride(): string {
		return isEmpty(this.editOtc) ? 'create' : 'edit';
	}

	get hideNullifyConfig() {
		return {
			validFrom: () => false,
		};
	}

	handleInput(entity) {
		if (entity['otcTierLevel'] === null) {
			this.otcTierLevel = null;
		}

		if (entity['otcFee'] === null) {
			this.selectedOTCFeeName = null;
			this.selectedOTCFeeId = null;
			this.defaultTaxCategory = null;
			this.selectedGlMapping = null;
		}

		if (entity['voiceOrData'] === null && this.selectedOTCFeeName !== null) {
			this.voiceOrData = null;
			this.setDefaultTaxValue(this.selectedOTCFeeName);
		}
	}

	handleChargeOtcFeeUpdate(value) {
		this.selectedChargeOtcFee = value;
	}

	handleEntityUpdated({ formFieldValue, entity }) {
		this.entity = cloneDeep(entity);

		if (formFieldValue === 'otcFee' && !isEmpty(entity.otcFee)) {
			this.selectedOTCFeeId = entity.otcFee.id;
			this.selectedOTCFeeName = entity.otcFee.name;
			this.getOTCChargeFeeNames(this.selectedOTCFeeId);
			this.getGLMapping(this.selectedOTCFeeId);
			this.updateDefaultTaxCode();
		}

		if (formFieldValue === 'voiceOrData') {
			this.voiceOrData = entity['voiceOrData'];
			this.updateDefaultTaxCode();
		}

		if (formFieldValue === 'otcTierLevel') {
			this.otcTierLevel = entity['otcTierLevel'];
		}
		this.$refs?.OTCFeeConfigurationForm?.$refs?.observer?.validate().then((valid) => {
			this.$emit('nextStepValidationChange', valid);
		});
	}

	updateDefaultTaxCode() {
		if (this.voiceOrData !== undefined && this.voiceOrData !== null) {
			this.voiceOrData === PRICING_OTC_VOICE_OR_DATA_ENABLED.VOICE_ENABLED
				? this.getDefaultVoiceEnabledTaxCategoryCode(this.selectedOTCFeeId)
				: this.getDefaultDataEnabledTaxCategoryCode(this.selectedOTCFeeId);
		} else {
			this.setDefaultTaxValue(this.selectedOTCFeeId);
		}
	}
	setDefaultTaxValue(selectedOTCFeeId) {
		this.defaultTaxCategory = this.defaultTaxCategoryValues?.filter(
			(x) => x.id == selectedOTCFeeId
		)[0];
	}
	getOTCChargeFeeNames(selectedOTCFeeId) {
		let otcFilter =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE)
				.flatMap((el) => {
					return [el?.configuration?.otcFee?.id, el?.configuration?.chargeOtcFee?.id];
				})
				.filter((x) => x !== undefined) || [];
		const modifyOTC =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_MODIFY) ?? [];
		if (modifyOTC.length) {
			const modifyFilter =
				modifyOTC
					?.flatMap((x) => x.oneTimeCharges)
					?.flatMap((x) => x.chargeOtcFee?.id)
					?.filter((x) => x !== undefined) ?? [];
			otcFilter = [...otcFilter, ...modifyFilter];
		}

		RepositoryFactory.get('repoOTCChargeFeeNames')
			.getOTCChargeFeeNames(selectedOTCFeeId, 10, 0)
			.then(({ data: chargeOTCFeeNames }) => {
				this.chargeOtcFee = chargeOTCFeeNames.filter((el) =>
					el.id === this.editOtc?.configuration?.chargeOtcFee?.id
						? true
						: !otcFilter.includes(el.id) && !this.existingOTCS?.includes(el.id)
				);
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	getGLMapping(selectedOTCFeeID) {
		const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		const categoryName =
			this.getCurrentPartner?.partnerCategory?.name ?? upsertPartner?.partnerCategory?.name;

		RepositoryFactory.get('repoOTCGLMapping')
			.getOTCGLMapping(selectedOTCFeeID, categoryName, 10, 0)
			.then(({ data: glMapping }) => {
				this.glMapping = glMapping;
				this.selectedGlMapping = glMapping[0];
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	getDefaultDataEnabledTaxCategoryCode(selectedOTCFeeID) {
		RepositoryFactory.get('repoOTCDataEnabledCodesRepository')
			.getDefaultDataEnabledTaxCatCode(selectedOTCFeeID, 10, 0)
			.then(({ data: defaultDataEnabledTaxCatCode }) => {
				this.defaultTaxCategory = defaultDataEnabledTaxCatCode[0];
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	getDefaultVoiceEnabledTaxCategoryCode(selectedOTCFeeID) {
		RepositoryFactory.get('repoOTCVoiceEnabledCodesRepository')
			.getDefaultVoiceEnabledTaxCatCode(selectedOTCFeeID, 10, 0)
			.then(({ data: defaultVoiceEnabledTaxCatCode }) => {
				this.defaultTaxCategory = defaultVoiceEnabledTaxCatCode[0];
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	get invoiceByBrandDisabled(): boolean {
		let billingAndTaxPayload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX);
		if (isEmpty(billingAndTaxPayload) && this.getPartnerBilling) {
			billingAndTaxPayload = this.getPartnerBilling;
			billingAndTaxPayload.usage = this.getPartnerBilling?.invByBrand === 'Usage';
		}
		if (
			(isEmpty(billingAndTaxPayload) || billingAndTaxPayload?.usage === false) &&
			this.otcTierLevel === PRICING_OTC_TIER_LEVEL.BRAND_LEVEL
		) {
			return true;
		}
		return false;
	}
	getOtcFeeValues() {
		let otcFilter =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE)
				.flatMap((el) => {
					return [el?.configuration?.otcFee?.id, el?.configuration?.chargeOtcFee?.id];
				})
				.filter((x) => x !== undefined) || [];
		const modifyOTC =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_MODIFY) ?? [];
		if (modifyOTC.length) {
			const modifyFilter =
				modifyOTC
					?.flatMap((x) => x.oneTimeCharges)
					?.flatMap((x) => x.chargeOtcFee?.id)
					?.filter((x) => x !== undefined) ?? [];
			otcFilter = [...otcFilter, ...modifyFilter];
		}
		RepositoryFactory.get('repoOTCFeeNames')
			.list({})
			.then(({ data }) => {
				this.otcFeeValues = data.filter((el) =>
					el.id === this.editOtc?.configuration?.otcFee?.id
						? true
						: !otcFilter.includes(el.id) && !this.existingOTCS?.includes(el.id)
				);
			});
	}

	setEditMode(editEntity) {
		if (!isEmpty(editEntity)) {
			let configuration = editEntity.configuration;
			this.selectedOTCFee = editEntity?.id;
			this.OTCFeeConfiguration = configuration;
			this.otcTierLevel = configuration?.otcTierLevel;
			this.selectedGlMapping = configuration?.glMapping;
			this.selectedChargeOtcFee = configuration?.chargeOtcFee;
			this.defaultTaxCategory = configuration?.defaultTaxCategory;
			if (isEmpty(this.selectedOTCFeeId)) {
				this.getOTCChargeFeeNames(editEntity?.configuration?.otcFee?.id);
				this.getGLMapping(editEntity?.configuration?.otcFee?.id);
			}
		}
		if (this.otcTierLevel === null) this.$emit('nextStepValidationChange', false);
	}

	async mounted() {
		await this.getOtcFeeValues();
		await this.getDefaultTaxCategoryValues();
		this.setEditMode(this.editOtc);
	}

	getDefaultTaxCategoryValues() {
		RepositoryFactory.get('repoOtcFee')
			.listDefaultTaxCode()
			.then(({ data }) => {
				this.defaultTaxCategoryValues = data;
			});
	}

	save() {
		if (!isEmpty(this.entity)) {
			let payload = {
				configuration: {
					...this.entity,
					otcTierLevel: this.otcTierLevel,
					glMapping: this.selectedGlMapping,
					chargeOtcFee: this.selectedChargeOtcFee,
					defaultTaxCategory: this.defaultTaxCategory,
				},
			};
			if (isEmpty(this.selectedOTCFee) && isEmpty(this.editOtc)) {
				generateUniqueId().then((uniqueId) => {
					let payloadCreate = {
						...payload,
						id: uniqueId,
					};
					this.$store
						.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE,
							payload: payloadCreate,
						})
						.then(() => {
							this.postChangeRequest();
							this.selectedOTCFee = payloadCreate?.id;
							this.$emit('otcFeeValue', payloadCreate);
						});
				});
			} else {
				let payloadEdit = { ...payload, id: this.selectedOTCFee };
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE,
					payload: payloadEdit,
				});
				this.$emit('otcFeeValue', payloadEdit);
			}
		} else {
			if (this.editOtc) {
				this.$emit('otcFeeValue', this.editOtc);
			}
		}
	}

	postChangeRequest() {
		this.$store.dispatch('changeRequest/postChangeRequest', {
			id: this.getChangeRequest?.id,
			entity: this.getChangeRequest,
		});
	}
}
</script>

<style scoped></style>
