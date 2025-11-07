<template>
	<div class="slo-pricing-create-form">
		<template>
			<v-card-title class="tmo-typography-15px-medium">
				{{ $t('app.label.tmo.SLO_PRICE_PLAN_PARAMETERS') }}
			</v-card-title>
			<entity-form
				ref="sloPricePlanParameter"
				details-fields-name="formChangeRequestSLOPPModify"
				:action-override="actionOverride"
				:input-entity="sloPricingInputEntity"
				:dynamic-hide-and-nullify-config="dynamicHideInDetailsConfig"
				:tab-restriction="TAB_RESTRICTION_SLO_PRICE_PLAN"
				disable-controls
				@entity-updated-delta="handleEntityDelta"
				@entity-updated="handleEntityUpdated"
				:read-only-cols="2"
			>
				<template
					v-slot:custom.tloPricePlansAssociation="{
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
						:value="simpleGetter('tloPricePlansAssociation')"
						:items="tloPricePlanNames"
						:label="label"
						:disabled="disabled"
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						multiple
						hide-refresh
						return-object
						@input="setter(formField, $event)"
						@blur="fieldBlur(formField)"
					/>
				</template>
				<template
					v-slot:custom.invoiceLineItem="{
						label,
						readonly,
						errors,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
					}"
				>
					<v-autocomplete
						:value="invoiceLineItems"
						:items="invoiceLineItems"
						:label="label"
						disabled
						multiple
						small-chips
						:readonly="readonly"
						:error-messages="errors"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
					/>
				</template>
				<template v-slot:custom.prorateMRC="{ formField }">
					<span class="price-plan-configuration__entity tmo-typography-12px-regular mr-6 mb-3">{{
						formField.text
					}}</span
					><span class="price-plan-configuration__entity tmo-typography-13px-medium">{{
						proRateValue ? 'Enabled' : 'Disabled'
					}}</span>
				</template>
			</entity-form>
		</template>
		<v-divider />
		<template>
			<v-card-title class="tmo-typography-15px-medium">
				{{ $t('app.label.tmo.SLO_PRICING_CONFIGURATION') }}
			</v-card-title>
			<tmo-price-type-wrapper
				:create-entity-dialog-configuration="'formNewPricePlanRateAccessSuspend'"
				:items="chipsItems"
				:loading="chipsLoading"
				:selected-item-id="selectedEntity && selectedEntity.fakeId"
				:show-duplicate-action="showDuplicateAction"
				:tab-restriction="TAB_RESTRICTION_SLO_PRICE_PLAN"
				:show-delete-action="showDeleteAction"
				:show-reset-action="showResetAction"
				@chipGroupChange="onChipGroupChange"
				@entityCreated="onEntityCreated"
				@delete="onDelete"
			>
				<template v-if="!dataLoading">
					<entity-form
						v-if="selectedEntity"
						ref="sloPricePlanConfigurationForm"
						:tab-restriction="TAB_RESTRICTION_SLO_PRICE_PLAN"
						details-fields-name="formChangeRequestSLOPPConfiguration"
						:action-override="actionOverride"
						:input-entity="selectedEntity"
						disable-controls
						:dynamic-disabled-config="dynamicDisableFunction"
						@input="handleInputEntity"
					/>
				</template>
			</tmo-price-type-wrapper>
		</template>
	</div>
</template>

<script lang="ts">
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import { cloneDeep, isEmpty } from 'lodash-es';
import Formatters from '@/utils/Formatters';
import { TimelineChip } from '@/models/TimelineChip.model';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { compareStrings } from '@/utils/helpers/compare.helper';
import moment from 'moment';
import { v4 as uuid } from 'uuid';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import store from '@/store/store';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';

const changeRequest = namespace('changeRequest');
const pricing = namespace('pricing');
const offerings = namespace('offerings');
const pricePlan = namespace('pricePlans');

@Component({
	components: {
		EntityForm,
		EntityReferenceFieldAutocomplete,
		TmoPriceTypeWrapper,
	},
})
export default class SloPricingModifyModeComponent extends Vue {
	public chipsItems: Array<TimelineChip> = [];
	public chipsLoading = false;
	public dataLoading = false;
	public invoiceLineItems: Array<string> = [];
	public TAB_RESTRICTION_SLO_PRICE_PLAN: string = TAB_RESTRICTION_KEYS.SLO_PRICING;
	public payloadSLOPricingParam: any;
	public entity: any;
	public allExistingPricings = [];
	public proRateValue = false;
	public nbiotValues: any = [
		'9151655335265839127',
		'9151655335265839171',
		'9150743288765216290',
		'9150743288765216181',
		'9154405290265999547',
		'9155737747265864853',
	];

