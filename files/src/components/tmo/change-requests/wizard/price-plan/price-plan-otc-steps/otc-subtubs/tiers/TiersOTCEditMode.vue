<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedEntity && selectedEntity.fakeId"
			:show-reset-action="showResetAction"
			:show-duplicate-action="showDuplicateAction"
			:tab-restriction="TAB_RESTRICTION_TIERS"
			:show-delete-action="showDeleteAction"
			createEntityDialogConfiguration="formNewOTCRateGeneral"
			@entityCreated="onEntityCreated"
			@reset="onReset"
			@duplicate="onDuplicate"
			@delete="onDelete"
			@chipGroupChange="onChipGroupChange"
		>
			<template v-if="!dataLoading">
				<div>
					<div v-for="(item, i) in selectedEntity?.tiers" :key="item?.id">
						<div class="d-flex">
							<entity-list-field
								v-if="selectedEntityConfiguration?.otcTierLevel !== 'Partner'"
								:value="item?.otcTierLevelAttribute"
								style="flex: 0 0 33.3%"
								:items="
									getTierType.filter((el) =>
										el.id == selectedEntity?.tiers[i]?.otcTierLevelAttribute?.id
											? true
											: !selectedEntity?.tiers?.find(
													(item) => item.otcTierLevelAttribute?.id === el.id
											  )
									)
								"
								item-text="name"
								item-value="id"
								:disabled="actionOverride === 'view'"
								label="OTC Tier (Level) Attribute"
								@input="updateOTCValue($event, i)"
								:error="tierValidation(i)"
								:errorMessages="
									tierValidation(i) ? ['OTC Tier (Level) Attribute is required.'] : []
								"
								return-object
							/>
							<entity-secure-button
								v-if="
									actionOverride !== 'view' &&
									selectedEntityConfiguration?.otcTierLevel !== 'Partner'
								"
								hide-tooltip
								content-class="delete-button"
								class="mx-1"
								action="delete"
								:icon-size="'25'"
								:tab-restriction="TAB_RESTRICTION_TIERS"
								:icon="globalIcons.actions.delete"
								@click="deleteTier(item)"
							/>
						</div>
						<entity-table-form
							ref="entityTableForm"
							entity-headers-name="headersOTCTierPrice"
							:entities="item?.tiers || []"
							:button-label="$t('app.buttonNames.tmo.ADD_TIER')"
							custom-row-added
							:tab-restriction="TAB_RESTRICTION_TIERS"
							:hide-delete-btn="hideDeleteBtn"
							:mode="actionOverride === 'view' ? 'view' : 'edit'"
							:indexArrayform="i.toString()"
							:custom-validation="tiersValidation"
							@cellValueChange="handleCellValueChange($event, i)"
						/>

						<entity-secure-button
							v-if="
								selectedEntityConfiguration?.otcTierLevel !== 'Partner' &&
								selectedEntity?.tiers?.length - 1 === i &&
								item.otcTierLevelAttribute !== '' &&
								actionOverride !== 'view'
							"
							style="flex: 0 0 33.3%"
							:tab-restriction="TAB_RESTRICTION_TIERS"
							:label="$t('app.buttonNames.tmo.NEW_OTC_FEE')"
							icon-embedded="mdi-plus"
							color="primary"
							@click="newTier"
						/>
					</div>
				</div>
			</template>

			<template v-else>
				<tmo-loader :loading="dataLoading" />
			</template>
		</tmo-price-type-wrapper>
	</v-card>
</template>

