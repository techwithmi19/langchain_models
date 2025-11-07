<template>
	<tmo-price-type-wrapper
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedId"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:customPermissionKey="CONFIGURE_BRPS"
		customDuplicateForm="formNewBrps"
		createEntityDialogConfiguration="formNewBrps"
		:title="$t('app.label.tmo.CREATE_BRPS_TERM')"
		:delete-dialog-title="$t('app.label.tmo.DELETE_BRPS_TERM')"
		@duplicate="onDuplicate"
		@delete="onDelete"
		@entityCreated="onDuplicate"
		@chipGroupChange="onChipGroupChange"
	>
		<change-request-brps-terms
			:step="step"
			:modifyData="selectedEntity"
			:isModify="true"
			@updateModify="handleModifyData"
		></change-request-brps-terms>
	</tmo-price-type-wrapper>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import ChangeRequestBrpsTerms from '@/components/tmo/change-requests/wizard/change-request-brps/ChangeRequestBrpsTerms.vue';
import moment from 'moment';
import { v4 as uuid } from 'uuid';
import store from '@/store/store';
import { namespace } from 'vuex-class';
import { EventBus } from '@/plugins/event-bus';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { BRPS_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import Formatters from '@/utils/Formatters';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty } from 'lodash-es';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const brps = namespace('brps');
const pricePlans = namespace('pricePlans');
const changeRequest = namespace('changeRequest');

@Component({
	components: { TmoPriceTypeWrapper, ChangeRequestBrpsTerms },
})
export default class ChangeRequestBrpsTermsModify extends Vue {
	@Prop({ type: Number })
	public readonly step!: number;

	public chipsLoading = false;
	public endDate = null;
	public chipsItems: any = [];
	public selectedRate: any = null;
	public BRPS_TYPE = BRPS_CONFIG.BRPS_TERMS;
	public CONFIGURE_BRPS = PERMISSION_KEYS_ENUM.CONFIGURE_BRPS;

	@brps.Getter
	public getBrpsId!: string;

	@pricePlans.Getter
	getPricePlanSelectedItem!: any;

	@pricePlans.Getter
	getSelectedItemId!: any;

	@pricePlans.Getter
	getPricePlanItems!: any;

	@changeRequest.Getter
	getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	getCurrentPartner!: any;

	get selectedEntity() {
		return { ...this.getPricePlanSelectedItem(this.BRPS_TYPE), ...this.selectedRate };
	}

	get selectedId() {
		return this.getSelectedItemId(this.BRPS_TYPE);
	}

	get showDuplicateAction() {
		return this.showActions && this.selectedEntity?.status !== PRICE_PLAN_STATUSES.DELETED;
	}
	get showActions() {
		return !this.chipsLoading && this.selectedEntity?.fakeId;
	}
	get showDeleteAction() {
		const status = this.selectedEntity?.status;
		return this.showActions && PRICE_PLAN_STATUSES.NEW === status;
	}
	created() {
		this.initBrpsConfiguration();
	}
	beforeDestroy() {
		this.$store.dispatch('pricePlans/clearPricePlans');
	}
	async handleModifyData(data) {
		const endDate = data?.brpsDuration
			? moment(data?.brpsTermStartDate)
					.add(data?.brpsDuration, 'months')
					.add(-1, 'days')
					.format('YYYY-MM-DD')
			: null;
		this.dispatchUpdateBrpsItemData({
			...data,
			brpsTermEndDate: endDate,
			fakeId: this.selectedEntity.fakeId,
		});
	}
	dispatchUpdateBrpsItemData(item) {
		store.dispatch('pricePlans/updatePricePlanItemData', {
			type: this.BRPS_TYPE,
			payload: item,
		});
	}

	async saveModifyBrps() {
		let preparedPayload = this.getModifiedBrpsPayload();
		const payload = {
			id: this.getBrpsId,
			brpsTerms: preparedPayload?.brpsModifiedPayload,
			qrList: this.getQrList() ?? [],
		};
		let action = WIZARD_ACTIONS.UPSERT_BRPS;
		let isPricePlanExistInChangeSet =
			this.getChangeSetPayloadByActionAndId(this.getBrpsId, WIZARD_ACTIONS.UPSERT_BRPS) ?? {};
		if (isEmpty(preparedPayload) && isPricePlanExistInChangeSet) {
			await this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action,
			});

