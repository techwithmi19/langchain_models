<template>
	<tmo-price-type-wrapper
		create-entity-dialog-configuration="formNewPricePlanRateAccessSuspend"
		:heading="$t('app.pricing.tmo.DORMANCY_FEE')"
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedEntity && selectedEntity.fakeId"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:show-reset-action="showResetAction"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@duplicate="onDuplicate"
		@delete="onDelete"
		@reset="onReset"
	>
		<template v-if="!dataLoading">
			<template v-if="selectedEntity">
				<entity-form
					v-if="selectedEntity"
					ref="entityForm"
					details-fields-name="formChangeRequestDormancyFee"
					:input-entity="selectedEntity"
					:action-override="actionOverride"
					:default-values-locked="false"
					disable-controls
					:dynamic-hide-config="hideConfig"
					:dynamic-disabled-config="disabledConfig"
					@input="handleInputEntity"
				>
				</entity-form>
			</template>
			<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
				{{ $t('app.label.NO_DATA') }}
			</div>
		</template>
	</tmo-price-type-wrapper>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import {
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import store from '@/store/store';
import { compareStrings } from '@/utils/helpers/compare.helper';
import cloneDeep from 'lodash-es/cloneDeep';
import isEmpty from 'lodash-es/isEmpty';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import EntityForm from '@/components/commons/EntityForm.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { v4 as uuid } from 'uuid';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { TimelineChip } from '@/models/TimelineChip.model';
import { TimelineItem } from '@/models/TimelineItem.model';
import { Partner } from '@/models/Partner.model';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');

@Component({
	components: {
		EntityForm,
		TmoPriceTypeWrapper,
		TmoLoader,
		EntityReferenceFieldAutocomplete,
	},
})
export default class DormancyFeeModifyModeComponent extends Vue {
	@Prop() inputEntity!: any;
	@Prop() pricePlanId!: string;
	public chipsItems: TimelineChip[] = [];
	public chipsLoading = false;
	public dataLoading = false;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: (pricePlanId: string, action: string) => any;

	@changeRequest.Getter
	public getCurrentPartner!: Partner;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: (action: string) => any;

	@changeRequest.Getter
	public getChangeRequest!: () => any;

	@pricing.Getter
	public getPricePlanSelectedItem!: (param: string) => TimelineItem;

	@pricing.Getter
	public getPricePlanItems!: (pricePlanType) => any;

	@pricing.Getter
	public getPricePlanActiveItemId!: (pricePlanId: string) => string;

	@pricing.Getter
	public getRatingAccountNum!: string;

	@pricing.Getter
	public getRatingAccountTariffID!: string;

	@Watch('selectedEntity')
	selectedEntityChanged(selectedEntity: TimelineItem) {
		this.chipsItems = this.chipsItems.map((chip) => {
			if (chip.id === selectedEntity?.fakeId) {
				return {
					...chip,
					heading: selectedEntity.validFrom,
					statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
				};
			}

			return { ...chip };
		});

		this.updateRateData(selectedEntity);
	}

	created() {
		this.initPricePlanConfiguration();
	}

	beforeDestroy() {
		this.$store.dispatch('pricing/removePricePlanItemsData', PRICE_PLAN_TYPE.DORMANCY_FEE);
	}

	get actionOverride(): boolean {
		const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();

		return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
	}

	get selectedEntity(): TimelineItem {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.DORMANCY_FEE);
	}

	get showActions(): boolean {
		return !this.chipsLoading && !this.dataLoading && !isEmpty(this.selectedEntity?.fakeId);
	}

	get showDuplicateAction(): boolean {
		return this.showActions && this.selectedEntity?.status !== PRICE_PLAN_STATUSES.DELETED;
	}

	get showDeleteAction(): boolean {
		const status = this.selectedEntity?.status;
		return this.showActions && PRICE_PLAN_STATUSES.NEW === status;
	}

	get showResetAction(): boolean {
		const status = this.selectedEntity?.status;
		return this.showActions && PRICE_PLAN_STATUSES.NEW === status;
	}

	get hideConfig(): any {
		return {
			suspendThresholdDays: (selectedEntity) =>
				selectedEntity?.pricing?.name === 'Dormancy Fee By Suspended Days',
		};
	}

	get disabledConfig(): any {
		return {
			pricing: (chipsItems) => !chipsItems?.pricing,
			category: (chipsItems) => !chipsItems?.pricing,
			validFrom: () => false,
		};
	}

	public async fetchTimeline(): Promise<TimelineItem[]> {
		try {
			this.chipsLoading = true;

			const { data: timelineData } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getDormancyFeeTimeline(this.getCurrentPartner.id, this.getRatingAccountNum);

			return timelineData.timelineList ?? [];
		} catch (e) {
			EventBus.$emit('global-error', e);
			return [];
		} finally {
			this.chipsLoading = false;
		}
	}

	public async updateRateData(entity: TimelineItem): Promise<void> {
		if (entity.isDataFetched !== false) {
			return;
		}

		const rate = await this.fetchRateDataFromPartner(entity);

		const updatedEntity = { ...entity, ...rate, isDataFetched: true };
		this.dispatchUpdateItemData({
			...updatedEntity,
			fakeId: updatedEntity.fakeId,
			validFrom: entity.validFrom,
		});
	}

	public async fetchRateDataFromPartner(entity: TimelineItem): Promise<any> {
		try {
			this.dataLoading = true;

			const { data: dormancyFee } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getDormancyFeeRates(this.getCurrentPartner.id, entity.validFrom);

			if (dormancyFee?.[0]) {
				return dormancyFee?.[0];
			}
		} catch (e) {
			EventBus.$emit('global-error', e);
			return {};
		} finally {
			this.dataLoading = false;
		}
	}

	public async initPricePlanConfiguration(): Promise<void> {
		try {
			const [partnerRates, changeSetRates] = await Promise.all([
				this.fetchTimeline(),
				this.getDormancyFeeFromChangeSet(),
			]);

			this.setConfiguration(partnerRates, changeSetRates);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	public getPreparedTimeline(timeline: TimelineItem[]): TimelineItem[] {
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

			let status: string;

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
				isDataFetched: false,
			};
		});
	}

	public setConfiguration(partnerRates: TimelineItem[], changeSetRates: any): void {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
		const changeSetRatesWithStatuses = changeSetRates.map((rate) => {
			return rate.status
				? { ...rate, fakeId: rate.id }
				: { ...rate, fakeId: rate.id, status: PRICE_PLAN_STATUSES.NEW };
		});

		const allRates = mergeBriefObjectsArrayToObjectsArray(
			changeSetRatesWithStatuses,
			preparedTimeline,
			'validFrom'
		);

		const activeRateId =
			allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			allRates[0]?.fakeId;

		this.dispatchUpdateItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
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

	public async getDormancyFeeFromChangeSet(): Promise<any> {
		const upsertDormancyFee =
			cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_DORMANCY_FEE)).dormancyFee ??
			[];

		const upsertRatesFromChangeSet =
			Object.values(upsertDormancyFee).map((item) => {
				return { ...item, id: item.id, fakeId: item.fakeId };
			}) ?? [];

		return [...upsertRatesFromChangeSet];
	}

	public setChipsItems(newItems: TimelineChip[]): void {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}

	public async onEntityCreated(entity: any): Promise<void> {
		try {
			const id = await generateUniqueId();

			const newChipsItem = {
				heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};

			entity.codeTaxCategory = { id: '10039', name: '8|9  -  NO TAX|NO TAX' };
			entity.category = { id: 'Dormancy Charge', name: 'Dormancy Charge' };
			if (this.chipsItems?.length > 0) {
				entity.pricing = this.selectedEntity.pricing;
				entity.category = this.selectedEntity.category;
			}
			this.dispatchAddItemData(entity, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddSelectedItemId(id);

			this.setChipsItems([newChipsItem]);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	public async onDuplicate(entity: any): Promise<void> {
		const id = await generateUniqueId();

		const newChipsItem = {
			heading: entity.validFrom,
			id,
			statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
		};

		const selectedEntity = { ...cloneDeep(this.selectedEntity) };
		this.dispatchAddItemData(
			{ ...selectedEntity, validFrom: entity.validFrom },
			id,
			PRICE_PLAN_STATUSES.NEW
		);
		this.dispatchAddSelectedItemId(id);

		this.setChipsItems([newChipsItem]);
	}

	public handleInputEntity(entity: any): void {
		this.dispatchUpdateItemData({ ...entity, fakeId: this.selectedEntity.fakeId });
	}

	public dynamicDisableFunction(): boolean {
		return this.selectedEntity.status === PRICE_PLAN_STATUSES.DELETED;
	}

	public onChipGroupChange(selectedId: string): void {
		this.dispatchAddSelectedItemId(selectedId);
	}

	public dispatchUpdateItemStatus(statusPayload: any): void {
		store.dispatch('pricing/updatePricePlanItemStatus', {
			type: PRICE_PLAN_TYPE.DORMANCY_FEE,
			payload: statusPayload,
		});
	}

	public dispatchUpdateItemData(item: any): void {
		store.dispatch('pricing/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.DORMANCY_FEE,
			payload: item,
		});
	}

	public dispatchAddSelectedItemId(id: string): void {
		store.dispatch('pricing/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.DORMANCY_FEE,
			id,
		});
	}

	public dispatchAddItemData(entity: any, id: string, status: string): void {
		store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.DORMANCY_FEE,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}

	public dispatchUpdateItemsData(items: any): void {
		store.dispatch('pricing/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.DORMANCY_FEE,
			payload: items,
		});
	}

	handleUpdateDormancyFee(isPostChangeRequest = true) {
		const changeRequestPayload = this.getChangeSetPayloadByAction(
			WIZARD_ACTIONS.UPSERT_DORMANCY_FEE
		);
		const allItems = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.DORMANCY_FEE));
		const modifiedItems = allItems?.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW);

		if (changeRequestPayload?.id) {
			if (modifiedItems.length) {
				this.$store
					.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_DORMANCY_FEE,
						payload: {
							...changeRequestPayload,
							dormancyFee: modifiedItems,
						},
					})
					.then(() => {
						isPostChangeRequest && this.handlePostChangeRequest();
					});
			} else {
				this.$store
					.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_DORMANCY_FEE,
						id: changeRequestPayload.id,
					})
					.then(() => {
						isPostChangeRequest && this.handlePostChangeRequest();
					});
			}
		} else {
			if (modifiedItems?.length) {
				generateUniqueId().then((id) => {
					this.$store
						.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.UPSERT_DORMANCY_FEE,
							payload: {
								id,
								dormancyFee: modifiedItems,
							},
						})
						.then(() => {
							isPostChangeRequest && this.handlePostChangeRequest();
						});
				});
			}
		}
	}

	handlePostChangeRequest() {
		this.$store.dispatch('changeRequest/postChangeRequest', {
			id: this.getChangeRequest['id'],
			entity: this.getChangeRequest,
		});
	}

	public onDelete(): void {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const selectedEntityId = this.selectedEntity.fakeId;

			this.dispatchAddSelectedItemId(this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.DORMANCY_FEE));
			store.dispatch('pricing/removePricePlanItemData', {
				type: PRICE_PLAN_TYPE.DORMANCY_FEE,
				id: selectedEntityId,
			});

			const oldChips = cloneDeep(this.chipsItems);
			this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
		}
	}

	public onReset(): void {
		//Mutation is needed here to empty the fields.
		//TODO: find a non-mutate method to implement this reset feature
		const resetEntity = this.selectedEntity;
		delete resetEntity?.mrc;
		delete resetEntity?.category;
		delete resetEntity?.suspendThresholdDays;
		this.dispatchUpdateItemData(resetEntity);
	}
}
</script>

<style scoped></style>
