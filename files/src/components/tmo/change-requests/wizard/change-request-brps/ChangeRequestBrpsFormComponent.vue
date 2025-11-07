<template>
	<div>
		<entity-data-table
			v-if="!loading"
			entity-headers-name="headersChangeRequestBrps"
			:group-by="groupBy"
			:entities="upsertBrps"
			:edit-permission-key="CONFIGURE_BRPS"
			:delete-permission-key="CONFIGURE_BRPS"
			:rollback-permission-key="CONFIGURE_BRPS"
			:hideModifyActions="isDisableActions"
			:tab-restriction="TAB_RESTRICTION_BRPS"
			:search="search"
			:loading="loading"
			@searchInput="handleSearchInput"
			@initRemovalOfEntity="handleInitRemovalOfEntity"
			@initEditingOfEntity="handleInitEntity"
			@initRollbackOfEntity="showEntityRevertDialog"
		>
			<template v-slot:tableHeader>
				<entity-secure-button
					icon-embedded="mdi-plus"
					color="primary"
					:label="$t('app.buttonNames.tmo.CREATE_BRPS')"
					:tab-restriction="TAB_RESTRICTION_BRPS"
					:disabled="disableAddNewBrps"
					:permission-key="CONFIGURE_BRPS"
					@click="handleEntityCreate"
				/>
			</template>
			<template v-slot:entityManagementActionsPrepend="{ entity }">
				<entity-secure-button
					:key="duplicateAction.name"
					:name="duplicateAction.name"
					:icon="duplicateAction.icon"
					:disabled="false"
					v-if="showDuplicate(entity)"
					:icon-tooltip-text="duplicateAction.name"
					:tab-restriction="TAB_RESTRICTION_BRPS"
					:permission-key="duplicateAction.permissionKey"
					permission-type="ChangeRequest"
					content-class="mr-1"
					icon-only
					@click="handleBrpsDuplicate(entity)"
				/>
			</template>
		</entity-data-table>
		<div v-else class="d-flex flex-row justify-center align-center">
			<v-progress-circular :size="100" color="primary" indeterminate />
		</div>
		<entity-delete
			v-if="entityDeleteDialog"
			:entity-delete-dialog="entityDeleteDialog"
			:entity="entityToDelete"
			:custom-title="$t('app.label.DELETE_BRPS')"
			:custom-message="$t('app.notification.DISCARD_TLO', { name: deletedItemName })"
			@disapprove-deletion="handleDisapproveDeletion"
			@entityDeleteDelegate="handleEntityDeleteDelegate"
		/>
		<entity-delete
			:entity-delete-dialog="entityRevertDialog"
			:entity="discardedItem"
			:custom-title="$t('app.label.DISCARD_CHANGES')"
			:custom-message="$t('app.notification.DISCARD_SLO', { name: discardedItem?.brpsName })"
			:custom-delete-button-label="$t('app.label.DISCARD')"
			@disapprove-deletion="closeEntityRevertDialog"
			@entityDeleteDelegate="rollbackChanges"
		/>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDelete from '@/components/commons/EntityDelete';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { EventBus } from '@/plugins/event-bus';
import { isEmpty, isEqual } from 'lodash-es';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { BRPS_STATUS } from '@/utils/mixins/enums/tmo/brps';
import { cloneDeep } from 'lodash-es';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import moment from 'moment-timezone';
import Formatters from '../../../../../utils/Formatters';

