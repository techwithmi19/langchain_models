<template>
	<tmo-price-type-wrapper
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedId"
		:customPermissionKey="CONFIGURE_MPG"
		:disable-add-button="true"
		:title="$t('app.tab.tmo.MPG_COMMITMENT_CHARGE')"
		@chipGroupChange="onChipGroupChange"
	>
		<change-request-mpg-commitment-charge-period
			:step="step"
			:mpgTermData="mpgTermData"
			:modifyData="selectedEntity"
			:isModify="true"
			@mpgCommitmentData="getMpgCommitmentData"
			@updateModify="handleModifyData"
			entityHeaderName="headerChangeRequestCommitmentPeriodModify"
			entitySubHeaderName="headerChangeRequestChargePeriodModify"
		/>
	</tmo-price-type-wrapper>
</template>

<script>
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import { EventBus } from '@/plugins/event-bus';
import { PRICE_PLAN_TYPE, PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';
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
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { v4 as uuid } from 'uuid';
import Formatters from '@/utils/Formatters';
import { mapGetters } from 'vuex';
export default {
	name: 'ChangeRequestMpgCommitmentChargePeriodModify.vue',
	components: {
		TmoPriceTypeWrapper,
		ChangeRequestMpgCommitmentChargePeriod: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgCommitmentChargePeriod.vue'
			),
	},
	props: {
		step: {
			type: Number,
		},
		mpgTermData: {
			type: Object,
		},
		handleTimeline: {
			type: Object,
		},
		entityHeaderName: {
			type: String,
		},
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadsByAction',
			'getChangeSetPayloadByAction',
			'getChangeRequest',
			'getActionsByName',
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
			return { ...this.getPricePlanSelectedItem(this.MPG_TYPE) };
		},
		oneDayInMilisseconds() {
			return 24 * 60 * 60 * 1000;
		},
	},
	data() {
		return {
			MPG_TYPE: PRICE_PLAN_TYPE.MPG_COMMITMENTS,
			chipsItems: [],
			chipsLoading: false,
			endDate: null,
			CONFIGURE_MPG: PERMISSION_KEYS_ENUM.CONFIGURE_MPG,
			maxDate: '',
			minDate: '1970-01-01',
		};
	},
	watch: {
		handleTimeline: {
			async handler(action) {
				const oldChips = cloneDeep(this.chipsItems);
				if (action.action === 'Get') {
					this.onChipGroupChange(action.id);
				}
				if (action.action === 'Delete') {
					this.chipsItems = oldChips.filter((chip) => chip.id !== action.id);
				}
				if (action.action === 'Create') {
					this.chipsItems = [...this.chipsItems, ...action.newChipsItem];
				}
				if (action.action === 'Update') {
					this.chipsItems = this.chipsItems.map((chip) => {
						if (chip.heading === action.updateChip.validFrom) {
							return {
								...chip,
								statuses: [{ value: action.updateChip.status, text: action.updateChip.status }],
							};
						}
						return chip;
					});
				}
			},
			deep: true,
		},
		step(nextStep) {
			if (nextStep === 2) {
				const newChips = this.chipsItems.filter(
					(chips) =>
						chips.statuses.filter((status) => status.text === PRICE_PLAN_STATUSES.NEW).length
				);
				if (newChips.length) {
					this.$nextTick(() => {
						this.onChipGroupChange(newChips[newChips.length - 1]?.id);
					});
				}
			}
		},
	},
	created() {
		this.initMpgConfiguration();
	},
	methods: {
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
		async handleModifyData(data) {
			this.dispatchUpdateMpgItemData({
				...data,
				fakeId: this.selectedEntity.fakeId,
			});
		},
		dispatchUpdateMpgItemData(item) {
			store.dispatch('pricePlans/updatePricePlanItemData', {
				type: this.MPG_TYPE,
				payload: item,
			});
		},
		setConfiguration(partnerRates, changeSetRates) {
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
				this.getDataTimeline();
			}
		},
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		dispatchAddMpgSelectedItemId(id) {
			store.dispatch('pricePlans/addPricePlanSelectedItemId', { type: this.MPG_TYPE, id });
		},
		dispatchUpdateMpgItemsData(items) {
			store.dispatch('pricePlans/updatePricePlanItemsData', {
				type: this.MPG_TYPE,
				payload: items,
			});
		},
		async onChipGroupChange(selectedId) {
			this.dispatchAddMpgSelectedItemId(selectedId);
			if (this.selectedEntity.status != 'New' && this.selectedEntity?.validFrom) {
				this.getDataTimeline();
			}
		},
		async getDataTimeline() {
			try {
				const id = this.selectedEntity.fakeId;
				await this.$store.dispatch('loadingState/addLoading');
				const { data: entity } = await RepositoryFactory.get(
					'repoMpgList'
				).getCommitmentChargePeriod(this.getMPGId, this.selectedEntity?.validFrom);
				this.minDate = this.getNextDateFromToday();
				entity.map((x) => {
					if (!x.mpgValue) {
						x.mpgValue = x?.subItems?.flatMap((y) => y?.mpgValue).reduce((a, b) => a + b, 0);
					}
				});

				this.dispatchUpdateMpgItemData({
					entities: entity.map((el, index) => {
						return {
							...el,
							id: index,
							subItems:
								el?.subItems?.map((subItem, subindex) => {
									return {
										...subItem,
										id: subindex,
										commitmentId: index,
									};
								}) ?? [],
						};
					}),
					fakeId: id,
				});
			} catch (error) {
				EventBus.$emit('global-error', error);
			} finally {
				await this.$store.dispatch('loadingState/deleteLoading');
			}
		},
		getNextDateFromToday() {
			const nextDateTimespan = new Date().getTime() + this.oneDayInMilisseconds;
			const nextDate = new Date(nextDateTimespan);
			return this.formatDate(nextDate);
		},
		formatDate(date) {
			return `${date.getFullYear()}-${
				date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1
			}-${date.getDate()}`;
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

			const upsertRatesFromChangeSet = !isEmpty(upsertMpgRates)
				? cloneDeep(upsertMpgRates?.commitments) ?? []
				: [];
			return [...upsertRatesFromChangeSet, ...deletedRatesFromChangeSet];
		},
		getMpgCommitmentData(data) {
			this.$emit('mpgCommitmentData', data);
		},
		async fetchTimeline() {
			try {
				const { data: entity } = await RepositoryFactory.get('repoMpgList').getCommitmentTimeline(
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
	},
};
</script>

<style scoped></style>