			return;
		}

		if (isEmpty(preparedPayload)) {
			return;
		}
		if (!isEmpty(isPricePlanExistInChangeSet)) {
			await this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action,
				payload,
			});
		} else {
			await this.$store.dispatch('changeRequest/addToChangeSet', {
				action,
				payload,
			});
		}
	}

	getQrList() {
		if (isEmpty(this.getPricePlanItems(PRICE_PLAN_TYPE.BRPS_QR))) {
			return {};
		}

		const qrList = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.BRPS_QR))
			.filter((item: any) => item.status === PRICE_PLAN_STATUSES.NEW)
			.map((item: any) => {
				return {
					entities: item.entities,
					validFrom: item.validFrom,
					fakeId: item.fakeId,
					isDuplicateAndUnloaded: item.isDuplicateAndUnloaded,
				};
			});

		return qrList.filter((list) => list.entities !== undefined);
	}

	getModifiedBrpsPayload() {
		if (isEmpty(this.getPricePlanItems(this.BRPS_TYPE))) {
			return {};
		}

		const rates = Object.values(this.getPricePlanItems(this.BRPS_TYPE));
		const brpsModifiedPayload = rates
			.filter((rate: any) => rate?.status === PRICE_PLAN_STATUSES.NEW)
			.map((rate: any) => {
				return {
					...rate,
					endDate: moment(rate.endDate)?.format(Formatters.DATE_FORMAT),
					primaryPartner: {
						name: this.getCurrentPartner?.name,
						id: this.getCurrentPartner.id,
						type: 'Partner',
					},
				};
			});

		return { brpsModifiedPayload };
	}

	onDelete() {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const selectedEntityId = this.selectedEntity.fakeId;

			const deleteQr = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.BRPS_QR))?.find(
				(el) =>
					moment(el.validFrom).format(Formatters.DATE_FORMAT) ===
					moment(this.selectedEntity.validFrom).format(Formatters.DATE_FORMAT)
			);

			store.dispatch('pricePlans/removePricePlanItemData', {
				type: PRICE_PLAN_TYPE.BRPS_QR,
				id: deleteQr?.id,
			});

			store.dispatch('pricePlans/removePricePlanItemData', {
				type: this.BRPS_TYPE,
				id: selectedEntityId,
			});
			const actionEmit = {
				action: 'Delete',
				newChipsItem: deleteQr,
			};

			this.$emit('actionTimeline', actionEmit);

			const oldChips = cloneDeep(this.chipsItems);
			this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
		} else {
			const statusPayload = {
				id: this.selectedEntity.fakeId,
				status: PRICE_PLAN_STATUSES.DELETED,
			};
			this.dispatchUpdateBrpsItemsData(statusPayload);
		}
	}

	async onDuplicate(entity) {
		try {
			const id = await generateUniqueId();
			const newChipsItem = {
				heading: moment(entity?.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
				isDuplicateAndUnloaded: true,
			};

			const selectedEntity = cloneDeep(this.selectedEntity);
			selectedEntity.showProgress = selectedEntity.showProgress === 'Yes';
			entity = {
				...selectedEntity,
				validFrom: entity?.validFrom,
				fakeId: id,
				status: PRICE_PLAN_STATUSES.NEW,
			};
			this.dispatchAddBrpsTermsItemData(
				{
					...selectedEntity,
					validFrom: entity?.validFrom,
				},
				id,
				PRICE_PLAN_STATUSES.NEW,
				this.BRPS_TYPE
			);

			const duplicateQr = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.BRPS_QR))?.find(
				(el) =>
					moment(el.validFrom).format(Formatters.DATE_FORMAT) ===
					moment(this.selectedEntity.validFrom).format(Formatters.DATE_FORMAT)
			);

			this.dispatchAddBrpsTermsItemData(
				{
					...duplicateQr,
					validFrom: entity?.validFrom,
				},
				id,
				PRICE_PLAN_STATUSES.NEW,
				PRICE_PLAN_TYPE.BRPS_QR
			);

			this.dispatchAddBrpsSelectedItemId(id);

			this.setChipsItems([newChipsItem]);

			const actionEmit = {
				action: 'Create',
				newChipsItem: [newChipsItem],
			};

			this.$emit('actionTimeline', actionEmit);
			this.selectedRate = null;
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	async initBrpsConfiguration() {
		try {
			const [partnerRates, changeSetRates] = await Promise.all([
				this.fetchTimelines(),
				this.getBrpsFromChangeSet(),
			]);

			this.setConfiguration(partnerRates, changeSetRates);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	async getBrpsFromChangeSet() {
		const upsertBrpsRates = this.getChangeSetPayloadByActionAndId(
			this.getBrpsId,
			WIZARD_ACTIONS.UPSERT_BRPS
		);
		const deletedBrpsRates = this.getChangeSetPayloadByActionAndId(
			this.getBrpsId,
			WIZARD_ACTIONS.DELETE_BRPS
		);

		const deletedRatesFromChangeSet =
			deletedBrpsRates?.brpsTerms?.brpsDeletedPayload.map((rate) => {
				const id = rate.rateId ?? uuid();
				return { fakeId: id, id, status: PRICE_PLAN_STATUSES.DELETED, validFrom: rate.validFrom };
			}) ?? [];
		const upsertRatesFromChangeSet = cloneDeep(upsertBrpsRates?.brpsTerms) ?? [];

		return [...upsertRatesFromChangeSet, ...deletedRatesFromChangeSet];
	}

	getPreparedTimeline(timeline) {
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
				isDataFetched: false,
			};
		});
	}
	onChipGroupChange(selectedId) {
		this.selectedRate = null;
		this.dispatchAddBrpsSelectedItemId(selectedId);
		if (this.selectedEntity.status != 'New' && this.selectedEntity?.validFrom) {
			this.getDataTimeline();
		}
	}
	async setConfiguration(partnerRates, changeSetRates) {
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

		const newChips = allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW);
		const activeRateId =
			newChips[newChips.length - 1]?.fakeId ??
			allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			allRates[0]?.fakeId;

		this.dispatchUpdateBrpsItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
		this.dispatchAddBrpsSelectedItemId(activeRateId);

		const chips = allRates.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});

		this.setChipsItems(chips);
		if (this.selectedEntity?.validFrom) {
			await this.getDataTimeline();
		}
		if (newChips.length) {
			this.selectedRate = null;
		}
	}

	dispatchAddBrpsTermsItemData(entity, id, status, type) {
		store.dispatch('pricePlans/updatePricePlanItemData', {
			type: type,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}

	dispatchUpdateBrpsItemsData(items) {
		store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: this.BRPS_TYPE,
			payload: items,
		});
	}

	dispatchAddBrpsSelectedItemId(id) {
		store.dispatch('pricePlans/addPricePlanSelectedItemId', { type: this.BRPS_TYPE, id });
	}

	setChipsItems(newItems) {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}

	async getDataTimeline() {
		try {
			await this.$store.dispatch('loadingState/addLoading');
			const { data: entity } = await RepositoryFactory.get('repoBrpsList').getBrpsData(
				this.getBrpsId,
				this.selectedEntity?.validFrom
			);
			entity.showProgress = entity.showProgress ? 'Yes' : 'No';
			const endDate = entity?.earlyTerminationDate ?? entity?.endDate ?? '';
			// if (endDate) {
			// 	this.maxDate = this.getBeforeDateFromEndDate(endDate);
			// }
			// if (entity?.endDate) {
			// 	this.endDate = entity?.endDate;
			// }
			this.selectedRate = {
				...entity,
				primaryPartner: entity.primaryPartner?.name,
			};
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			await this.$store.dispatch('loadingState/deleteLoading');
		}
	}

	async fetchTimelines() {
		try {
			this.chipsLoading = true;
			let timeLines = await this.fetchTimeline();
			return timeLines;
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.chipsLoading = false;
		}
	}

	async fetchTimeline() {
		try {
			const { data: entity } = await RepositoryFactory.get('repoBrpsList').getBrpsTimeline(
				this.getBrpsId
			);
			return (
				entity?.timelineList?.map((el) => ({
					...el,
					id: uuid(),
				})) ?? []
			);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}
}
</script>

<style scoped></style>
