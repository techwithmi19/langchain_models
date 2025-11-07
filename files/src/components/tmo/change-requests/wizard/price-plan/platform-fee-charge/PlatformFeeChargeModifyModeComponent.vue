<template>
	<v-card class="px-2 py-2">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedId"
			create-entity-dialog-configuration="formNewPricePlanRateAccessSuspend"
			:title="$t('app.label.tmo.CREATE_PLATFORM_FEE_CHARGE')"
			:disable-add-button="disabledAdd"
			:show-delete-action="showDeleteAction"
			:show-reset-action="showResetAction"
			:show-duplicate-action="showDuplicateAction"
			:custom-permission-key="PLATFORM_FEE_CREATE_DELETE"
			@chipGroupChange="onChipGroupChange"
			@entityCreated="onEntityCreated"
			@delete="onDelete"
			@reset="onReset"
			@duplicate="onDuplicate"
		>
			<entity-data-table
				entity-headers-name="headersChangeRequestPlatformFeeCharge"
				hide-refresh-button
				:entities="entities"
				:loading="dataLoading"
				:edit-permission-key="PLATFORM_FEE_CREATE_EDIT"
				:delete-permission-key="PLATFORM_FEE_CREATE_DELETE"
				:hideModifyActions="isDisableActions"
				:search="search"
				:custom-fuse-options="customFuseOptions"
				:isTextTruncate="true"
				@initEditingOfEntity="editEntity"
				@initRemovalOfEntity="showDeleteServiceDialog"
				@initRollbackOfEntity="handleRollbackEntity"
				@searchInput="handleSearchInput"
			>
				<template v-slot:tableHeader>
					<entity-secure-button
						:disabled="isDisableActions || !!entities?.length"
						:permission-key="PLATFORM_FEE_CREATE"
						:label="$t('app.buttonNames.tmo.CONFIGURE_PLATFORM_FEE_CHARGE')"
						icon-embedded="mdi-plus"
						color="primary"
						v-if="showButton"
						@click="handleEntityCreate"
					/>
				</template>
			</entity-data-table>
			<entity-delete
				:entity-delete-dialog="entityDeleteDialog"
				:entity="tempDeleteEntity"
				@disapprove-deletion="cancelDelete"
				@entityDeleteDelegate="initRemovalOfEntity"
			/>
		</tmo-price-type-wrapper>
	</v-card>
</template>

