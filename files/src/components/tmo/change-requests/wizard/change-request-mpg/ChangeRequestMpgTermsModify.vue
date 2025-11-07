<template>
	<tmo-price-type-wrapper
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedId"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:customPermissionKey="CONFIGURE_MPG"
		:customMessageError="this.$t('app.error.DATE_ALREADY_USED_IN_MPG')"
		:show-reset-action="showResetAction"
		customDuplicateForm="formDuplicateMPG"
		createEntityDialogConfiguration="formNewMpg"
		:customLatestDateValidation="this.$t('app.error.NOT_THE_LATEST_DATE_MPG')"
		:max-date="maxDate"
		:title="$t('app.label.tmo.CREATE_MPG_TERM')"
		:tab-restriction="TAB_RESTRICTION_MPG_TERMS"
		:delete-dialog-title="$t('app.label.tmo.DELETE_MPG_TERM')"
		enable-delete-dates
		@duplicate="onDuplicate"
		@delete="onDelete"
		@entityCreated="onDuplicate"
		@reset="onReset"
		@chipGroupChange="onChipGroupChange"
	>
		<change-request-mpg-terms
			:step="step"
			:mpgCommitmentData="mpgCommitmentData"
			:modifyData="selectedEntity"
			:isModify="true"
			@nextStepValidationChange="setValidateNext"
			@mpgTermData="getMpgTermData"
			@updateModify="handleModifyData"
		></change-request-mpg-terms>
	</tmo-price-type-wrapper>
</template>

