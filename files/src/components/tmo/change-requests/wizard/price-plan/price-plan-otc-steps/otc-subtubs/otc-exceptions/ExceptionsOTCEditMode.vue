<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedEntity && selectedEntity.fakeId"
			:show-reset-action="showResetAction"
			:show-duplicate-action="showDuplicateAction"
			:show-delete-action="showDeleteAction"
			:tab-restriction="TAB_RESTRICTION_OTC_EXCEPTIONS"
			createEntityDialogConfiguration="formNewOTCRateGeneral"
			@entityCreated="onEntityCreated"
			@reset="onReset"
			@duplicate="onDuplicate"
			@delete="onDelete"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!dataLoading">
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
						v-if="actionOverrideTimeline !== 'view'"
						style="flex: 0 0 33.3%"
						:label="$t('app.buttonNames.tmo.ADD_EXCEPTION')"
						:tab-restriction="TAB_RESTRICTION_OTC_EXCEPTIONS"
						icon-embedded="mdi-plus"
						color="primary"
						@click="handleOpenDialog"
					/>
					<entity-data-table
						entity-headers-name="headersChangeRequestOTCExceptions"
						:entities="selectedEntity?.exceptions || []"
						hide-refresh-button
						:tab-restriction="TAB_RESTRICTION_OTC_EXCEPTIONS"
						:item-no-delete="actionOverrideTimeline === 'view'"
						:item-no-edit="actionOverrideTimeline === 'view'"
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
			<template v-else>
				<tmo-loader :loading="dataLoading" />
			</template>
		</tmo-price-type-wrapper>
	</v-card>
</template>

<script lang="ts">
import EntityList from '@/components/commons/EntityList.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import store from '@/store/store';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import { convertTypeToPricingType } from '@/utils/helpers/pricing.helper';
import {
	generateUniqueId,
	generateUniqueIdArray,
} from '@/components/tmo/change-requests/PromiseIdsPoll';
import { cloneDeep, isEmpty, isNil, omitBy } from 'lodash-es';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { v4 as uuid } from 'uuid';
import {
	transformToNormalizedRecord,
	mergeBriefObjectsArrayToObjectsArray,
} from '@/utils/helpers/transform.helper';
import EntityFormField from '@/components/commons/EntityFormField.vue';
import EntityDelete from '@/components/commons/EntityDelete.vue';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { BILLING_INVOICE_BY_BRAND } from '@/utils/mixins/enums/billing/billingInvoiceByBrand';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import { SimpleObject } from '@/models/SimpleObject.model';
import EntityBanner from '@/components/commons/EntityBanner.vue';

const offerings = namespace('offerings');
const pricing = namespace('pricing');
const pricePlans = namespace('pricePlans');
const changeRequest = namespace('changeRequest');

@Component({
	components: {
		EntityForm,
		EntityList,
		TmoPriceTypeWrapper,
		TmoLoader,
		EntitySecureButton,
		EntityReferenceFieldAutocomplete,
		EntityFormField,
		EntityDelete,
		EntityDialog,
		EntityDataTable,
		EntityBanner,
	},
})
export default class ExceptionsOTCEditMode extends Vue {
	/* Props from the router
	 * Note: these props come from the OneTimeChargeDetailsViewComponent that
	 * retrieves these values from the router. These values that were supposed to come in the
	 * router were defined in the TypeRouteList.  */
	@Prop({ type: String })
	public readonly partnerId!: any;

	@Prop({ type: String })
	public readonly ratingAccountNum!: any;

	@Prop({ type: String })
	public readonly billingAccountNum!: any;

	@Prop({ type: String })
	public readonly otcFeeId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndParentId!: any;

	@pricePlans.Getter
	public getPricePlanSelectedItem!: any;

	@pricing.Getter
	getPricePlanActiveItemId!: any;

	@offerings.Getter
	public getOfferings!: any;

	@pricePlans.Getter
	public getPricePlanItems!: any;

	@changeRequest.Getter
	public getChangeSetPayloadsByAction!: any;

	@pricing.Getter
	public getPricing!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	public chipsLoading: any = false;
	public dataLoading: any = false;
	public validFrom: any = '';
	public showPopup: any = false;
	public actualDate: any = null;
	public chipsItems: any = [];
	public TAB_RESTRICTION_OTC_EXCEPTIONS: string = TAB_RESTRICTION_KEYS.OTC_FEE_EXCEPTIONS;
	public dialogTitle = 'OTC FEE EXCEPTIONS';
	public dataFromApi: any = null;
	public brands: Array<SimpleObject> = [];
	public getNonEditedBrands: Array<SimpleObject> = [];
	public tlos: Array<SimpleObject> = [];
	public prices: Array<SimpleObject> = [];
	public entityList: any = [];
	public entityDeleteDialog = false;
	public inputEntity: any = {};
	public tempDeleteEntity: any = null;
	public editExceptionId: any = null;
	public entity: any = {};
	public showNonBrandedWarning = false;

