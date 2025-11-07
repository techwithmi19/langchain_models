<template>
	<div class="change-request-ir-price-form-component">
		<entity-banner
			v-if="exceptionsConflict"
			class="mb-2"
			banner-width="100%"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			:banner-text="$t('app.label.tmo.OTC_EXCEPTION_CONFLICT')"
		/>
		<entity-banner
			v-if="showNonBrandedWarning"
			class="mb-2"
			banner-width="100%"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			:banner-text="$t('app.label.tmo.OTC_EXCEPTION_DISABLE')"
		/>

		<entity-secure-button
			style="flex: 0 0 33.3%"
			:label="$t('app.buttonNames.tmo.ADD_EXCEPTION')"
			icon-embedded="mdi-plus"
			:permission-key="OTC_CREATE_EXCEPTION"
			:tab-restriction="TAB_RESTRICTION_OTC_EXCEPTIONS"
			color="primary"
			@click="handleOpenDialog"
		/>
		<entity-data-table
			entity-headers-name="headersChangeRequestOTCExceptions"
			:entities="entityList"
			:tab-restriction="TAB_RESTRICTION_OTC_EXCEPTIONS"
			hide-refresh-button
			@initRemovalOfEntity="showDeleteTLODialog"
			@initEditingOfEntity="handleEditException"
		/>
		<entity-dialog
			v-model="showPopup"
			:title="dialogTitle"
			confirmation-dialog
			@close="closeDialog"
		>
			<entity-form
				ref="formChangeRequestOTCExceptions"
				details-fields-name="formChangeRequestOTCExceptions"
				:action-override="actionOverride"
				:input-entity="inputEntity"
				actions-no-disable
				:default-values-locked="false"
				:dynamic-hide-and-nullify-config="dynamicHide"
				@entityCreationDelegate="handleEntityCreationException"
				@entitySavingDelegate="handleEntityCreationException"
				@actionDiscardCreateEditEntity="closeDialog"
			>
				<template
					v-slot:custom.brand="{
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
						:value="simpleGetter('brand')"
						:items="filterBrands(inputEntity)"
						:label="label"
						:disabled="disabled"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						item-text="name"
						item-value="id"
						hide-refresh
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
				<template
					v-slot:custom.pricePlanExceptions="{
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
						:value="simpleGetter('pricePlanExceptions')"
						:items="prices"
						:label="label"
						:disabled="disabled"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:multiple="true"
						:small-chips="true"
						:background-color="backgroundColor"
						item-text="name"
						item-value="id"
						hide-refresh
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
				<template
					v-slot:custom.tloExceptions="{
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
						:value="simpleGetter('tloExceptions')"
						:items="tlos"
						:label="label"
						:disabled="disabled"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:multiple="true"
						:small-chips="true"
						:background-color="backgroundColor"
						hide-refresh
						item-text="name"
						item-value="id"
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
			</entity-form>
		</entity-dialog>
		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			:custom-title="$t('app.notification.DELETE_OTC_FEE_EXCEPTION')"
			:custom-message="$t('app.notification.DISCARD_EXCEPTION')"
			@disapprove-deletion="cancelDelete"
			@entityDeleteDelegate="initRemovalOfEntity"
		/>
	</div>
</template>

<script>
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import { isEmpty } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { BILLING_INVOICE_BY_BRAND } from '@/utils/mixins/enums/billing/billingInvoiceByBrand';
import EntityDelete from '@/components/commons/EntityDelete';
import {
	generateUniqueId,
	generateUniqueIdArray,
} from '@/components/tmo/change-requests/PromiseIdsPoll';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityBanner from '@/components/commons/EntityBanner.vue';

import { mapGetters } from 'vuex';