<script lang="ts">
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityList from '@/components/commons/EntityList.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import moment from 'moment';
import { namespace } from 'vuex-class';
import EntityFormField from '@/components/commons/EntityFormField.vue';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import Formatters from '@/utils/Formatters';
import {
	transformToNormalizedRecord,
	mergeBriefObjectsArrayToObjectsArray,
} from '@/utils/helpers/transform.helper';
import store from '@/store/store';
import { EventBus } from '@/plugins/event-bus';
import { cloneDeep, isEmpty } from 'lodash-es';
import {
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { compareStrings } from '@/utils/helpers/compare.helper';
import EntityTableForm from '@/components/commons/entity-table-form/EntityTableForm.vue';
import EntityListField from '@/components/commons/EntityListField.vue';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { convertTypeToPricingType } from '@/utils/helpers/pricing.helper';
import { SimpleObject } from '@/models/SimpleObject.model';
import { v4 as uuidv4 } from 'uuid';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const pricePlans = namespace('pricePlans');
const changeRequest = namespace('changeRequest');
const pricing = namespace('pricing');
const offerings = namespace('offerings');
@Component({
	components: {
		EntityForm,
		EntityList,
		EntityListField,
		EntityTableForm,
		EntitySecureButton,
		TmoPriceTypeWrapper,
		TmoLoader,
		EntityFormField,
		EntityDataTable,
	},
})
export default class TiersOTCEditMode extends Vue {
	// Props from the router
	@Prop({ type: String })
	public readonly partnerId!: any;

	@Prop({ type: String })
	public readonly ratingAccountNum!: any;

	@Prop({ type: String })
	public readonly otcFeeId!: any;

	@Prop({ type: Array })
	public readonly chipItemsConfiguration!: any;

	@offerings.Getter
	public getOfferings!: any;

	@pricePlans.Getter
	public getPricePlanSelectedItem!: any;

	@changeRequest.Getter
	public getChangeSetPayloadsByAction!: any;

	@changeRequest.Getter
	public getChangeSetByActionAndId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndParentId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@pricePlans.Getter
	public getPricePlanItems!: any;

	@pricing.Getter
	getPricePlanActiveItemId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getCurrentPartner!: any;

	public chipsLoading: any = false;
	public dataLoading: any = false;
	public chipsItems: any = [];
	public actualDate: any = null;
	public pricesUnmodified: any = [];
	public dataFromApi: any = null;
	public TAB_RESTRICTION_TIERS: string = TAB_RESTRICTION_KEYS.OTC_FEE_TIERS;

	public getNonEditedBrands: Array<SimpleObject> = [];
	public entity: any = {};
	public hideDeleteBtn: any = (entity, index, i) => {
		const tableEntities = this.$refs?.entityTableForm?.length
			? this.$refs?.entityTableForm[parseInt(i)]?.tableEntities
			: [];
		if (index == 0) return tableEntities?.length != 1;
		return tableEntities?.length - 1 !== index;
	};

	public tiersValidation: any = (cell, entity, index, indexForm) => {
		const tableEntities = this.$refs?.entityTableForm?.length
			? this.$refs?.entityTableForm[parseInt(indexForm)]?.tableEntities
			: [];

		if (!tableEntities || index === 0) {
			return [];
		}

		if (
			cell.id === 'amount' &&
			entity.amount &&
			parseFloat(tableEntities[index - 1]?.amount) <= parseFloat(entity.amount)
		) {
			return [this.$t('validations.messages.amountErrorMessage')];
		}

		if (cell.id === 'to' && isNaN(entity?.to) && tableEntities.length - 1 === index) {
			return [];
		}
		if (cell.id === 'to' && isNaN(entity?.to)) {
			return [this.$t('validations.messages.toErrorMessage')];
		}

		if (
			cell.id === 'to' &&
			entity.to &&
			parseFloat(tableEntities[index - 1]?.to) >= parseFloat(entity.to)
		) {
			return [this.$t('validations.messages.toErrorMessage')];
		}

		return [];
	};

	getPreparedTimeline(timeline) {
		// Need to add statuses, fakeId and convert type -> pricingType
		const sortedRates = timeline.sort((a, b) =>
			compareStrings(
				moment(a?.validFrom).format(Formatters.DATE_FORMAT),
				moment(b?.validFrom).format(Formatters.DATE_FORMAT)
			)
		);

		const today = moment().format(Formatters.DATE_FORMAT);

		return sortedRates.map((rate, index, rates) => {
			const currentValidFromMomentDate = moment(rate?.validFrom).format(Formatters.DATE_FORMAT);
			const nextValidFromMomentDate =
				rates[index + 1] && moment(rates[index + 1]?.validFrom).format(Formatters.DATE_FORMAT);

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
				fakeId: uuidv4(),
				pricingType: convertTypeToPricingType(rate.type),
				isDataFetched: false,
			};
		});
	}

	async fetchTimeline() {
		try {
			this.chipsLoading = true;

			const { data: timelineData } = await RepositoryFactory.get(
				'repoOTCList'
			).getOTCFeeTiersDateChips(this.partnerId, this.ratingAccountNum, this.otcFeeId);

			return timelineData.timelineList;
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.chipsLoading = false;
		}
	}

	async initOTCFeeTiers() {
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

	setConfiguration(partnerRates, changeSetRates) {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
		const changeSetRatesWithStatuses = changeSetRates.map((rate) => {
			return rate.status ? { ...rate } : { ...rate, status: PRICE_PLAN_STATUSES.NEW };
		});
		const filterPartnerTimeline = preparedTimeline.filter((el) =>
			isEmpty(
				changeSetRatesWithStatuses?.find(
					(changeSet) =>
						moment(changeSet?.validFrom).format(Formatters.DATE_FORMAT) ===
						moment(el?.validFrom).format(Formatters.DATE_FORMAT)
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
				heading: rate?.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});

		this.setChipsItems(chips);
	}

	@Watch('selectedEntity')
	async handleSelectedConfigurationEntity(selectedEntity) {
		if (selectedEntity?.validFrom) {
			this.dispatchAddOTCConfigurationSelectedItemId(selectedEntity?.validFrom);
		}
		this.chipsItems = this.chipsItems.map((chip) => {
			if (chip.id === selectedEntity?.fakeId) {
				return {
					...chip,
					heading: selectedEntity?.validFrom,
					statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
				};
			}
			this.$emit('chipItems', this.chipsItems);
			return { ...chip };
		});

		this.updateRateData(selectedEntity);
	}

	async created() {
		this.initOTCFeeTiers();
		this.$store.dispatch(
			'pricePlans/removePricePlanItemsData',
			PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS
		);

		this.getNonEditedPricePlans();
		this.getNonEditedBrands = this.getCurrentPartner?.brand;
	}

	beforeDestroy() {
		this.$store.dispatch(
			'pricePlans/removePricePlanItemsData',
			PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS
		);
	}

	get selectedEntity(): [] {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS);
	}

	get selectedEntityConfiguration(): [] {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ONE_TIME_CHARGES);
	}
	get actionOverride(): any {
		const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();
		return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
	}

	get getTierType() {
		switch (this.selectedEntityConfiguration?.otcTierLevel) {
			case 'Brand':
				return (
					[
						...(this.getNonEditedBrands ?? []),
						...(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.brand ?? []),
					]?.map((item) => {
						return { id: item, name: item };
					}) || []
				);
			case 'TLO':
				return (
					[
						...(this.getOfferings ?? []),
						...(this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO) ?? []),
					].map((el) => ({
						id: el.id,
						name: el.name,
					})) || []
				);
			case 'Price Plan':
				return (
					[
						...(this.pricesUnmodified ?? []),
						...(this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? []),
					].map((el) => ({
						id: el.id,
						name: el.name,
					})) || []
				);
		}
		return [];
	}

	get showResetAction() {
		const status = this.selectedEntity?.status;
		return this.showActions() && PRICE_PLAN_STATUSES.NEW === status;
	}

	tierValidation(index) {
		return !this.selectedEntity?.tiers[index]?.otcTierLevelAttribute?.hasOwnProperty('name');
	}

	async onEntityCreated(entity) {
		try {
			const id = await generateUniqueId();
			const entityPayload = entity;
			const newChipsItem = {
				heading: moment(entityPayload?.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};
			entityPayload['tiers'] = [{ id: id, otcTierLevelAttribute: '', tiers: [] }];
			entityPayload['status'] = PRICE_PLAN_STATUSES.NEW;
			this.entity = { ...entityPayload, fakeId: id, isDataFetched: true };

			this.dispatchUpdateOTCItemData({ ...entityPayload, fakeId: id, isDataFetched: true });
			this.dispatchAddOTCItemData(entityPayload, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddOTCSelectedItemId(id);
			this.setChipsItems([newChipsItem]);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	async updateRateData(entity) {
		const rate = !isEmpty(this.dataFromApi)
			? this.dataFromApi
			: await this.fetchRateDataFromPartnerByDate(entity);

		this.dataFromApi = { tiers: rate };
		// if data already has been fetched => return
		if (entity?.isDataFetched !== false) {
			return;
		}

		const updatedEntity = {
			...entity,
			tiers: rate,
			isDataFetched: true,
		};
		this.dispatchUpdateOTCItemData({ ...updatedEntity, fakeId: updatedEntity.fakeId });
	}

	public async getNonEditedPricePlans() {
		const { data: allPricePlans } = await RepositoryFactory.get(
			'repoPricePlanList'
		).getTloPricePlan(this.partnerId);
		this.pricesUnmodified = allPricePlans;
	}

	updateOTCValue(item, i) {
		let tiers: any = cloneDeep(this.selectedEntity?.tiers);
		tiers[i].otcTierLevelAttribute = item || '';

		this.dispatchUpdateOTCItemData({ tiers: [...tiers], fakeId: this.selectedEntity.fakeId });
	}

	get showDuplicateAction() {
		return this.showActions() && this.selectedEntity?.status !== PRICE_PLAN_STATUSES.DELETED;
	}
	get showDeleteAction() {
		const status = this.selectedEntity?.status;
		return this.showActions() && PRICE_PLAN_STATUSES.NEW === status;
	}

	async onDuplicate(entity) {
		const id = await generateUniqueId();

		const newChipsItem = {
			heading: entity?.validFrom,
			id,
			statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
		};

		const selectedEntity = cloneDeep(this.selectedEntity);

		this.entity = {
			...selectedEntity,
			validFrom: entity?.validFrom,
			fakeId: id,
			status: PRICE_PLAN_STATUSES.NEW,
		};

		this.dispatchUpdateOTCItemData({
			...selectedEntity,
			validFrom: entity?.validFrom,
			fakeId: id,
			status: PRICE_PLAN_STATUSES.NEW,
		});
		this.dispatchAddOTCItemData(
			{
				...selectedEntity,
				validFrom: entity?.validFrom,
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
				this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS)
			);
			store.dispatch('pricePlans/removePricePlanItemData', {
				type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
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

	async fetchRateDataFromPartnerByDate(entity) {
		const id = await generateUniqueId();
		try {
			this.dataLoading = true;
			const { data: rate } = await RepositoryFactory.get('repoOTCList').getOTCTiersByDate(
				this.ratingAccountNum,
				this.otcFeeId,
				entity?.validFrom
			);
			return (
				rate.map((el, index) => {
					return {
						id: id + index,
						otcTierLevelAttribute: {
							id: el.otcTierLevelAttribute.id,
							name: el.otcTierLevelAttribute.id,
						},
						tiers: el.tiers,
					};
				}) || [[{ id: id, otcTierLevelAttribute: '', tiers: [] }]]
			);
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.dataLoading = false;
		}
	}

	async newTier() {
		try {
			const id = await generateUniqueId();
			let tiers: Array<object> = cloneDeep(this.selectedEntity?.tiers);
			tiers.push({ id: id, otcTierLevelAttribute: '', tiers: [] });
			this.dispatchUpdateOTCItemData({ tiers: [...tiers], fakeId: this.selectedEntity.fakeId });
		} catch (error) {
			EventBus.$emit('global-error', error);
		}
	}
	deleteTier(item) {
		let newTiers = this.selectedEntity?.tiers.filter((el) => el.id !== item.id);
		this.dispatchUpdateOTCItemData({ tiers: [...newTiers], fakeId: this.selectedEntity.fakeId });
	}
	handleCellValueChange(values, i) {
		let tiers: any = cloneDeep(this.selectedEntity?.tiers);

		values?.map((item) => {
			// Changes the number to positive if the user inputs a negative number
			if (item.to < 0) {
				item.to = item.from + 1;
			}
			if (item.amount < 0) item.amount = 0;
		});

		tiers[i].tiers = values;
		this.dispatchUpdateOTCItemData({ tiers: tiers, fakeId: this.selectedEntity.fakeId });
	}

	async getOtcPricePlanFromChangeSet() {
		const upsertPricePlanConfiguration =
			this.getChangeSetPayloadByActionAndParentId(
				this.otcFeeId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_TIERS
			) || [];
		const upsertRatesFromChangeSet =
			upsertPricePlanConfiguration[0]?.payload?.oneTimeChargesTiers || [];
		return upsertRatesFromChangeSet;
	}

	setChipsItems(newItems) {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}
	dispatchAddOTCItemData(entity, id, status) {
		store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}
	onChipGroupChange(selectedId) {
		this.dispatchAddOTCSelectedItemId(selectedId);
		this.dataFromApi = [];
	}
	dispatchUpdateOTCItemData(item) {
		store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
			payload: item,
		});
	}
	dispatchUpdateOTCItemsData(items) {
		store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
			payload: items,
		});
	}
	dispatchAddOTCSelectedItemId(id) {
		store.dispatch('pricePlans/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
			id,
		});
	}
	dispatchUpdateOTCItemStatus(statusPayload) {
		store.dispatch('pricing/updatePricePlanItemStatus', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES_TIERS,
			payload: statusPayload,
		});
	}
	dispatchAddOTCConfigurationSelectedItemId(date) {
		store.dispatch('pricePlans/addPricePlanSelectedItemDate', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES,
			date,
		});
	}
	showActions() {
		return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
	}
	onReset() {
		this.dispatchUpdateOTCItemData(this.entity);
	}
}
</script>

<style scoped></style>