	@Watch('selectedEntity')
	async handleSelectedConfigurationEntity(selectedEntity) {
		this.chipsItems = this.chipsItems?.map((chip) => {
			if (chip.id === selectedEntity?.fakeId) {
				return {
					...chip,
					heading: selectedEntity.validFrom,
					statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
				};
			}
			this.$emit('chipItems', this.chipsItems);
			return { ...chip };
		});

		this.updateRateData(selectedEntity);
	}

	@Watch('exceptionsConflict')
	handleExceptionsConflict(newValue) {
		this.$emit('disableSaveOTC', newValue);
	}

	/* VUE LIFECYCLE */
	created() {
		this.initOTCExceptions();
		this.getNonEditedPricePlans();
		this.getNonEditedTlos();
		this.getNonEditedBrands =
			this.getCurrentPartner?.brand?.map((el) => {
				return {
					id: el,
					name: el,
				};
			}) || [];
	}
	beforeDestroy() {
		this.$store.dispatch(
			'pricePlans/removePricePlanItemsData',
			PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS
		);
	}

	get selectedEntity(): any {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS);
	}

	get exceptionsConflict() {
		if (!this.selectedEntity?.exceptions) {
			return false;
		}
		const brandedExceptions = this.selectedEntity.exceptions.find((entity) => entity.brand);
		const nonBrandedExceptions = this.selectedEntity.exceptions.find((entity) => !entity.brand);

		return !isEmpty(brandedExceptions && nonBrandedExceptions);
	}

	get hasNonBrandedException() {
		return (
			this.selectedEntity?.exceptions &&
			this.selectedEntity?.exceptions.find((item) => !item.brand) !== undefined
		);
	}

	get showDuplicateAction() {
		return this.showActions() && this.selectedEntity?.status !== PRICE_PLAN_STATUSES.DELETED;
	}
	get showDeleteAction() {
		const status = this.selectedEntity?.status;
		return this.showActions() && PRICE_PLAN_STATUSES.NEW === status;
	}

	get actionOverride() {
		if (!isEmpty(this.inputEntity?.id)) return 'edit';
		else return 'create';
	}
	get actionOverrideTimeline(): any {
		const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();
		return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
	}

	get dynamicHide() {
		return {
			brand: (_) => this.invoiceByBrandDisabled,
		};
	}

	invoiceByBrandDisabled() {
		const billingAndTaxPayload = this.getChangeSetPayloadByAction(
			WIZARD_ACTIONS.UPSERT_BILLING_TAX
		);
		if (
			!billingAndTaxPayload?.invByBrand ||
			billingAndTaxPayload?.invByBrand === BILLING_INVOICE_BY_BRAND.NO
		) {
			return false;
		}
		return true;
	}

	get showResetAction() {
		const status = this.selectedEntity?.status;
		return this.showActions() && PRICE_PLAN_STATUSES.NEW === status;
	}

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

			const newArray = [...this.selectedEntity?.exceptions, ...newEntities];
			this.dispatchUpdateOTCItemData({
				exceptions: [...newArray],
				fakeId: this.selectedEntity.fakeId,
			});
		});
	}

	async onDuplicate(entity) {
		const id = await generateUniqueId();

		const newChipsItem = {
			heading: entity.validFrom,
			id,
			statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
		};

		const selectedEntity = cloneDeep(this.selectedEntity);

		selectedEntity.exceptions?.forEach((exception) => {
			exception.id = uuid();
		});

		this.entity = {
			...selectedEntity,
			validFrom: entity.validFrom,
			fakeId: id,
			status: PRICE_PLAN_STATUSES.NEW,
		};

		this.dispatchUpdateOTCItemData({
			...selectedEntity,
			validFrom: entity.validFrom,
			fakeId: id,
			status: PRICE_PLAN_STATUSES.NEW,
		});
		this.dispatchAddOTCItemData(
			{
				...selectedEntity,
				validFrom: entity.validFrom,
				fakeId: id,
				status: PRICE_PLAN_STATUSES.NEW,
			},
			id,
			PRICE_PLAN_STATUSES.NEW
		);
		this.dispatchAddOTCSelectedItemId(id);

		this.setChipsItems([newChipsItem]);
	}
	onDelete() {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const selectedEntityId = this.selectedEntity.fakeId;

			this.dispatchAddOTCSelectedItemId(
				this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS)
			);
			store.dispatch('pricePlans/removePricePlanItemData', {
				type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS,
				id: selectedEntityId,
			});

			const oldChips = cloneDeep(this.chipsItems);
			this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
			this.$emit('chipItems', this.chipsItems);
		} else {
			// for 'future'
			const statusPayload = {
				id: this.selectedEntity.fakeId,
				status: PRICE_PLAN_STATUSES.DELETED,
			};
			this.dispatchUpdateOTCItemStatus(statusPayload);
		}
	}
	getPreparedTimeline(timeline) {
		// Need to add statuses, fakeId and convert type -> pricingType
		const sortedRates = timeline.sort((a, b) =>
			compareStrings(
				moment(a.validFrom).format(Formatters.DATE_FORMAT),
				moment(b.validFrom).format(Formatters.DATE_FORMAT)
			)
		);

		const today = moment().format(Formatters.DATE_FORMAT);

		return sortedRates.map((rate, index, rates) => {
			const currentValidFromMomentDate = moment(rate.validFrom).format(Formatters.DATE_FORMAT);
			const nextValidFromMomentDate =
				rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

			const currentIsBefore = moment(currentValidFromMomentDate).isSameOrBefore(today);
			const nextIsBefore =
				nextValidFromMomentDate && moment(nextValidFromMomentDate).isBefore(today);

			let status;

			if (currentIsBefore && nextIsBefore) {
				status = PRICE_PLAN_STATUSES.EXPIRED;
			} else if (currentIsBefore && !nextIsBefore) {
				status = PRICE_PLAN_STATUSES.ACTIVE;
			} else {
				status = PRICE_PLAN_STATUSES.FUTURE;
			}

			return {
				...rate,
				status,
				fakeId: uuid(),
				pricingType: convertTypeToPricingType(rate.type),
				isDataFetched: false,
			};
		});
	}

	setConfiguration(partnerRates, changeSetRates) {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
		const changeSetRatesWithStatuses = changeSetRates.map((rate) => {
			return rate.status ? { ...rate } : { ...rate, status: PRICE_PLAN_STATUSES.NEW };
		});
		const filterPartnerTimeline = preparedTimeline.filter((el) =>
			isEmpty(
				changeSetRatesWithStatuses?.find(
					(changeSet) =>
						moment(changeSet.validFrom).format(Formatters.DATE_FORMAT) ===
						moment(el.validFrom).format(Formatters.DATE_FORMAT)
				)
			)
		);
		const allRates = mergeBriefObjectsArrayToObjectsArray(
			changeSetRatesWithStatuses,
			filterPartnerTimeline,
			'validFrom'
		);

		const activeRateId =
			allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			allRates[0]?.fakeId;

		this.dispatchUpdateOTCItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
		this.dispatchAddOTCSelectedItemId(activeRateId);

		const chips = allRates.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});

		this.setChipsItems(chips);
	}

	setChipsItems(newItems) {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}

	async updateRateData(entity) {
		const rate = await (!isEmpty(this.dataFromApi)
			? this.dataFromApi
			: this.fetchRateDataFromPartnerByDate(entity));
		this.dataFromApi = rate;
		// if data already has been fetched => return
		if (entity?.isDataFetched !== false) {
			return;
		}

		const updatedEntity = {
			...entity,
			...rate,
			isDataFetched: true,
		};
		this.dispatchUpdateOTCItemData({ ...updatedEntity, fakeId: updatedEntity.fakeId });
	}
	async initOTCExceptions() {
		try {
			const [partnerRates, changeSetRates] = await Promise.all([
				this.fetchTimeline(),
				this.getOtcPricePlanFromChangeSet(),
			]);

			this.setConfiguration(partnerRates, changeSetRates);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}
	async fetchRateDataFromPartnerByDate(entity) {
		try {
			this.dataLoading = true;

			const { data: rate } = await RepositoryFactory.get(
				'repoOTCList'
			).getOTCFeeConfigurationAndExceptionsByDate(this.partnerId, this.otcFeeId, entity?.validFrom);
			return { exceptions: rate.exceptions };
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.dataLoading = false;
		}
	}
	async onEntityCreated(entity) {
		try {
			const id = await generateUniqueId();
			const entityPayload = entity;
			const newChipsItem = {
				heading: moment(entityPayload.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};

			this.entity = { ...entityPayload, fakeId: id, isDataFetched: true };
			entityPayload['status'] = PRICE_PLAN_STATUSES.NEW;
			this.dispatchUpdateOTCItemData({ ...entityPayload, fakeId: id, isDataFetched: true });
			this.dispatchAddOTCItemData(entityPayload, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddOTCSelectedItemId(id);
			this.setChipsItems([newChipsItem]);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}
	async fetchTimeline() {
		try {
			this.chipsLoading = true;

			const { data: timelineData } = await RepositoryFactory.get(
				'repoOTCList'
			).getOTCExceptionsDateChips(
				this.partnerId,
				this.ratingAccountNum,
				this.otcFeeId,
				'46',
				this.billingAccountNum
			);

			return timelineData.timelineList;
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.chipsLoading = false;
		}
	}

	public async getNonEditedPricePlans() {
		const { data: allPricePlans } = await RepositoryFactory.get(
			'repoPricePlanList'
		).getTloPricePlan(this.partnerId);
		this.prices =
			[
				...allPricePlans,
				...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN),
			]?.map((el) => ({
				id: el.id,
				name: el.name,
			})) || [];
	}

	public async getNonEditedTlos() {
		const newlyCreatedOfferings =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO) ?? [];
		this.tlos =
			[...this.getOfferings, ...newlyCreatedOfferings]?.map((el) => ({
				id: el.id,
				name: el.name,
			})) || [];
	}

	handleEditException(entity) {
		this.inputEntity = entity;
		this.showPopup = true;
		this.editExceptionId = entity.id;
	}
	handleOpenDialog() {
		if (this.hasNonBrandedException) {
			this.showNonBrandedWarning = true;
			return;
		}
		this.showPopup = true;
	}

	closeDialog() {
		this.inputEntity = {};
		this.showPopup = false;
		this.editExceptionId = null;
	}

	dispatchUpdateOTCItemStatus(statusPayload) {
		store.dispatch('pricing/updatePricePlanItemStatus', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS,
			payload: statusPayload,
		});
	}

	async handleEntityCreationException(entity) {
		if (this.actionOverride === 'create') {
			const id = await generateUniqueId();
			let newArray: any = [];
			if (this.selectedEntity?.exceptions?.length) {
				newArray = [...this.selectedEntity?.exceptions, { ...entity, id: id }];
			} else {
				newArray = [{ ...entity, id: id }];
			}
			this.dispatchUpdateOTCItemData({
				exceptions: [...newArray],
				fakeId: this.selectedEntity.fakeId,
			});
		} else {
			let newEntityList = this.selectedEntity?.exceptions;
			let indexEdit = this.selectedEntity?.exceptions.findIndex(
				(el) => el.id === this.editExceptionId
			);
			newEntityList[indexEdit] = { id: this.editExceptionId, ...entity };
			this.dispatchUpdateOTCItemData({
				exceptions: [...newEntityList],
				fakeId: this.selectedEntity.fakeId,
			});
		}

		if (entity.brand) {
			await this.addAllOtherBrands();
		}

		this.showPopup = false;
		this.inputEntity = {};
		this.editExceptionId = null;
	}

	showDeleteTLODialog(entity) {
		this.tempDeleteEntity = entity;
		this.entityDeleteDialog = true;
	}
	cancelDelete() {
		this.entityDeleteDialog = false;
		this.tempDeleteEntity = null;
	}

	initRemovalOfEntity(entity) {
		let newEntityList = this.selectedEntity?.exceptions.filter((el) => el.id !== entity.id);
		this.dispatchUpdateOTCItemData({
			exceptions: newEntityList,
			fakeId: this.selectedEntity.fakeId,
		});
		if (!this.hasNonBrandedException) {
			this.showNonBrandedWarning = false;
		}
		this.entityDeleteDialog = false;
	}

	async getOtcPricePlanFromChangeSet() {
		const upsertPricePlanConfiguration =
			this.getChangeSetPayloadByActionAndParentId(
				this.otcFeeId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_EXCEPTIONS
			) || [];
		const upsertRatesFromChangeSet =
			upsertPricePlanConfiguration[0]?.payload?.oneTimeChargesExceptions || [];
		return upsertRatesFromChangeSet;
	}

	filterBrands(entity) {
		return [...this.getNonEditedBrands, ...this.brands].filter((el) =>
			el.id === entity?.brand
				? true
				: !this.selectedEntity?.exceptions?.find((item) => item?.brand === el.id)
		);
	}

	onChipGroupChange(selectedId) {
		this.dispatchAddOTCSelectedItemId(selectedId);
	}
	dispatchUpdateOTCItemData(item) {
		store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS,
			payload: item,
		});
	}
	dispatchUpdateOTCItemsData(items) {
		store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS,
			payload: items,
		});
	}
	dispatchAddOTCSelectedItemId(id) {
		store.dispatch('pricePlans/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS,
			id,
		});
	}
	dispatchAddOTCItemData(entity, id, status) {
		store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_EXCEPTIONS,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}

	showActions() {
		return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
	}
	onReset() {
		let payloadReset = this.entity?.exceptions
			? { ...this.entity }
			: { ...this.entity, exceptions: [] };
		this.dispatchUpdateOTCItemData(payloadReset);
	}
}
</script>

<style scoped></style>
