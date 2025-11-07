<template>
	<div>
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedId"
			create-entity-dialog-configuration="formNewPricePlanRateAccessSuspend"
			:title="$t('app.label.tmo.CREATE_SERVICE_FEE_CHARGE')"
			:show-delete-action="showDeleteAction"
			:show-reset-action="showResetAction"
			:show-duplicate-action="showDuplicateAction"
			:disable-add-button="disabledAdd"
			:custom-permission-key="SERVICE_FEE_CREATE_DELETE"
			@duplicate="onDuplicate"
			@chipGroupChange="onChipGroupChange"
			@entityCreated="onEntityCreated"
			@delete="onDelete"
			@reset="onReset"
		>
			<ServiceFeeChargeCreateModeComponent
				:entity-list="tableDataSelectedEntity"
				:selectedEntity="selectedEntity"
				@handleEntityCreate="handleEntityCreate"
				@handleEntityEdit="$emit('handleEntityEdit', $event)"
				@updateChips="updateChips"
			></ServiceFeeChargeCreateModeComponent>
		</tmo-price-type-wrapper>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import { compareStrings } from '@/utils/helpers/compare.helper';
import { v4 as uuid } from 'uuid';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import store from '@/store/store';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import { mapGetters } from 'vuex';
import { isEmpty } from 'lodash';
import { PRICE_PLAN_MODE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import cloneDeep from 'lodash-es/cloneDeep';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ServiceFeeChargeModifyModeComponent',
	components: {
		TmoPriceTypeWrapper,
		ServiceFeeChargeCreateModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/service-fee-charge/ServiceFeeChargeCreateModeComponent'
			),
	},
	computed: {
		...mapGetters('changeRequest', [
			'getCurrentPartner',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getChangeSetPayloadByActionAndId',
			'getChangeRequest',
		]),
		...mapGetters('pricing', [
			'getPricePlanItems',
			'getPricePlanSelectedItem',
			'getDataSelectedItemId',
			'getPricePlanActiveItemId',
		]),
		selectedId() {
			return this.getDataSelectedItemId(PRICE_PLAN_TYPE.SERVICE_FEE);
		},
		selectedEntity() {
			return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.SERVICE_FEE);
		},
		tableDataSelectedEntity() {
			return this.selectedEntity?.serviceFeeChargesInfoResultElements ?? [];
		},
		showActions() {
			return !this.chipsLoading && !this.dataLoading && !isEmpty(this.selectedEntity?.fakeId);
		},
		showDeleteAction() {
			const status = this.selectedEntity?.status;
			const futureChips =
				this.chipsItems?.filter(
					(item) => item?.statuses?.[0]?.text === PRICE_PLAN_STATUSES.FUTURE
				) ?? [];

			return (
				this.showActions &&
				(PRICE_PLAN_STATUSES.NEW === status ||
					futureChips?.[futureChips?.length - 1]?.fakeId === this.selectedEntity?.fakeId)
			);
		},
		showResetAction() {
			const pendingDeleteChips =
				this.chipsItems?.filter(
					(item) => item?.statuses?.[0]?.text === PRICE_PLAN_STATUSES.PENDING_DELETE
				) ?? [];
			return this.showActions && pendingDeleteChips?.[0]?.fakeId === this.selectedEntity?.fakeId;
		},
		showDuplicateAction() {
			return (
				!this.disabledAdd &&
				this.showActions &&
				![PRICE_PLAN_STATUSES.DELETED, PRICE_PLAN_STATUSES.PENDING_DELETE].includes(
					this.selectedEntity?.status
				)
			);
		},
		disabledAdd() {
			const statusList = this.chipsItems?.flatMap((x) => x.statuses)?.map((x) => x.text) ?? [];
			return statusList.includes(PRICE_PLAN_STATUSES.NEW);
		},
	},
	data() {
		return {
			chipsItems: [],
			chipsLoading: false,
			contextChange: false,
			dataLoading: false,
			SERVICE_FEE_CREATE_DELETE: PERMISSION_KEYS_ENUM.SERVICE_FEE_DELETE,
		};
	},
	created() {
		this.initServiceFeeConfiguration();
	},
	watch: {
		getContext(prevContext) {
			if (this.selectedId) {
				this.dispatchAddServiceFeeSelectedItemId(null);
			}
			const newSelect = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.SERVICE_FEE))?.find(
				(el) => el.priceId === prevContext.id && el.priceId !== this.selectedEntity?.priceId
			);

			this.contextChange = true;
			if (!isEmpty(newSelect)) {
				this.dispatchAddServiceFeeSelectedItemId(newSelect?.fakeId);
			}
		},
		selectedEntity(selectedEntity) {
			this.chipsItems = this.chipsItems.map((chip) => {
				if (chip.id === selectedEntity?.fakeId) {
					return {
						...chip,
						heading: selectedEntity?.validFrom,
						statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
					};
				}
				return { ...chip };
			});

			this.updateRateData(selectedEntity);
		},
	},
	methods: {
		handleEntityCreate() {
			this.$emit('handleEntityCreate', { ...this.selectedEntity, id: undefined });
		},
		async initServiceFeeConfiguration() {
			try {
				let partnerRates = (await this.fetchTimeline()) ?? [];
				if (
					partnerRates?.length ||
					this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE)?.length
				) {
					this.setConfiguration([...partnerRates]);
				}
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		async fetchTimeline() {
			try {
				this.chipsLoading = true;

				const { data: timelineData } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getServiceFeeTimeline(this.getCurrentPartner?.id);
				return timelineData;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.chipsLoading = false;
			}
		},
		async updateRateData(entity) {
			// if data already has been fetched => return
			if (entity?.isDataFetched !== false) {
				return;
			}

			let rate =
				entity.action === PRICE_PLAN_MODE.CREATE
					? this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE)?.filter(
							(item) =>
								item.action === PRICE_PLAN_MODE.CREATE && item.validFrom === entity.validFrom
					  ) ?? []
					: await this.fetchRateDataFromPartner(entity);

			if (entity.action === PRICE_PLAN_MODE.CREATE) {
				rate = rate?.map((item) => {
					return { ...item, fakeId: entity?.fakeId };
				});
				rate = { totalRowsCount: rate.length, serviceFeeChargesInfoResultElements: rate };
			}

			const updatedEntity = { ...entity, ...rate, isDataFetched: true };
			this.dispatchUpdateServiceFeeItemData({
				...updatedEntity,
				otcId: updatedEntity.otcId,
				tariffId: updatedEntity.tariffId,
				validFrom: entity.validFrom,
			});
		},

		async fetchRateDataFromPartner(entity) {
			try {
				if (entity) this.dataLoading = true;
				const tarrifId = entity?.tariffId?.toString() ?? '';
				const otcId = entity?.otcId?.toString() ?? '';

				const { data: rate } = await RepositoryFactory.get('repoPricePlanList').getServiceFeeRates(
					tarrifId,
					this.getCurrentPartner?.id,
					entity?.validFrom,
					otcId
				);

				if (rate?.serviceFeeChargesInfoResultElements) {
					rate.serviceFeeChargesInfoResultElements = rate?.serviceFeeChargesInfoResultElements?.map(
						(item, index) => {
							const serviceFeeId = `${entity.validFrom
								?.split('T')?.[0]
								?.match(/\d+/g)
								?.join('')}${index}`;
							const serviceFee =
								this.getChangeSetPayloadByActionAndId(
									serviceFeeId,
									WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE
								) ?? {};
							return {
								...item,
								id: serviceFeeId,
								fakeId: entity?.fakeId,
								validFrom: item.startDtm,
								accountType: item?.acctType,
								invoiceDescription: item.invoiceDesc,
								label: serviceFee.label ?? item.label,
								endDate: serviceFee.endDate ?? item.endDtm,
								action: PRICE_PLAN_MODE.MODIFY,
								hideDeleteBtn: true,
								isEndDate: !!item?.endDtm,
								hideEditBtn: true,
							};
						}
					);
					return rate;
				} else {
					return (
						this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE)?.filter(
							(serviceFee) => entity.validFrom === serviceFee.validFrom
						) ?? []
					);
				}
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.dataLoading = false;
			}
		},
		setConfiguration(partnerRates) {
			const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
			const activeRateId =
				preparedTimeline.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
				preparedTimeline[0]?.fakeId;

			this.dispatchUpdateServiceFeeItemsData(
				transformToNormalizedRecord(preparedTimeline, 'fakeId')
			);
			this.dispatchAddServiceFeeSelectedItemId(activeRateId);

			const chips = preparedTimeline.map((rate) => {
				return {
					id: rate.fakeId,
					heading: rate.validFrom,
					fakeId: rate.fakeId,
					statuses: [{ value: rate?.status, text: rate.status }],
				};
			});

			this.setChipsItems(chips);
		},
		getPreparedTimeline(timeline) {
			const deletedServiceFee = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.DELETE_SERVICE_FEE_CHARGE
			);
			const newServiceFee =
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE)
					?.filter((item) => item.action === PRICE_PLAN_MODE.CREATE)
					?.map((item) => {
						return {
							validFrom: item.validFrom,
							validTo: item.endDate,
							action: PRICE_PLAN_MODE.CREATE,
						};
					})
					?.filter(
						(obj, index, self) => index === self.findIndex((o) => o.validFrom === obj.validFrom)
					) ?? [];
			const sortedRates = [...timeline, ...newServiceFee].sort((a, b) =>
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
					nextValidFromMomentDate && moment(nextValidFromMomentDate).isSameOrBefore(today);

				let status;

				if (currentIsBefore && nextIsBefore) {
					status = PRICE_PLAN_STATUSES.EXPIRED;
				} else if (currentIsBefore && !nextIsBefore) {
					status = PRICE_PLAN_STATUSES.ACTIVE;
				} else {
					const isDeleted = deletedServiceFee?.serviceFeeinfo?.some(
						(item) =>
							moment(item.validFrom).format(Formatters.DATE_FORMAT) === currentValidFromMomentDate
					);
					status = isDeleted ? PRICE_PLAN_STATUSES.PENDING_DELETE : PRICE_PLAN_STATUSES.FUTURE;
				}

				status = rate.action === PRICE_PLAN_MODE.CREATE ? PRICE_PLAN_STATUSES.NEW : status;

				return {
					...rate,
					status,
					fakeId: uuid(),
					isDataFetched: false,
				};
			});
		},
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		onChipGroupChange(selectedId) {
			if (!this.contextChange) {
				this.dispatchAddServiceFeeSelectedItemId(selectedId);
			}
			this.contextChange = false;
		},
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
		},
		async onDelete() {
			if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
				const payloads = this.getChangeSetPayloadsByAction(
					WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE
				)?.filter((item) => item?.validFrom === this.selectedEntity?.validFrom);
				payloads.map((payload) => {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE,
						id: payload?.id,
					});
				});
				this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: this.getChangeRequest,
				});

				const selectedEntityId = this.selectedEntity.fakeId;
				this.dispatchAddSelectedItemId(this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.SERVICE_FEE));
				store.dispatch('pricing/removePricePlanItemData', {
					type: PRICE_PLAN_TYPE.SERVICE_FEE,
					id: selectedEntityId,
				});

				const oldChips = cloneDeep(this.chipsItems);
				this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
			} else {
				try {
					let currentData = {
						...this.selectedEntity,
						id: this.selectedEntity?.fakeId,
						status: PRICE_PLAN_STATUSES.PENDING_DELETE,
						chipId: this.selectedEntity.fakeId,
						validFrom: moment(this.selectedEntity?.validFrom).format(Formatters.DATE_FORMAT),
					};
					const selectedData = cloneDeep(this.selectedEntity);
					selectedData.serviceFeeChargesInfoResultElements =
						selectedData?.serviceFeeChargesInfoResultElements?.map((x) => {
							return { ...x, accountType: x?.accountType?.name };
						});
					let sfcData = {
						...selectedData,
						validFrom: moment(this.selectedEntity?.validFrom).format(Formatters.DATE_FORMAT),
						validTo: this.selectedEntity?.validTo
							? moment(this.selectedEntity?.validTo).format(Formatters.DATE_FORMAT)
							: null,
						type: this.selectedEntity.type,
						tariffId: this.selectedEntity.tariffId,
						otcId: this.selectedEntity.otcId,
						partnerCategory:
							this.selectedEntity?.serviceFeeChargesInfoResultElements?.[0]?.accountType?.name,
					};
					const deletedSfc = cloneDeep(
						this.getChangeSetPayloadByAction(WIZARD_ACTIONS.DELETE_SERVICE_FEE_CHARGE)
					);
					if (isEmpty(deletedSfc)) {
						await generateUniqueId().then(async (uniqueId) => {
							let dataPayload = {
								id: uniqueId,
								serviceFeeinfo: [sfcData],
							};
							await this.$store.dispatch('changeRequest/addToChangeSet', {
								action: WIZARD_ACTIONS.DELETE_SERVICE_FEE_CHARGE,
								payload: dataPayload,
							});
						});
					} else {
						deletedSfc.serviceFeeinfo.push(sfcData);
						const dataPayload = { id: deletedSfc.id, serviceFeeinfo: deletedSfc.serviceFeeinfo };
						this.$store.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.DELETE_SERVICE_FEE_CHARGE,
							payload: dataPayload,
						});
					}

					this.chipsItems.map((chip) => {
						if (chip.id === this.selectedEntity.fakeId)
							chip.statuses = [
								{
									value: PRICE_PLAN_STATUSES.PENDING_DELETE,
									text: PRICE_PLAN_STATUSES.PENDING_DELETE,
								},
							];
					});

					this.dispatchUpdateServiceFeeItemData(currentData);
				} catch (e) {
					EventBus.$emit('global-error', e);
				} finally {
					this.postChangeRequest();
				}
			}
		},
		onReset() {
			try {
				let payload = {
					...this.selectedEntity,
					id: this.selectedEntity?.fakeId,
					status: PRICE_PLAN_STATUSES.FUTURE,
					chipId: this.selectedEntity.fakeId,
				};
				this.chipsItems.map((chip) => {
					if (chip.id === this.selectedEntity.fakeId)
						chip.statuses = [
							{
								value: PRICE_PLAN_STATUSES.FUTURE,
								text: PRICE_PLAN_STATUSES.FUTURE,
							},
						];
				});
				this.dispatchUpdateServiceFeeItemData(payload);
				const deletedSfc = cloneDeep(
					this.getChangeSetPayloadByAction(WIZARD_ACTIONS.DELETE_SERVICE_FEE_CHARGE)
				);
				if (deletedSfc?.serviceFeeinfo?.length > 1) {
					const validFrom = moment(this.selectedEntity?.validFrom).format(Formatters.DATE_FORMAT);
					deletedSfc.serviceFeeinfo = deletedSfc?.serviceFeeinfo?.filter(
						(x) => x.validFrom !== validFrom
					);
					const dataPayload = { id: deletedSfc.id, serviceFeeinfo: deletedSfc.serviceFeeinfo };
					this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.DELETE_SERVICE_FEE_CHARGE,
						payload: dataPayload,
					});
				} else {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						id: deletedSfc?.id,
						action: WIZARD_ACTIONS.DELETE_SERVICE_FEE_CHARGE,
					});
				}
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.postChangeRequest();
			}
		},
		async onDuplicate(entity) {
			try {
				const id = await generateUniqueId();
				const newChipsItem = {
					heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
					id,
					statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
				};

				this.dispatchAddItemData(entity, id, PRICE_PLAN_STATUSES.NEW);
				const payloadData = [];

				await this.selectedEntity?.serviceFeeChargesInfoResultElements
					?.filter((data) => !data?.endDtm)
					?.map(async (item) => {
						await generateUniqueId().then((uniqueId) => {
							let payload = {
								fakeId: id,
								id: uniqueId,
								taxCategoryCode: item.taxCategoryCode,
								accountType: item.accountType,
								invoiceDescription: item.invoiceDescription,
								label: item.label,
								pricePlanCategory: item.pricePlanCategory,
								feeType: item.feeType,
								glAccount: item.glAccount,
								glLineText: item.glLineText,
								prorate: item.prorate,
								currentPrice: item.currentPrice,
								overridePrice: item.overridePrice,
								validFrom: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
								action: PRICE_PLAN_MODE.CREATE,
							};

							payloadData.push(payload);

							this.$store.dispatch('changeRequest/addToChangeSet', {
								action: WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE,
								payload: payload,
							});
						});
					});

				const rate = {
					totalRowsCount: payloadData.length,
					serviceFeeChargesInfoResultElements: payloadData,
				};

				const updatedEntity = { ...rate, isDataFetched: true };
				this.dispatchAddSelectedItemId(id);
				this.dispatchUpdateServiceFeeItemData({
					...updatedEntity,
					fakeId: id,
					validFrom: entity.validFrom,
				});
				this.setChipsItems([newChipsItem]);
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.postChangeRequest();
			}
		},
		postChangeRequest() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest?.id,
				entity: this.getChangeRequest,
			});
		},
		dispatchUpdateServiceFeeItemsData(items) {
			store.dispatch('pricing/updatePricePlanItemsData', {
				type: PRICE_PLAN_TYPE.SERVICE_FEE,
				payload: items,
			});
		},
		dispatchAddServiceFeeSelectedItemId(id) {
			store.dispatch('pricing/addPricePlanSelectedItemId', {
				type: PRICE_PLAN_TYPE.SERVICE_FEE,
				id,
			});
		},
		dispatchUpdateServiceFeeItemData(item) {
			store.dispatch('pricing/updatePricePlanItemData', {
				type: PRICE_PLAN_TYPE.SERVICE_FEE,
				payload: item,
			});
		},
		dispatchAddItemData(entity, id, status) {
			store.dispatch('pricing/addPricePlanItemData', {
				type: PRICE_PLAN_TYPE.SERVICE_FEE,
				payload: {
					...entity,
					id,
					fakeId: id,
					status,
				},
			});
		},
		dispatchAddSelectedItemId(id) {
			store.dispatch('pricing/addPricePlanSelectedItemId', {
				type: PRICE_PLAN_TYPE.SERVICE_FEE,
				id,
			});
		},
		updateChips(id) {
			const index = this.chipsItems.findIndex((item) => item.id === id);
			this.chipsItems.splice(index, 1);
		},
	},
};
</script>

<style scoped></style>