	@Prop() readonly sloPricePlan!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;
	@changeRequest.Getter
	public getChangeRequest!: any;
	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;
	@changeRequest.Getter
	public getChangeSetPayloadsByAction!: any;
	@changeRequest.Getter
	public getPartnerPricePlan!: any;

	@pricing.Getter
	public getPricePlanSelectedItem!: any;
	@pricing.Getter
	public getPricePlanActiveItemId!: any;
	@pricing.Getter
	public getPricePlanItems!: any;
	@pricePlan.Getter
	public getPenaltyFee!: string;

	@offerings.Getter
	public getOfferings!: any;

	@offerings.Getter
	public getPartnerSlo!: any;

	get actionOverride(): string {
		return isEmpty(this.sloPricePlan) ? 'create' : 'edit';
	}

	get sloPricingInputEntity(): any {
		const upsertSloPricing = this.getChangeSetPayloadByActionAndId(
			this.sloPricePlan?.id,
			WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE
		);
		let sloPricePlan = !isEmpty(this.sloPricePlan)
			? { ...cloneDeep(this.sloPricePlan) }
			: cloneDeep({});
		if (upsertSloPricing.tloPricePlansAssociation) {
			sloPricePlan.tloPricePlansAssociation = upsertSloPricing.tloPricePlansAssociation;
		}
		return sloPricePlan;
	}
	get pricePlansModify(): any {
		return this.entity && this.entity?.tloPricePlansAssociation
			? this.entity.tloPricePlansAssociation.filter((item) => item.name)
			: [];
	}

	get dynamicHideInDetailsConfig(): any {
		return {
			mrcCharge: (_) => this.isNbiotSloName(),
		};
	}