<script>
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { transformToNormalizedRecord } from '@/utils/helpers/transform.helper';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import { compareStrings } from '@/utils/helpers/compare.helper';
import store from '@/store/store';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import { v4 as uuid } from 'uuid';
import {
	PRICE_PLAN_MODE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { isEmpty } from 'lodash';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import cloneDeep from 'lodash-es/cloneDeep';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDelete from '@/components/commons/EntityDelete';

export default {
	name: 'PlatformFeeChargeModifyModeComponent',
	components: {
		TmoPriceTypeWrapper,
		EntitySecureButton,
		EntityDataTable,
		EntityDelete,
	},
	props: {
		parentEntityid: {
			type: String,
		},
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			contextChange: false,
			dataLoading: false,
			PLATFORM_FEE_CREATE: PERMISSION_KEYS_ENUM.PLATFORM_FEE_CREATE,
			PLATFORM_FEE_CREATE_EDIT: PERMISSION_KEYS_ENUM.PLATFORM_FEE_EDIT,
			PLATFORM_FEE_CREATE_DELETE: PERMISSION_KEYS_ENUM.PLATFORM_FEE_DELETE,
			tempDeleteEntity: null,
			entityDeleteDialog: false,
			search: null,
			chipsLoading: false,
			chipsItems: [],
			entityList: [],
			customFuseOptions: {
				threshold: 0.0,
			},
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getCurrentPartner',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getChangeSetPayloadByActionAndId',
			'getChangeRequest',
			'deleteChangeSetAction',
			'getAllActionByPricePlanId',
			'isImsiRealTime',
			'isDecommissionPartner',
		]),
		...mapGetters('pricing', [
			'getPricePlanItems',
			'getPricePlanSelectedItem',
			'getDataSelectedItemId',
			'getPricePlanActiveItemId',
			'getPricePlanSelectedItemById',
		]),
		...mapGetters('permission', ['isEditLocked']),
		...mapGetters('catalog', {
			getContext: 'getContext',
		}),

		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
		isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		entities() {
			return this.isModifyPartner
				? this.tableDataSelectedEntity ?? []
				: this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE) ?? [];
		},

		selectedEntity() {
			return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.PLATFORM_FEE);
		},
		tableDataSelectedEntity() {
			return this.selectedEntity?.platformFeeChargesInfoResultElements ?? [];
		},
		selectedId() {
			return this.getDataSelectedItemId(PRICE_PLAN_TYPE.PLATFORM_FEE);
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

			return this.showActions && PRICE_PLAN_STATUSES.NEW === status;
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
		showButton() {
			return this.isModifyPartner ? this.selectedEntity?.status === PRICE_PLAN_STATUSES.NEW : true;
		},
	},
	watch: {
		getContext(prevContext) {
			if (this.selectedId) {
				this.dispatchAddPlatformFeeSelectedItemId(null);
			}
			const newSelect = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.PLATFORM_FEE))?.find(
				(el) => el.priceId === prevContext.id && el.priceId !== this.selectedEntity?.priceId
			);
			this.contextChange = true;
			if (!isEmpty(newSelect)) {
				this.dispatchAddPlatformFeeSelectedItemId(newSelect?.fakeId);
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
	created() {
		this.initPlatformFeeConfiguration();
	},
	methods: {
		handleEntityCreate() {
			this.$emit('handleEntityCreate', { ...this.selectedEntity, id: undefined });
		},
		async editEntity(entity) {
			this.$emit('handleEntityEdit', entity);
		},
		async handleRollbackEntity({ id }) {
			const modifiedServiceData = cloneDeep(this.getAllActionByPricePlanId(id));
			await this.$store.dispatch('changeRequest/deleteChangeSetActionBulk', modifiedServiceData);
			this.postChangeRequest();
		},
		showDeleteServiceDialog(entity) {
			this.tempDeleteEntity = entity;
			this.entityDeleteDialog = true;
		},
		cancelDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
		},
		initRemovalOfEntity(entity) {
			if (this.isModifyPartner) {
				const selectedServiceFee = cloneDeep(
					this.getPricePlanSelectedItemById(
						PRICE_PLAN_TYPE.PLATFORM_FEE,
						entity?.fakeId ?? this.selectedEntity?.fakeId
					)
				);
				selectedServiceFee.platformFeeChargesInfoResultElements =
					selectedServiceFee?.platformFeeChargesInfoResultElements?.filter(
						(item) => item.id !== entity.id
					);
				store.dispatch('pricing/updatePricePlanItemData', {
					type: PRICE_PLAN_TYPE.PLATFORM_FEE,
					payload: selectedServiceFee,
				});
				if (!selectedServiceFee?.platformFeeChargesInfoResultElements?.length) {
					store.dispatch('pricing/removePricePlanItemData', {
						id: entity?.fakeId,
						type: PRICE_PLAN_TYPE.PLATFORM_FEE,
					});
					//this.$emit('updateChips', entity?.fakeId);
					this.updateChips(entity?.fakeId);
				}
			}

			this.$store
				.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE,
					id: entity.id,
				})
				.then(() => {
					this.postChangeRequest();
				});
			this.cancelDelete();
		},
		async initPlatformFeeConfiguration() {
			try {
				let partnerRates = (await this.fetchTimeline()) ?? [];
				if (
					partnerRates?.length ||
					this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE)?.length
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
				).getPlatformFeeTimeline(this.getCurrentPartner?.id);
				return timelineData?.timelineList;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.chipsLoading = false;
			}
		},

		getPreparedTimeline(timeline) {
			const deletedServiceFee = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.DELETE_PLATFORM_FEE_CHARGE
			);
			const newPlatformFee =
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE)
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
			const sortedRates = [...timeline, ...newPlatformFee].sort((a, b) =>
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

		setConfiguration(partnerRates) {
			const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
			const activeRateId =
				preparedTimeline.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
				preparedTimeline[0]?.fakeId;

			this.dispatchUpdatePlatformFeeItemsData(
				transformToNormalizedRecord(preparedTimeline, 'fakeId')
			);
			this.dispatchAddPlatformFeeSelectedItemId(activeRateId);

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
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		onChipGroupChange(selectedId) {
			if (!this.contextChange) {
				this.dispatchAddPlatformFeeSelectedItemId(selectedId);
			}
			this.contextChange = false;
		},
		updateChips(id) {
			const index = this.chipsItems.findIndex((item) => item.id === id);
			this.chipsItems.splice(index, 1);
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
				this.dispatchAddPlatformFeeSelectedItemId(id);

				this.setChipsItems([newChipsItem]);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},

		async onDelete() {
			if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
				const payloads = this.getChangeSetPayloadsByAction(
					WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE
				)?.filter((item) => item?.validFrom === this.selectedEntity?.validFrom);
				payloads.map((payload) => {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE,
						id: payload?.id,
					});
				});
				this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: this.getChangeRequest,
				});

				const selectedEntityId = this.selectedEntity.fakeId;
				this.dispatchAddPlatformFeeSelectedItemId(
					this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.PLATFORM_FEE)
				);
				store.dispatch('pricing/removePricePlanItemData', {
					type: PRICE_PLAN_TYPE.PLATFORM_FEE,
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
					selectedData.platformFeeChargesInfoResultElements =
						selectedData?.platformFeeChargesInfoResultElements?.map((x) => {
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
							this.selectedEntity?.platformFeeChargesInfoResultElements?.[0]?.accountType?.name,
					};
					const deletedSfc = cloneDeep(
						this.getChangeSetPayloadByAction(WIZARD_ACTIONS.DELETE_PLATFORM_FEE_CHARGE)
					);
					if (isEmpty(deletedSfc)) {
						await generateUniqueId().then(async (uniqueId) => {
							let dataPayload = {
								id: uniqueId,
								serviceFeeinfo: [sfcData],
							};
							await this.$store.dispatch('changeRequest/addToChangeSet', {
								action: WIZARD_ACTIONS.DELETE_PLATFORM_FEE_CHARGE,
								payload: dataPayload,
							});
						});
					} else {
						deletedSfc.serviceFeeinfo.push(sfcData);
						const dataPayload = { id: deletedSfc.id, serviceFeeinfo: deletedSfc.serviceFeeinfo };
						this.$store.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.DELETE_PLATFORM_FEE_CHARGE,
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

					this.dispatchUpdatePlatformFeeItemData(currentData);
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
				this.dispatchUpdatePlatformFeeItemData(payload);
				const deletedSfc = cloneDeep(
					this.getChangeSetPayloadByAction(WIZARD_ACTIONS.DELETE_PLATFORM_FEE_CHARGE)
				);
				if (deletedSfc?.serviceFeeinfo?.length > 1) {
					const validFrom = moment(this.selectedEntity?.validFrom).format(Formatters.DATE_FORMAT);
					deletedSfc.serviceFeeinfo = deletedSfc?.serviceFeeinfo?.filter(
						(x) => x.validFrom !== validFrom
					);
					const dataPayload = { id: deletedSfc.id, serviceFeeinfo: deletedSfc.serviceFeeinfo };
					this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.DELETE_PLATFORM_FEE_CHARGE,
						payload: dataPayload,
					});
				} else {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						id: deletedSfc?.id,
						action: WIZARD_ACTIONS.DELETE_PLATFORM_FEE_CHARGE,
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
				await this.selectedEntity?.platformFeeChargesInfoResultElements
					?.filter((data) => !data?.endDtm)
					?.map(async (item) => {
						await generateUniqueId().then((uniqueId) => {
							let payload = {
								fakeId: id,
								id: uniqueId,
								taxCategoryCode: item.taxCategoryCode,
								invoiceDescription: item.invoiceDescription,
								pricePlanCategory: item.pricePlanCategory,
								feeType: item.feeType,
								glAccount: item.glAccount,
								glLineText: item.glLineText,
								prorate: item.prorate,
								price: item.price,
								validFrom: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
								action: PRICE_PLAN_MODE.CREATE,
								planName: 'WaaS Fee',
							};

							payloadData.push(payload);

							this.$store.dispatch('changeRequest/addToChangeSet', {
								action: WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE,
								payload: payload,
							});
						});
					});

				const rate = {
					totalRowsCount: payloadData.length,
					platformFeeChargesInfoResultElements: payloadData,
				};

				const updatedEntity = { ...rate, isDataFetched: true };
				this.dispatchAddPlatformFeeSelectedItemId(id);
				this.dispatchUpdatePlatformFeeItemData({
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

		dispatchUpdatePlatformFeeItemData(item) {
			store.dispatch('pricing/updatePricePlanItemData', {
				type: PRICE_PLAN_TYPE.PLATFORM_FEE,
				payload: item,
			});
		},
		dispatchUpdatePlatformFeeItemsData(items) {
			store.dispatch('pricing/updatePricePlanItemsData', {
				type: PRICE_PLAN_TYPE.PLATFORM_FEE,
				payload: items,
			});
		},
		dispatchAddPlatformFeeSelectedItemId(id) {
			store.dispatch('pricing/addPricePlanSelectedItemId', {
				type: PRICE_PLAN_TYPE.PLATFORM_FEE,
				id,
			});
		},

		dispatchAddItemData(entity, id, status) {
			store.dispatch('pricing/addPricePlanItemData', {
				type: PRICE_PLAN_TYPE.PLATFORM_FEE,
				payload: {
					...entity,
					id,
					fakeId: id,
					status,
				},
			});
		},

		async updateRateData(entity) {
			// if data already has been fetched => return
			if (entity?.isDataFetched !== false) {
				return;
			}

			let rate =
				entity.action === PRICE_PLAN_MODE.CREATE
					? this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE)?.filter(
							(item) =>
								item.action === PRICE_PLAN_MODE.CREATE && item.validFrom === entity.validFrom
					  ) ?? []
					: await this.fetchRateDataFromPartner(entity);

			if (entity.action === PRICE_PLAN_MODE.CREATE) {
				rate = rate?.map((item) => {
					return { ...item, fakeId: entity?.fakeId };
				});
				rate = { totalRowsCount: rate.length, platformFeeChargesInfoResultElements: rate };
			}

			const updatedEntity = { ...entity, ...rate, isDataFetched: true };
			this.dispatchUpdatePlatformFeeItemData({
				...updatedEntity,
				priceId: this.getCurrentPartner?.id,
				otcId: updatedEntity.otcId,
				tariffId: updatedEntity.tariffId,
				validFrom: entity.validFrom,
			});
		},

		async fetchRateDataFromPartner(entity) {
			try {
				if (entity) this.dataLoading = true;
				const tarrifId = entity?.tariffId?.toString() ?? '';

				const { data: rate } = await RepositoryFactory.get('repoPricePlanList').getPlatformFeeRates(
					tarrifId,
					this.getCurrentPartner?.id,
					entity?.validFrom
				);

				if (rate?.platformFeeChargesInfoResultElements) {
					rate.platformFeeChargesInfoResultElements =
						rate?.platformFeeChargesInfoResultElements?.map((item, index) => {
							const platformFeeId = `${entity.validFrom
								?.split('T')?.[0]
								?.match(/\d+/g)
								?.join('')}${index}`;
							const platformFee =
								this.getChangeSetPayloadByActionAndId(
									platformFeeId,
									WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE
								) ?? {};
							return {
								...item,
								id: platformFeeId,
								fakeId: entity?.fakeId,
								validFrom: item.startDtm,
								accountType: item?.acctType,
								invoiceDescription: item.invoiceDesc,
								label: platformFee.label ?? item.label,
								endDate: platformFee.endDate ?? item.endDtm,
								action: PRICE_PLAN_MODE.MODIFY,
								hideDeleteBtn: true,
								isEndDate: !!item?.endDtm,
								hideEditBtn: true,
								price: item.currentPrice,
							};
						});
					return rate;
				} else {
					return (
						this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE)?.filter(
							(platformFee) => entity.validFrom === platformFee.validFrom
						) ?? []
					);
				}
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.dataLoading = false;
			}
		},

		handleSearchInput(searchString) {
			this.search = searchString;
		},
	},
};
</script>

<style scoped></style>