<script>
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import { PRICE_PLAN_TYPE, PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { compareStrings } from '@/utils/helpers/compare.helper';
import moment from 'moment';
import store from '@/store/store';
import { cloneDeep, isEmpty } from 'lodash-es';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { v4 as uuid } from 'uuid';
import Formatters from '@/utils/Formatters';
import { mapGetters } from 'vuex';
export default {
	name: 'ChangeRequestMpgTermsModify',
	components: {
		TmoPriceTypeWrapper,
		ChangeRequestMpgTerms: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgTerms.vue'
			),
	},
	props: {
		step: {
			type: Number,
		},
		mpgCommitmentData: {
			type: Object,
		},
	},
	mixins: [],
	data() {
		return {
			MPG_TYPE: PRICE_PLAN_TYPE.MPG_TERMS,
			chipsItems: [],
			chipsLoading: false,
			selectedRate: null,
			endDate: null,
			TAB_RESTRICTION_MPG_TERMS: TAB_RESTRICTION_KEYS.MPG_TERMS,
			CONFIGURE_MPG: PERMISSION_KEYS_ENUM.CONFIGURE_MPG,
			maxDate: '',
		};
	},
	watch: {
		selectedEntity(selectedEntity, previousEntity) {
			let checkEmitChange = false;
			this.chipsItems = this.chipsItems.map((chip) => {
				if (chip.id === selectedEntity.fakeId && selectedEntity.status !== chip.statuses[0].value) {
					checkEmitChange = true;
					return {
						...chip,
						statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
					};
				}
				return chip;
			});
			if (checkEmitChange) {
				const actionEmit = {
					action: 'Update',
					updateChip: selectedEntity,
				};
				this.$emit('actionTimeline', actionEmit);
			}
		},
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadsByAction',
			'getChangeSetPayloadByAction',
			'getActionsByName',
			'getChangeRequest',
			'getCurrentPartner',
		]),
		...mapGetters('pricePlans', [
			'getPricePlanSelectedItem',
			'getSelectedItemId',
			'getPricePlanItems',
		]),
		...mapGetters('mpg', ['getMPGBillingAcctNumber', 'getMPGId']),
		selectedId() {
			return this.getSelectedItemId(this.MPG_TYPE);
		},
		selectedEntity() {
			return { ...this.getPricePlanSelectedItem(this.MPG_TYPE), ...this.selectedRate };
		},
		showDuplicateAction() {
			return (
				this.showActions() && this.selectedEntity?.status !== PRICE_PLAN_STATUSES.PENDING_DELETE
			);
		},
		showDeleteAction() {
			const status = this.selectedEntity?.status;
			return (
				this.showActions() &&
				(PRICE_PLAN_STATUSES.NEW === status ||
					(PRICE_PLAN_STATUSES.FUTURE === status &&
						this.chipsItems.filter((el) => el.statuses[0].value !== PRICE_PLAN_STATUSES.NEW)
							?.length > 1))
			);
		},
		oneDayInMilisseconds() {
			return 24 * 60 * 60 * 1000;
		},
		computedDeletedMpgPricePlanById() {
			return this.getActionsByName(WIZARD_ACTIONS.DELETE_MPG);
		},
		showResetAction() {
			return this.showActions && this.selectedEntity?.status === PRICE_PLAN_STATUSES.PENDING_DELETE;
		},
	},
	created() {
		this.initMpgConfiguration();
	},
	beforeDestroy() {
		this.$store.dispatch('pricePlans/clearPricePlans');
	},
	methods: {
		async saveModifyMpg() {
			const mpgId = this.getMPGId;
			let isUpdateChangeSet = false;
			let action = WIZARD_ACTIONS.UPSERT_MPG;
			let actionDelete = WIZARD_ACTIONS.DELETE_MPG;
			let createPayloads = [];
			let preparedPayload = this.getModifiedMpgPayload();
			const payload = {
				id: mpgId,
				mpgTerms: preparedPayload?.mpgModifiedPayload,
				commitments: this.getModifiedMpgCommitementsPayload() || [],
				qrList: this.getQrList() ?? [],
			};

			let isPricePlanExistInChangeSet =
				this.getChangeSetPayloadByActionAndId(mpgId, WIZARD_ACTIONS.UPSERT_MPG) ?? {};
			if (isEmpty(preparedPayload.mpgModifiedPayload) && isPricePlanExistInChangeSet) {
				await this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action,
					id: mpgId,
				});
			}

			if (preparedPayload.mpgModifiedPayload.length) {
				if (isEmpty(isPricePlanExistInChangeSet)) {
					createPayloads.push({ action, payload });
				} else {
					isUpdateChangeSet = true;
				}
			}
			if (preparedPayload.mpgDeletedPayload.length) {
				createPayloads = [
					...createPayloads,
					...preparedPayload.mpgDeletedPayload.map((el) => {
						return {
							action: actionDelete,
							payload: {
								mpgName: el.mpgName,
								validFrom: el.validFrom,
								mpgId: mpgId,
								id: el.rateId,
							},
						};
					}),
				];
			}
			if (createPayloads.length) {
				this.$store.dispatch('changeRequest/addToChangeSetBulk', createPayloads);
			}
			if (isUpdateChangeSet) {
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action,
					payload,
				});
			}
		},
		setValidateNext(valid) {
			this.$emit('nextStepValidationChange', valid);
		},
		getModifiedMpgPayload() {
			if (isEmpty(this.getPricePlanItems(this.MPG_TYPE))) {
				return {};
			}

			const rates = Object.values(this.getPricePlanItems(this.MPG_TYPE));
			const mpgModifiedPayload = rates
				.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW)
				.map((rate) => {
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

			const mpgDeletedPayload = rates
				.filter((rate) => rate.status === PRICE_PLAN_STATUSES.PENDING_DELETE)
				.map((rate) => ({ rateId: rate.id, validFrom: rate.validFrom, mpgName: rate.mpgName }));

			return { mpgModifiedPayload, mpgDeletedPayload };
		},
		onReset() {
			const statusPayload = {
				id: this.selectedEntity.fakeId,
				status: PRICE_PLAN_STATUSES.FUTURE,
			};
			this.dispatchUpdateMpgItemStatus(statusPayload);

			if (!this.computedDeletedMpgPricePlanById.length) {
				return;
			}

			const deleteItem = this.computedDeletedMpgPricePlanById.find(
				(item) => item.validFrom === this.selectedEntity.validFrom
			);
			if (!isEmpty(deleteItem)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_MPG,
					id: deleteItem.id,
				});
			}
			// else {
			// 	this.$store.dispatch('changeRequest/updateChangeSetAction', {
			// 		action: WIZARD_ACTIONS.DELETE_MPG,
			// 		payload: [...restDeletedItemsInChangeSet],
			// 	});
			// }
		},
		getModifiedMpgCommitementsPayload() {
			if (isEmpty(this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_COMMITMENTS))) {
				return {};
			}

			const rates = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_COMMITMENTS));
			const mpgModifiedPayload = rates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW);

			return mpgModifiedPayload;
		},
		getQrList() {
			if (isEmpty(this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_QR))) {
				return {};
			}

			const qrList = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_QR))
				.filter((item) => item.status === PRICE_PLAN_STATUSES.NEW)
				.map((item) => {
					return {
						entities: item.entities,
						validFrom: item.validFrom,
						fakeId: item.fakeId,
						isDuplicateAndUnloaded: item.isDuplicateAndUnloaded,
						id: item.fakeId,
					};
				});

			return qrList.filter((list) => list.entities !== undefined);
		},
		getMpgTermData(data) {
			this.$emit('mpgTermData', data);
		},
		async handleModifyData(data) {
			const endDate = data?.duration
				? moment(data?.startDate).add(data?.duration, 'months').format('MM-DD-YYYY')
				: null;
			this.dispatchUpdateMpgItemData({
				...data,
				endDate: endDate,
				fakeId: this.selectedEntity.fakeId,
			});
		},
		async initMpgConfiguration() {
			try {
				const [partnerRates, changeSetRates] = await Promise.all([
					this.fetchTimelines(),
					this.getMpgFromChangeSet(),
				]);

				this.setConfiguration(partnerRates, changeSetRates);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		async getDataTimeline() {
			try {
				await this.$store.dispatch('loadingState/addLoading');
				const { data: entity } = await RepositoryFactory.get('repoMpgList').getMpgData(
					this.getMPGId,
					this.selectedEntity?.validFrom
				);

				const endDate = entity?.earlyTerminationDate ?? entity?.endDate ?? '';
				if (endDate) {
					this.maxDate = this.getBeforeDateFromEndDate(endDate);
				}
				if (entity?.endDate) {
					this.endDate = entity?.endDate;
				}
				this.selectedRate = {
					...entity,
					primaryPartner: entity.primaryPartner?.name,
				};
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				await this.$store.dispatch('loadingState/deleteLoading');
			}
		},
		async fetchTimeline() {
			try {
				const { data: entity } = await RepositoryFactory.get('repoMpgList').getMpgTimeline(
					this.getMPGId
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
		},
		onDelete() {
			if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
				const selectedEntityId = this.selectedEntity.fakeId;

				// Delete commitment chips data
				const deleteCommitment = Object.values(
					this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_COMMITMENTS)
				)?.find((el) => el.validFrom === this.selectedEntity.validFrom);
				store.dispatch('pricePlans/removePricePlanItemData', {
					type: PRICE_PLAN_TYPE.MPG_COMMITMENTS,
					id: deleteCommitment?.id,
				});

				// Delete QR chips data
				const deleteQr = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_QR))?.find(
					(el) => el.validFrom === this.selectedEntity.validFrom
				);
				store.dispatch('pricePlans/removePricePlanItemData', {
					type: PRICE_PLAN_TYPE.MPG_QR,
					id: deleteQr?.id,
				});

				store.dispatch('pricePlans/removePricePlanItemData', {
					type: this.MPG_TYPE,
					id: selectedEntityId,
				});
				const actionEmit = {
					action: 'Delete',
					id: deleteCommitment?.id,
				};
				this.$emit('actionTimeline', actionEmit);
				const oldChips = cloneDeep(this.chipsItems);
				this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
			} else {
				const statusPayload = {
					fakeId: this.selectedEntity.fakeId,
					status: PRICE_PLAN_STATUSES.PENDING_DELETE,
					mpgName: this.selectedEntity.mpgName,
				};
				this.dispatchUpdateMpgItemData(statusPayload);
			}
		},
		async onEntityCreated(entity) {
			const chipPayload = {
				shortfallChargeSchedule: this.selectedEntity?.shortfallChargeSchedule,
				mpgName: this.selectedEntity?.mpgName,
				primaryPartner: this.selectedEntity?.primaryPartner,
				total: this.selectedEntity?.total,
				startDate: this.selectedEntity?.startDate,
			};
			this.selectedRate = null;
			try {
				const id = await generateUniqueId();

				const newChipsItem = {
					heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
					id,
					statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
				};
				this.dispatchAddMpgTermsItemData(
					{ ...chipPayload, ...entity },
					id,
					PRICE_PLAN_STATUSES.NEW,
					this.MPG_TYPE
				);
				this.dispatchAddMpgTermsItemData(
					{ ...entity, startDate: chipPayload?.startDate },
					id,
					PRICE_PLAN_STATUSES.NEW,
					PRICE_PLAN_TYPE.MPG_COMMITMENTS
				);
				this.dispatchAddMpgTermsItemData(
					{ ...entity, startDate: chipPayload?.startDate },
					id,
					PRICE_PLAN_STATUSES.NEW,
					PRICE_PLAN_TYPE.MPG_QR
				);
				this.dispatchAddMpgSelectedItemId(id);
				const actionEmit = {
					action: 'Create',
					newChipsItem: [newChipsItem],
				};
				this.$emit('actionTimeline', actionEmit);
				this.setChipsItems([newChipsItem]);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		dispatchAddMpgTermsItemData(entity, id, status, type) {
			store.dispatch('pricePlans/updatePricePlanItemData', {
				type: type,
				payload: {
					...entity,
					id,
					fakeId: id,
					status,
				},
			});
		},
		async getMpgFromChangeSet() {
			const upsertMpgRates = this.getChangeSetPayloadByActionAndId(
				this.getMPGId,
				WIZARD_ACTIONS.UPSERT_MPG
			);

			const deletedMpgRates = this.getActionsByName(WIZARD_ACTIONS.DELETE_MPG)?.filter(
				(el) => el.mpgId === this.getMPGId
			);
			const deletedRatesFromChangeSet =
				deletedMpgRates?.map((rate) => {
					const id = rate.rateId ?? uuid();
					return {
						fakeId: id,
						id,
						status: PRICE_PLAN_STATUSES.PENDING_DELETE,
						validFrom: rate.validFrom,
					};
				}) ?? [];
			const upsertRatesFromChangeSet = cloneDeep(upsertMpgRates?.mpgTerms) ?? [];

			return [...upsertRatesFromChangeSet, ...deletedRatesFromChangeSet];
		},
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

			this.dispatchUpdateMpgItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
			this.dispatchAddMpgSelectedItemId(activeRateId);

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
		},
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		dispatchAddMpgSelectedItemId(id) {
			store.dispatch('pricePlans/addPricePlanSelectedItemId', { type: this.MPG_TYPE, id });
		},
		async dispatchAddMpgCommitmentSelectedItemId() {
			const commitmentId = await Object.values(
				this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_COMMITMENTS)
			)?.find(
				(el) =>
					moment(el.validFrom).format(Formatters.DATE_FORMAT) ===
					moment(this.selectedEntity.validFrom).format(Formatters.DATE_FORMAT)
			)?.fakeId;
			const actionEmit = {
				action: 'Get',
				id: commitmentId,
			};
			this.$emit('actionTimeline', actionEmit);
		},
		dispatchUpdateMpgItemsData(items) {
			store.dispatch('pricePlans/updatePricePlanItemsData', {
				type: this.MPG_TYPE,
				payload: items,
			});
		},
		dispatchUpdateMpgItemData(item) {
			store.dispatch('pricePlans/updatePricePlanItemData', {
				type: this.MPG_TYPE,
				payload: item,
			});
		},
		dispatchUpdateMpgItemStatus(item) {
			store.dispatch('pricePlans/updatePricePlanItemStatus', {
				type: this.MPG_TYPE,
				payload: item,
			});
		},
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

				this.entity = {
					...selectedEntity,
					validFrom: entity?.validFrom,
					fakeId: id,
					status: PRICE_PLAN_STATUSES.NEW,
				};
				this.dispatchAddMpgTermsItemData(
					{
						...selectedEntity,
						validFrom: entity?.validFrom,
					},
					id,
					PRICE_PLAN_STATUSES.NEW,
					this.MPG_TYPE
				);

				const duplicateCommitment = Object.values(
					this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_COMMITMENTS)
				)?.find(
					(el) =>
						moment(el.validFrom).format(Formatters.DATE_FORMAT) ===
						moment(this.selectedEntity.validFrom).format(Formatters.DATE_FORMAT)
				);

				this.dispatchAddMpgTermsItemData(
					{
						...duplicateCommitment,
						validFrom: entity?.validFrom,
					},
					id,
					PRICE_PLAN_STATUSES.NEW,
					PRICE_PLAN_TYPE.MPG_COMMITMENTS
				);

				const duplicateQr = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.MPG_QR))?.find(
					(el) =>
						moment(el.validFrom).format(Formatters.DATE_FORMAT) ===
						moment(this.selectedEntity.validFrom).format(Formatters.DATE_FORMAT)
				);

				this.dispatchAddMpgTermsItemData(
					{
						...duplicateQr,
						validFrom: entity?.validFrom,
					},
					id,
					PRICE_PLAN_STATUSES.NEW,
					PRICE_PLAN_TYPE.MPG_QR
				);

				this.dispatchAddMpgSelectedItemId(id);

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
		},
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
		},
		onChipGroupChange(selectedId) {
			this.selectedRate = null;
			this.dispatchAddMpgSelectedItemId(selectedId);
			this.dispatchAddMpgCommitmentSelectedItemId();
			if (this.selectedEntity.status != 'New' && this.selectedEntity?.validFrom) {
				this.getDataTimeline();
			}
		},
		showActions() {
			return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
		},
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
		},
		formatDate(date) {
			return `${date.getFullYear()}-${
				date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1
			}-${date.getDate()}`;
		},
		getBeforeDateFromEndDate(date) {
			const previousDateTimespan = new Date(date).getTime() - this.oneDayInMilisseconds;
			const previousDate = new Date(previousDateTimespan);
			return this.formatDate(previousDate);
		},
	},
};
</script>

<style scoped></style>