	get tloPricePlanNames(): any {
		let newPricePlan: any = [];
		const upsertSloList =
			[...this.getPartnerSlo, ...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO)] ??
			[];
		if (upsertSloList.length) {
			const tloList = upsertSloList.filter((slo) => slo.slo === this.entity?.sloname) ?? [];
			const upsertPricePlanList =
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
			if (tloList.length && upsertPricePlanList.length) {
				tloList.forEach((tlo) => {
					upsertPricePlanList?.forEach((pricePlan) => {
						const filteredId = pricePlan?.tloNames?.filter(
							(tloName) => tloName.id === tlo.parentProductOfferingId
						)[0]?.id;
						if (filteredId) {
							newPricePlan.push(pricePlan);
						}
					});
				});
			}
		}
		return [...newPricePlan, ...this.pricePlansModify, ...this.allExistingPricings].map((el) => ({
			id: el.id,
			name: !el.name ? this.getPartnerPricePlan?.find((x) => x.id === el.id)?.name : el.name,
		}));
	}

	get dynamicDisableFunction() {
		return {
			validFrom: () => false,
			mrc: () =>
				this.isNbiot() || this.selectedEntity.status === PRICE_PLAN_STATUSES.FUTURE
					? false
					: this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW,
		};
	}

	get selectedEntity(): any {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.SLO_PRICING);
	}
	get showActions() {
		return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
	}
	get showDuplicateAction() {
		return false;
	}
	get showDeleteAction() {
		const status = this.selectedEntity?.status;
		return this.showActions && PRICE_PLAN_STATUSES.NEW === status;
	}
	get showResetAction() {
		return false;
	}

	isNbiot(): boolean {
		return this.sloPricePlan?.sloPricingType?.name.includes('NBIOT');
	}

	created() {
		if (this.sloPricePlan) {
			this.proRateValue = this.sloPricePlan?.prorateMRC ?? false;
			this.handleEntityUpdated(this.sloPricePlan);
			this.initSLOPricePlanConfiguration();
		}
	}

	async initSLOPricePlanConfiguration() {
		try {
			const [partnerRates, changeSet] = await Promise.all([
				this.fetchTimeline(),
				this.getSLOPricingChangeSet(),
			]);
			this.setConfiguration(partnerRates, changeSet);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	async getSLOPricingChangeSet() {
		const upsertSloPricing = this.getChangeSetPayloadsByAction(
			WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE
		);

		const filteredSLOrates = upsertSloPricing.filter((changeSet) => {
			return changeSet.id === this.sloPricePlan.id && changeSet.ppaId === this.sloPricePlan.ppaID;
		});

		const upsertRatesFromChangeSet = cloneDeep(filteredSLOrates[0]?.sloPricingConfiguration) ?? [];

		return [...upsertRatesFromChangeSet];
	}

	async onEntityCreated(entity) {
		try {
			const id = await generateUniqueId();
			const newChipsItem = {
				heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};
			this.dispatchAddItemData(entity, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddSelectedItemId(id);

			this.setChipsItems([newChipsItem]);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
		this.checkValidate();
	}

	@Watch('selectedEntity')
	selectedEntityHandler(selectedEntity, previousEntity): void {
		if (!isEmpty(previousEntity) && previousEntity?.fakeId == selectedEntity.fakeId) {
			return;
		}
		this.chipsItems = this.chipsItems.map((chip) => {
			if (chip.id === selectedEntity.fakeId) {
				return {
					...chip,
					heading: selectedEntity.validFrom,
					statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
				};
			}

			return { ...chip };
		});
		if (this.isNbiot()) {
			this.$refs?.sloPricePlanConfigurationForm?.simpleSetter('mrc', 0);
		}

		this.updateRateData(selectedEntity);
	}
	async updateRateData(entity) {
		// if data already has been fetched => return
		if (entity.isDataFetched !== false) {
			return;
		}
		const sloPricePlanConfiguration = await this.fetchSloPricePlanConfiguration(entity);
		const updatedEntity = { ...entity, ...sloPricePlanConfiguration, isDataFetched: true };
		this.dispatchUpdateSLOPricingItemData({
			...updatedEntity,
			mrc: this.isNbiot() ? 0 : updatedEntity.mrc,
			fakeId: updatedEntity.fakeId,
			validFrom: entity.validFrom,
		});
	}
	async fetchSloPricePlanConfiguration(entity) {
		this.dataLoading = true;
		try {
			const { data: sloPricing } = await RepositoryFactory.get('repoSloPricePlan').getSloTimeline(
				this.sloPricePlan?.id,
				entity.validFrom,
				this.sloPricePlan.ppaID
			);
			if (!isEmpty(sloPricing)) {
				return {
					validFrom: sloPricing?.ppastartdat,
					mrc: sloPricing?.ppaCharge,
					mrcCharge: sloPricing?.mrcChargeFlag,
				};
			}
			return {};
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.dataLoading = false;
		}
	}

	mounted() {
		this.getNonEditedPricePlansBySlo();
	}

	public async getNonEditedPricePlansBySlo() {
		let { data: allPricePlans } = await RepositoryFactory.get('repoPricePlanList').getTloPricePlan(
			this.getCurrentPartner.id
		);
		allPricePlans = allPricePlans?.map((item) => {
			return { ...item, name: item?.tariffDesc ?? item?.name };
		});

		let offers = allPricePlans.filter((offer) => {
			let result = offer?.tloOffers?.filter((tloOffer) =>
				this.sloPricePlan?.tloOffers?.find((el) => el.id === tloOffer.id)
			);
			return result && result.length;
		});
		let result = offers.length ? offers : allPricePlans;
		this.allExistingPricings = result?.map((prop) => {
			return {
				id: prop.id,
				name: prop.name,
				type: prop.type,
			};
		});
	}

	async fetchTimeline() {
		try {
			this.chipsLoading = true;

			const { data: timelineData } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getPricePlanTimeline(
				this.getCurrentPartner.id,
				this.sloPricePlan.ratingAccountnum,
				this.sloPricePlan.ratingAccountTariffid,
				this.sloPricePlan.ppaID,
				true,
				this.getPenaltyFee
			);

			return timelineData.timelineList;
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.chipsLoading = false;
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
			const currentValidToMomentDate = moment(rate.validTo).format(Formatters.DATE_FORMAT);
			const nextValidFromMomentDate =
				rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

			const currentIsBefore = moment(currentValidFromMomentDate).isBefore(today);
			const currentToDateIsBefore = moment(currentValidToMomentDate).isBefore(today);
			const nextIsBefore =
				nextValidFromMomentDate && moment(nextValidFromMomentDate).isBefore(today);

			let status;

			if (currentIsBefore && currentToDateIsBefore) {
				status = PRICE_PLAN_STATUSES.EXPIRED;
			} else if (currentValidFromMomentDate === today || (currentIsBefore && !nextIsBefore)) {
				status = PRICE_PLAN_STATUSES.ACTIVE;
			} else {
				status = PRICE_PLAN_STATUSES.FUTURE;
			}

			return {
				...rate,
				status,
				fakeId: uuid(),
				isDataFetched: false,
				ppaId: this.sloPricePlan.ppaID,
				sloId: this.sloPricePlan.id,
			};
		});
	}

	handleInputEntity(entity): void {
		this.dispatchUpdateSLOPricingItemData({
			...entity,
			mrc: this.isNbiot() ? 0 : entity.mrc,
			fakeId: this.selectedEntity.fakeId,
			ppaId: this.sloPricePlan.ppaID,
			sloId: this.sloPricePlan.id,
		});
		this.checkValidate();
	}

	public handleUpdateSLOPricingModifiedRates(isPostChangeRequest = true) {
		const changeRequestPayload = this.getChangeSetPayloadsByAction(
			WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE
		);
		const filteredPayloadByIDandPpaId = changeRequestPayload.filter(
			(changeSet) =>
				changeSet.id === this.sloPricePlan.id && changeSet.ppaId === this.sloPricePlan.ppaID
		)[0];
		const allItems = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.SLO_PRICING));
		const modifiedItems = allItems?.filter(
			(rate: any) =>
				rate.status === PRICE_PLAN_STATUSES.NEW &&
				rate.ppaId === this.sloPricePlan.ppaID &&
				rate.sloId === this.sloPricePlan.id
		);

		if (filteredPayloadByIDandPpaId?.id) {
			if (modifiedItems.length || this.payloadSLOPricingParam) {
				let entity = {
					...filteredPayloadByIDandPpaId,
					sloPricingConfiguration: modifiedItems,
				};
				if (this.payloadSLOPricingParam) {
					entity = { ...entity, ...this.payloadSLOPricingParam };
				}
				this.removeReadOnlyFields(entity);
				this.$store
					.dispatch('changeRequest/updateSloRateAction', {
						action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE,
						payload: { ...entity },
					})
					.then(() => {
						isPostChangeRequest && this.handlePostChangeRequest();
					});
			} else {
				this.$store
					.dispatch('changeRequest/deleteSloRateAction', {
						action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE,
						id: filteredPayloadByIDandPpaId.id,
						ppaId: filteredPayloadByIDandPpaId.ppaId,
					})
					.then(() => {
						isPostChangeRequest && this.handlePostChangeRequest();
					});
			}
		} else {
			if (modifiedItems?.length || this.payloadSLOPricingParam) {
				let entity = {
					id: this.sloPricePlan?.id,
					ppName: this.sloPricePlan?.pricePlanName,
					ppaId: this.sloPricePlan?.ppaID,
					tariffName: this.sloPricePlan?.tariffname,
					tariffDesc: this.sloPricePlan?.tariffdesc,
					ratingAccountnum: this.sloPricePlan?.ratingAccountnum,
					ratingAccountTariffid: this.sloPricePlan?.ratingAccountTariffid,
					sloname: this.sloPricePlan?.sloname,
					sloproductid: this.sloPricePlan?.sloproductid,
					existingTloPricePlansAssociation: this.sloPricePlan?.tloPricePlansAssociation,
					sloPricingConfiguration: modifiedItems?.length ? modifiedItems : null,
				};

				if (this.payloadSLOPricingParam) {
					entity = { ...entity, ...this.payloadSLOPricingParam };
				}
				this.removeReadOnlyFields(entity);
				this.$store
					.dispatch('changeRequest/addToChangeSet', {
						action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE,
						payload: {
							...entity,
						},
					})
					.then(() => {
						isPostChangeRequest && this.handlePostChangeRequest();
					});
			}
		}
	}
	handlePostChangeRequest() {
		this.$store.dispatch('changeRequest/postChangeRequest', {
			id: this.getChangeRequest.id,
			entity: this.getChangeRequest,
		});
	}

	setConfiguration(partnerRates, changeSetRates) {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
		const changeSetRatesWithStatuses = changeSetRates.map((rate) => {
			return rate.status
				? { ...rate, fakeId: rate.id, ppaId: this.sloPricePlan.ppaID, sloId: this.sloPricePlan.id }
				: {
						...rate,
						fakeId: rate.id,
						ppaId: this.sloPricePlan.ppaID,
						status: PRICE_PLAN_STATUSES.NEW,
						sloId: this.sloPricePlan.id,
				  };
		});

		const allRates = mergeBriefObjectsArrayToObjectsArray(
			changeSetRatesWithStatuses,
			preparedTimeline,
			'validFrom'
		);

		const activeRateId =
			allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			allRates[0]?.fakeId;

		this.dispatchUpdateSLOPricingItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
		this.dispatchAddSelectedItemId(activeRateId);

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
	onChipGroupChange(selectedId) {
		this.dispatchAddSelectedItemId(selectedId);
		this.checkValidate();
	}
	onDelete() {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const selectedEntityId = this.selectedEntity.fakeId;

			this.dispatchAddSelectedItemId(this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.SLO_PRICING));
			store.dispatch('pricing/removePricePlanItemData', {
				type: PRICE_PLAN_TYPE.SLO_PRICING,
				id: selectedEntityId,
			});

			const oldChips = cloneDeep(this.chipsItems);
			this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
		} else {
			// for 'future'
			const statusPayload = {
				id: this.selectedEntity.fakeId,
				status: PRICE_PLAN_STATUSES.DELETED,
			};
			this.dispatchUpdateItemStatus(statusPayload);
		}
	}
	dispatchAddSelectedItemId(id) {
		store.dispatch('pricing/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.SLO_PRICING,
			id,
		});
	}
	dispatchAddItemData(entity, id, status) {
		store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.SLO_PRICING,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}
	dispatchUpdateSLOPricingItemsData(items) {
		store.dispatch('pricing/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.SLO_PRICING,
			payload: items,
		});
	}
	dispatchUpdateSLOPricingItemData(item) {
		store.dispatch('pricing/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.SLO_PRICING,
			payload: item,
		});
	}
	dispatchUpdateItemStatus(statusPayload) {
		store.dispatch('pricing/updatePricePlanItemStatus', {
			type: PRICE_PLAN_TYPE.SLO_PRICING,
			payload: statusPayload,
		});
	}

	public handleEntityDelta({ entityDelta, formFieldValue }): void {
		if (
			entityDelta !== undefined &&
			this.sloPricingInputEntity !== null &&
			entityDelta[formFieldValue] !== this.sloPricingInputEntity[formFieldValue]
		) {
			if (
				this.sloPricingInputEntity[formFieldValue] === undefined &&
				entityDelta[formFieldValue] === null
			) {
				return;
			}
			this.payloadSLOPricingParam = cloneDeep(entityDelta);
		}
		this.checkValidate();
	}

	public checkValidate() {
		this.$refs?.sloPricePlanParameter?.$refs.observer?.validate().then((valid) => {
			this.$refs?.sloPricePlanConfigurationForm?.$refs.observer
				?.validate()
				.then((validConfiguration) => {
					this.$emit('nextStepValidationChange', valid && validConfiguration);
				});
		});
	}
	public handleEntityUpdated(entity): void {
		if (entity?.sloPricingType?.id === 'MRCFlatFee') {
			this.invoiceLineItems = this.convertTLONamesToInvoiceLineItems(entity);
		} else if (entity?.sloName && entity?.pricePlanName) {
			this.invoiceLineItems =
				entity.sloName === entity.pricePlanName
					? [`${entity.pricePlanName}`]
					: [`${entity.sloName} - ${entity.pricePlanName}`];
		} else {
			this.invoiceLineItems = [];
		}
		if (entity?.tloPricePlansAssociation) {
			const allPP = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
			entity.tloPricePlansAssociation.map((tlo) => {
				let pp = allPP.filter((pp) => pp.id === tlo.id);
				if (!pp.length && !isEmpty(this.getPartnerPricePlan)) {
					pp = this.getPartnerPricePlan?.filter((pp) => pp.id === tlo.id);
				}
				if (pp.length) {
					tlo.name = pp[0].name;
				}
			});
		}
		this.entity = entity;
		this.checkValidate();
	}

	public convertTLONamesToInvoiceLineItems(pricePlan) {
		const tloList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO);
		const updatedTloList = [...tloList, ...this.getOfferings];
		return (
			updatedTloList.map((el) => {
				return `${el.name} - ${pricePlan.pricePlanName}`;
			}) ?? []
		);
	}

	public handleResetEntityDelta(): void {
		this.payloadSLOPricingParam = cloneDeep({});
		this.entity = cloneDeep({});
		this.checkValidate();
	}

	isNbiotSloName(): boolean {
		const id = this.entity?.sloId;
		return this.nbiotValues.includes(id);
	}

	public removeReadOnlyFields(entity) {
		let config = ConfigurationFactory.get('formChangeRequestSLOPPModify', 'ui');
		let disabledFields = config?.formRows
			?.flatMap((x) => x.formRowCols)
			?.flatMap((x) => x.formFields)
			?.filter((x) => x.alwaysDisabled);
		disabledFields?.map((field) => {
			if (entity?.hasOwnProperty(field?.value?.split('.')?.[0]) && field.value !== 'sloName') {
				delete entity[field?.value?.split('.')?.[0]];
			}
		});
	}
}
</script>

<style scoped></style>