export default {
	name: 'ChangeRequestBrpsFormComponent',
	components: {
		EntityDataTable,
		EntitySecureButton,
		EntityDelete,
	},
	props: {
		step: {
			type: Number,
		},
		brpsStep: {
			type: Number,
		},
	},
	data() {
		return {
			entity: null,
			payload: null,
			search: null,
			loading: false,
			entityRevertDialog: false,
			entityDeleteDialog: false,
			discardedItem: null,
			unchangedBRPS: null,
			entityToDelete: null,
			CONFIGURE_BRPS: PERMISSION_KEYS_ENUM.CONFIGURE_BRPS,
			TAB_RESTRICTION_BRPS: TAB_RESTRICTION_KEYS.BRPS_TAB,
			entityDiscardDialog: false,
			duplicateAction: {
				name: 'Duplicate',
				icon: 'mdi-content-duplicate',
				action: 'duplicate',
				permissionKey: PERMISSION_KEYS_ENUM.BRPS_DUPLICATE,
			},
			partnerBrps: [],
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeRequest',
			'hasChangeSetCurrentEntity',
			'getPartnerBilling',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getCurrentPartner',
			'isDecommissionPartner',
			'isImsiRealTime',
			'getIsIotcc',
		]),
		...mapGetters('config', ['getSystemInfo']),
		groupBy() {
			return this.getCurrentPartner ? 'category' : undefined;
		},
		get isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		disableAddNewBrps() {
			return this.loading || this.getIsIotcc || this.isITAPartner || this.isDisableActions;
		},
		currentPartner() {
			return cloneDeep(
				this.getCurrentPartner ??
					this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ??
					{}
			);
		},

		getBillingCloseDate() {
			const billingTaxData = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX);
			return (
				billingTaxData.billPeriodCloseDateId ?? this.getPartnerBilling?.billPeriodCloseDateId ?? ''
			);
		},

		upsertBrps() {
			let brps = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_BRPS) ?? [];
			let deletedBrps = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.DELETE_BRPS) ?? [];
			if (!isEmpty(brps) && !isEmpty(this.partnerBrps)) {
				brps = brps.filter(
					(data) => this.partnerBrps.filter((eBrps) => eBrps.id !== data.id).length
				);
			}
			const newBrps = brps
				.filter((data) => !this.partnerBrps?.find((partnerbrps) => partnerbrps.id === data.id))
				.map((el) => ({
					...el.brpsTerms[0],
					id: el.id,
					brpsBillCycleCloseDate: this.getBillingCloseDate,
					category: TABLE_CATEGORIES.NEW,
					brpsStatus: BRPS_STATUS.DRAFT,
				}));

			if (!isEmpty(this.partnerBrps)) {
				const existingBrps = this.partnerBrps.map((el) => ({
					...el,
					id: el.id,
					primaryPartner: el.partner,
					shortfallChargeSchedule: el.shortFallChargeSchedule,
					total: el.brpsTargetSubValue,
					shortfallDuration: el.duration,
					brpsBillCycleCloseDate: this.getBillingCloseDate,
					category: TABLE_CATEGORIES.EXISTING,
					edited: this.hasChangeSetCurrentEntity(el.id),
					disableEdit: this.disableEditButton,
					hideEditBtn: ![BRPS_STATUS.ACTIVE, BRPS_STATUS.PENDING_ACTIVATION].includes(
						el.brpsStatus
					),
					hideDeleteBtn: BRPS_STATUS.PENDING_ACTIVATION !== el.brpsStatus,
					deleted: deletedBrps.some((deletedbrps) => deletedbrps.id === el.id),
				}));
				return [...existingBrps, ...newBrps];
			}
			return newBrps;
		},
		deletedItemName() {
			return this.entityToDelete ? this.entityToDelete.brpsName : '';
		},
		disableEditButton() {
			return this.getCurrentPartner
				? !!(
						this.getCurrentPartner.partnerCategory?.name === CATEGORY_NAMES.IOTCC ||
						this.isITAPartner
				  )
				: !!(
						this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PARTNER)[0]?.partnerCategory
							?.name === CATEGORY_NAMES.IOTCC || this.isITAPartner
				  );
		},
	},
	watch: {
		step(nextStep, prevStep) {
			if (nextStep === this.brpsStep && this.getCurrentPartner?.id && isEmpty(this.partnerBrps)) {
				this.getPartnerBrpsList(this.getCurrentPartner.id);
			}
			if (
				prevStep === 10 &&
				this.getChangeRequest.changeSet &&
				!isEqual(this.unchangedBRPS, this.getChangeRequest.changeSet)
			) {
				this.handlePostChangeRequest();
			}
			this.unchangedBRPS = this.getChangeRequest?.changeSet;
		},
	},
	methods: {
		handleSearchInput(searchString) {
			this.search = searchString;
		},
		async handleEntityCreate() {
			let newBrpsTargetId;
			try {
				if (this.upsertBrps.length) {
					const ids = this.upsertBrps.map((el) => el.brpsTargetSetId?.slice(2));

					newBrpsTargetId = parseInt(ids.reduce((a, b) => Math.max(a, b))) + 1;
					if (newBrpsTargetId === 1000) {
						const lastId = ids.pop();
						if (lastId === '999') {
							newBrpsTargetId = 1;
						} else {
							newBrpsTargetId = parseInt(lastId) + 1;
						}
					}
					newBrpsTargetId = 'TS' + newBrpsTargetId.toString().padStart(3, '0');
				} else {
					newBrpsTargetId = 'TS001';
				}
				await this.$store.dispatch('brps/setBrpsId', null);
				await this.$store.dispatch('brps/setBrpsTargetId', newBrpsTargetId);
				this.$emit('navigateToBrpsWizard');
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		showEntityRevertDialog(entity) {
			this.discardedItem = entity;
			this.entityRevertDialog = true;
		},
		closeEntityRevertDialog() {
			this.entityRevertDialog = false;
			this.discardedItem = null;
		},
		handleInitRemovalOfEntity(entity) {
			this.entityToDelete = entity;
			this.entityDeleteDialog = true;
		},
		handleDisapproveDeletion() {
			this.entityDeleteDialog = false;
			this.entityToDelete = null;
		},
		rollbackChanges(entity) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.DELETE_BRPS,
				id: entity.id,
			});

			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_BRPS,
				id: entity.id,
			});

			this.closeEntityRevertDialog();
			this.handlePostChangeRequest();
		},
		async handleInitEntity({ id, category, brpsTargetSetId }) {
			await this.$store.dispatch('brps/setBrpsId', id);
			await this.$store.dispatch('brps/setBrpsStatus', category);
			await this.$store.dispatch('brps/setBrpsTargetId', brpsTargetSetId);
			this.$emit('navigateToBrpsWizard');
		},
		handleEntityDeleteDelegate({ id, brpsStatus, category }) {
			const upsertBRPS = this.upsertBrps.find((el) => el.id === id);
			if (upsertBRPS) {
				if (
					brpsStatus === BRPS_STATUS.PENDING_ACTIVATION &&
					category === TABLE_CATEGORIES.EXISTING
				) {
					const payload = {
						id: id,
						brpsName: upsertBRPS.brpsName,
					};
					this.$store
						.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.DELETE_BRPS,
							payload,
						})
						.then(() => {
							this.entityDeleteDialog = false;
							this.entityToDelete = null;
							this.handlePostChangeRequest();
						});
				} else {
					this.$store
						.dispatch('changeRequest/deleteChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_BRPS,
							id: upsertBRPS.id,
						})
						.then(() => {
							this.entityDeleteDialog = false;
							this.entityToDelete = null;
						});
				}
			}
		},

		handlePostChangeRequest() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
		},
		async getPartnerBrpsList(partnerId) {
			try {
				this.loading = true;
				const { data } =
					(await RepositoryFactory.get('repoBrpsList').getExistingBrps(partnerId)) ?? [];
				this.partnerBrps = data;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.loading = false;
			}
		},
		showDuplicate(entity) {
			return [BRPS_STATUS.ACTIVE, BRPS_STATUS.DRAFT].includes(entity.brpsStatus);
		},
		async handleBrpsDuplicate(brps) {
			let newBrps;
			let flag = false;
			let brpsList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_BRPS) ?? [];
			if (brps.brpsStatus === BRPS_STATUS.DRAFT) {
				flag = true;
				const index = brpsList.findIndex((x) => x.id === brps.id);
				newBrps = cloneDeep(brpsList[index]);
			}
			if (brps.brpsStatus === BRPS_STATUS.ACTIVE) {
				const { data: timelineData } = await RepositoryFactory.get('repoBrpsList').getBrpsTimeline(
					brps.id
				);
				const timeline = await this.getValidFromDate(timelineData.timelineList);
				if (timeline) {
					flag = true;
					const { data: termsData } = await RepositoryFactory.get('repoBrpsList').getBrpsData(
						brps.id,
						timeline?.validFrom
					);
					const { data: revenueData } = await RepositoryFactory.get(
						'repoBrpsList'
					).getBrpsRevenueData(brps.id, timeline?.validFrom);

					const date = new Date(termsData.brpsTermStartDate).getDate();
					const startDate = moment(termsData.brpsTermEndDate)
						.add(1, 'month')
						.set('date', date)
						.format(Formatters.DATE_FORMAT);
					const endDate = moment(startDate)
						.add(termsData.brpsDuration, 'month')
						.set('date', date - 1)
						.format(Formatters.DATE_FORMAT);
					termsData.brpsTermStartDate = startDate;
					termsData.brpsTermEndDate = endDate;
					newBrps = {
						brpsTerms: [termsData],
						qrList: [{ entities: revenueData }],
					};
				}
			}
			if (flag) {
				let newBrpsTargetId;
				if (this.upsertBrps.length) {
					const ids = this.upsertBrps.map((el) => el.brpsTargetSetId?.slice(2));
					newBrpsTargetId = parseInt(ids.reduce((a, b) => Math.max(a, b))) + 1;
					newBrpsTargetId = 'TS' + newBrpsTargetId.toString().padStart(3, '0');
				} else {
					newBrpsTargetId = 'TS001';
				}

				newBrps.id = await generateUniqueId();
				const newBrpsName = `Copy of ${brps.brpsName}`;
				newBrps.brpsTerms[0].brpsName =
					newBrpsName +
					' - ' +
					(this.upsertBrps
						.flatMap((x) =>
							x.brpsName?.indexOf('-') !== -1
								? x.brpsName?.substring(0, x.brpsName?.lastIndexOf('-')).trim()
								: x.brpsName
						)
						.filter((x) => x === newBrpsName).length +
						1);
				newBrps.brpsTerms[0].brpsTargetSetId = newBrpsTargetId;

				try {
					this.$store.dispatch('changeRequest/addToChangeSet', {
						action: WIZARD_ACTIONS.UPSERT_BRPS,
						payload: newBrps,
					});
				} catch (err) {
					EventBus.$emit('global-error', err);
				}
			}
		},
		async getValidFromDate(timelineList) {
			let flag = false;
			let timelineData;
			timelineList.map((timeline) => {
				const today = moment().format(Formatters.DATE_FORMAT);
				const currentValidFromMomentDate = moment(timeline.validFrom).format(
					Formatters.DATE_FORMAT
				);
				const isValidFromBeforeOrEqualToday = moment(currentValidFromMomentDate).isSameOrBefore(
					today
				);
				const isValidToBeforeOrEqualToday =
					timeline.validTo && moment(timeline.validTo).isSameOrBefore(today);
				if (isValidFromBeforeOrEqualToday && isValidToBeforeOrEqualToday) {
					flag = false;
				} else if (!isValidFromBeforeOrEqualToday && !flag) {
					timelineData = timeline;
				} else {
					flag = true;
					timelineData = timeline;
				}
			});
			return timelineData;
		},
	},
};
</script>

<style scoped lang="scss"></style>