export default {
	name: 'ExceptionsOTCCreateMode',
	components: {
		EntityForm,
		EntityDialog,
		EntityDataTable,
		EntitySecureButton,
		EntityReferenceFieldAutocomplete,
		EntityDelete,
		EntityBanner,
	},
	props: {
		step: {
			type: Number,
		},
		otcFee: {
			type: Object,
		},
		editOtc: {
			type: Object,
		},
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			entityList: [],
			showPopup: false,
			editExceptionId: null,
			inputEntity: null,
			dialogTitle: 'OTC FEE EXCEPTIONS',
			TAB_RESTRICTION_OTC_EXCEPTIONS: TAB_RESTRICTION_KEYS.OTC_FEE_EXCEPTIONS,
			OTC_CREATE_EXCEPTION: PERMISSION_KEYS_ENUM.OTC_FEE_ADD_EXCEPTION,
			brands: [],
			tlos: [],
			prices: [],
			entityDeleteDialog: false,
			tempDeleteEntity: null,
			showNonBrandedWarning: false,
		};
	},
	watch: {
		editOtc: {
			handler(newValue) {
				if (!isEmpty(newValue?.exceptions)) {
					let newEntityList = newValue?.exceptions;
					this.entityList = newEntityList;
				}
			},
		},
		exceptionsConflict: {
			handler(newValue) {
				this.$emit('disableSaveOTC', newValue);
			},
		},
	},

	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getChangeSetByActionAndId',
			'getCurrentPartner',
			'getPartnerBilling',
		]),
		...mapGetters('offerings', ['getOfferings']),
		hasNonBrandedException() {
			return (
				this.entityList.length > 0 && this.entityList.find((item) => !item.brand) !== undefined
			);
		},
		exceptionsConflict() {
			if (this.entityList.length === 0) {
				return false;
			}
			const brandedExceptions = this.entityList.find((entity) => entity.brand);
			const nonBrandedExceptions = this.entityList.find((entity) => !entity.brand);

			return !isEmpty(brandedExceptions && nonBrandedExceptions);
		},
		actionOverride() {
			if (!isEmpty(this.inputEntity?.id)) return 'edit';
			else return 'create';
		},
		invoiceByBrandDisabled() {
			const billingAndTaxPayload = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_BILLING_TAX
			);
			if (billingAndTaxPayload?.invByBrand) {
				return billingAndTaxPayload?.invByBrand === BILLING_INVOICE_BY_BRAND.USAGE;
			}

			return this.getPartnerBilling?.invByBrand === BILLING_INVOICE_BY_BRAND.USAGE;
		},
		dynamicHide() {
			return {
				brand: (_) => this.invoiceByBrandDisabled,
			};
		},
	},

	created() {
		this.getNonEditedPricePlans();
		this.brands =
			this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand?.map((item) => {
				return { id: item, name: item };
			}) || [];
		this.getNonEditedTlos();
	},
	mounted() {
		if (!isEmpty(this.editOtc?.exceptions)) {
			let newEntityList = this.editOtc?.exceptions;
			this.entityList = newEntityList;
		}
	},
	methods: {
		handleOpenDialog() {
			if (this.hasNonBrandedException) {
				this.showNonBrandedWarning = true;
				return;
			}
			this.showPopup = true;
		},
		closeDialog() {
			this.inputEntity = {};
			this.showPopup = false;
			this.editExceptionId = null;
		},
		showDeleteTLODialog(entity) {
			this.tempDeleteEntity = entity;
			this.entityDeleteDialog = true;
		},
		async getNonEditedPricePlans() {
			let allPricePlans = [];
			if (this.partner) {
				const { data: allPricePlansFromApi } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getTloPricePlan(this.partner?.id);
				allPricePlans = allPricePlansFromApi;
			}

			this.prices =
				[
					...allPricePlans,
					...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN),
				].map((el) => ({
					id: el.id,
					name: el.name,
				})) || [];
		},

		async getNonEditedTlos() {
			this.tlos =
				[...this.getOfferings, ...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO)].map(
					(el) => ({
						id: el.id,
						name: el.name,
					})
				) || [];
		},
		cancelDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
		},
		save() {
			let payload = { id: this.otcFee?.id || this.editOtc?.id, exceptions: this.entityList };
			this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE,
				payload: payload,
			});
		},
		filterBrands(entity) {
			let getNonEditedBrands =
				this.getCurrentPartner?.brand?.map((el) => {
					return {
						id: el,
						name: el,
					};
				}) || [];

			return [...getNonEditedBrands, ...this.brands].filter((el) =>
				el.id === entity?.brand ? true : !this.entityList.find((item) => item?.brand === el.id)
			);
		},
		handleEditException(entity) {
			this.inputEntity = entity;
			this.showPopup = true;
			this.editExceptionId = entity.id;
		},
		initRemovalOfEntity(entity) {
			this.entityList = this.entityList.filter((el) => el.id != entity.id);
			if (!this.hasNonBrandedException) {
				this.showNonBrandedWarning = false;
			}
			this.cancelDelete();
		},
		async addAllOtherBrands() {
			const usedBrands = this.entityList.map((entity) => entity.brand);
			const unusedBrands = this.filterBrands({}).filter((brand) => !usedBrands.includes(brand));

			if (!unusedBrands) {
				return;
			}

			generateUniqueIdArray(unusedBrands.length).then((ids) => {
				const newEntities = ids.map((id, index) => {
					return { id: id, brand: unusedBrands[index].id };
				});

				const newArray = [...this.entityList, ...newEntities];
				this.entityList = newArray;
			});
		},
		async handleEntityCreationException(entity) {
			if (this.actionOverride === 'create') {
				const id = await generateUniqueId();
				const newArray = [...this.entityList, { ...entity, id: id }];
				this.entityList = newArray;
			} else {
				let newEntityList = this.entityList;
				let indexEdit = this.entityList.findIndex((el) => el.id === this.editExceptionId);
				newEntityList[indexEdit] = { id: this.editExceptionId, ...entity };
				this.entityList = [...newEntityList];
			}

			if (entity.brand) {
				await this.addAllOtherBrands();
			}

			this.showPopup = false;
			this.inputEntity = {};
			this.editExceptionId = null;
		},
	},
};
</script>

<style scoped></style>
