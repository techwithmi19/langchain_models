<template>
	<div>
		<entity-data-table
			:entity-headers-name="
				isMvnoDish ? 'headersChangeRequestPricePlanDataOnly' : 'headersChangeRequestPricePlan'
			"
			:group-by="groupBy"
			:entities="pricePlans"
			:search="search"
			:loading="loading || loadingTable"
			:edit-permission-key="PP_MODIFY"
			:delete-permission-key="PP_DELETE"
			:hideModifyActions="isDisableActions"
			:tab-restriction="TAB_RESTRICTION_TLO"
			:row-errors="errorArray"
			@searchInput="handleSearchInput"
			@initEditingOfEntity="handleInitEntity"
			@initRemovalOfEntity="handleInitRemovalOfEntity"
			@refreshDataTableData="handleRefreshDataTableData"
			@initRollbackOfEntity="handleRollbackEntity"
		>
			<template v-slot:custom.mrc="{ entity }">
				<entity-money-field :value="showMrcData(entity)"></entity-money-field>
			</template>
			<template v-slot:custom.suspendCharge="{ entity }">
				<entity-money-field :value="handleSuspendFeeData(entity)"></entity-money-field>
			</template>
			<template v-slot:custom.name="{ entity }">
				<span
					:class="`${!isEditLocked ? 'tmo-hyperlink' : ''}`"
					@click="handleInitEntity(entity)"
					>{{ entity.name }}</span
				>
			</template>
			<template v-slot:tableHeader>
				<entity-secure-button
					:permission-key="PP_ADD"
					:label="$t('app.buttonNames.tmo.NEW_PRICE_PLAN')"
					:tab-restriction="TAB_RESTRICTION_TLO"
					icon-embedded="mdi-plus"
					color="primary"
					@click="handleEntityCreate"
					:disabled="disableAddNewPricePlan"
				/>
				<entity-secure-button
					:permission-key="PP_MODIFY"
					color="white"
					content-class="ml-4"
					icon-embedded="mdi-refresh"
					:disabled="isDisableActions"
					:label="$t('app.label.DISCARD_CHANGES')"
					:tab-restriction="TAB_RESTRICTION_TLO"
					@click="entityDiscardDialog = true"
				/>
			</template>
			<template v-slot:entityManagementActionsPrepend="{ entity }">
				<entity-secure-button
					v-if="!isITAPartner && entity.category === NEW_PP"
					:key="duplicateAction.name"
					:name="duplicateAction.name"
					:icon="duplicateAction.icon"
					:disabled="false"
					:tab-restriction="TAB_RESTRICTION_TLO"
					:icon-tooltip-text="duplicateAction.name"
					:permission-key="duplicateAction.permissionKey"
					permission-type="ChangeRequest"
					content-class="mr-1"
					icon-only
					@click="handlePricePlanDuplicate(entity)"
				/>
			</template>
		</entity-data-table>
		<entity-delete
			v-if="entityDeleteDialog"
			:entity-delete-dialog="entityDeleteDialog"
			:entity="entityToDelete"
			@disapprove-deletion="handleDisapproveDeletion"
			@entityDeleteDelegate="handleEntityDeleteDelegate"
		/>
		<tmo-entity-simple-dialog
			:title="$t('app.label.DISCARD_CHANGES')"
			:message="$t('app.notification.DISCARD_CHANGES_MESSAGE')"
			:button-name="$t('app.label.DISCARD')"
			:show-dialog="entityDiscardDialog"
			button-type="error"
			@onOk="handleEntityDiscardChanges"
			@onCancel="handleDisapproveDiscard"
		/>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDelete from '@/components/commons/EntityDelete';
import EntityMoneyField from '@/components/commons/EntityMoneyField';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { EventBus } from '@/plugins/event-bus';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { mapGetters } from 'vuex';
import {
	IMSI_PRICE_PLAN_TYPE,
	PRICE_PLAN_CONFIGURATION_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { MVNO_DISH_PARTNER } from '../../../../../../utils/mixins/enums/tmo/change-request-constants';

export default {
	name: 'TloPricePlanFormComponent',
	components: {
		TmoEntitySimpleDialog,
		EntityDataTable,
		EntitySecureButton,
		EntityDelete,
		EntityMoneyField,
	},
	props: {
		errorArray: {
			type: Array,
		},
		partnerPricePlans: {
			type: Array,
		},
		loadingTable: {
			type: Boolean,
		},
	},
	data() {
		return {
			entityDeleteDialog: false,
			entityDiscardDialog: false,
			entityToDelete: null,
			search: null,
			loading: false,
			PP_MODIFY: PERMISSION_KEYS_ENUM.PP_MODIFY,
			PP_DELETE: PERMISSION_KEYS_ENUM.PP_DELETE,
			PP_ADD: PERMISSION_KEYS_ENUM.PP_ADD,
			ITA_IMSI_CDR: IMSI_PRICE_PLAN_TYPE.IMSI_FROM_CDR,
			TAB_RESTRICTION_TLO: TAB_RESTRICTION_KEYS.TLO_PRICING,
			duplicateAction: {
				name: 'Duplicate',
				icon: 'mdi-content-duplicate',
				action: 'duplicate',
				permissionKey: PERMISSION_KEYS_ENUM.PRICE_DUPLICATE,
			},
			NEW_PP: TABLE_CATEGORIES.NEW,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadsByAction',
			'getChangeSetPayloadByAction',
			'getChangeRequest',
			'hasChangeSetCurrentEntity',
			'getAllActionByPricePlanId',
			'getCurrentPartner',
			'getAllPricePlanPayloads',
			'getActionsByName',
			'isDecommissionPartner',
			'isImsiRealTime',
		]),
		...mapGetters('pricing', ['getITAType']),
		...mapGetters('permission', ['isEditLocked']),
		...mapGetters('config', ['getSystemInfo']),
		groupBy() {
			return this.getCurrentPartner ? 'category' : undefined;
		},
		isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		pricePlans() {
			if (this.loading) {
				return [];
			}
			let upsertPricePlan = this.upsertPricePlans;
			const deletePricePlan = this.deletePricePlans;
			const partnerPricePlans = this.partnerPricePlans ?? [];

			if (!this.getITAType && upsertPricePlan?.length) {
				this.setItaType(upsertPricePlan);
			}

			if (!this.getITAType && this.partnerPricePlan?.length) {
				this.setItaType(this.partnerPricePlan);
			}

			const updatedPartnerPricePlans = partnerPricePlans.map((pricePlan) => {
				const partnerPricePlanFromChangeSet = upsertPricePlan.find((el) => el.id === pricePlan.id);
				if (partnerPricePlanFromChangeSet) {
					upsertPricePlan = upsertPricePlan.filter(
						(el) => el.id !== partnerPricePlanFromChangeSet.id
					);
					return {
						...pricePlan,
						name: partnerPricePlanFromChangeSet.name ?? pricePlan?.tariffDesc ?? pricePlan.name,
						category: TABLE_CATEGORIES.EXISTING,
						edited: this.hasChangeSetCurrentEntity(pricePlan.id),
					};
				}
				return {
					...pricePlan,
					name: pricePlan?.tariffDesc ?? pricePlan.name,
					category: TABLE_CATEGORIES.EXISTING,
					edited: this.hasChangeSetCurrentEntity(pricePlan.id),
				};
			});

			if (!this.getITAType && upsertPricePlan[0]?.itaType) {
				this.$store.dispatch('pricing/setITAType', upsertPricePlan[0]?.itaType);
			}

			return [...upsertPricePlan, ...updatedPartnerPricePlans].map((pricePlan) => {
				return {
					...pricePlan,
					deleted: deletePricePlan.some((el) => el.id === pricePlan.id),
					category: deletePricePlan.some((el) => el.id === pricePlan.id)
						? TABLE_CATEGORIES.DELETED
						: pricePlan.category,
					hideDeleteBtn: TABLE_CATEGORIES.EXISTING === pricePlan.category,
				};
			});
		},
		upsertPricePlans() {
			const pricePlans = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
			return pricePlans.map((el) => ({ ...el, category: TABLE_CATEGORIES.NEW }));
		},
		deletePricePlans() {
			return this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.DELETE_PRICE_PLAN) ?? [];
		},
		disableAddNewPricePlan() {
			return (
				this.loading ||
				(this.isITAPartner && !this.getITAType) ||
				(this.getITAType === this.ITA_IMSI_CDR && this.pricePlans?.length == 1) ||
				this.isDisableActions
			);
		},
		isITAPartner() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			return upsertPartner?.itaPartner ?? false;
		},
		isMvnoDish() {
			return this.getCurrentPartner?.id === MVNO_DISH_PARTNER.ID;
		},
	},
	methods: {
		showMrcData(entity) {
			const { mrc, mrcCharge } = entity ?? {};

			if (mrc?.mrc) {
				return mrc?.mrc;
			}
			if (mrc?.tierPricing?.[0]?.amount) {
				return mrc.tierPricing[0].amount;
			}
			if (mrcCharge) {
				return mrcCharge;
			}
			return 'none';
		},
		handleSuspendFeeData(entity) {
			const { suspend, suspendCharge, edited } = entity ?? {};
			if (edited) return this.getEditedSuspendRateValue(entity) ?? 'none';
			return suspend?.suspendFees ?? suspendCharge ?? 'none';
		},
		handleSearchInput(searchString) {
			this.search = searchString;
		},
		async handleEntityCreate() {
			try {
				const id = await generateUniqueId();
				await this.$store.dispatch('pricing/setPricePlanId', id);
				this.$emit('navigateToPricePlanWizard');
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		async handleInitEntity({
			id,
			partner,
			ratingAccoutNum,
			ratingAccountTariffID,
			tariffName,
			tariffDesc,
			isNonPoolPricePlan,
		}) {
			const isNonPoolEnable = this.getSystemInfo?.toggleInfo?.toggleConfig.find(
				(el) => el.key === 'wizard.ITA.nonpool.pricing.view'
			)?.value;
			if (this.isITAPartner && isNonPoolEnable && isNonPoolPricePlan) {
				EventBus.$emit('global-error', this.$t('app.error.NON_POOLING_RESTRICTION'));
				return;
			}
			if (this.isEditLocked) {
				return;
			}
			await Promise.all([
				this.$store.dispatch('pricing/setPricePlanId', id),
				this.$store.dispatch('pricing/setModifyPricePlan', !isEmpty(partner)),
				this.$store.dispatch('pricing/setILDTarrifId', ratingAccountTariffID),
				this.$store.dispatch('pricing/setPricePlanApiData', {
					ratingAccoutNum,
					ratingAccountTariffID,
					tariffName,
					tariffDesc,
				}),
			]);
			this.$emit('navigateToPricePlanWizard');
		},
		handleInitRemovalOfEntity(entity) {
			this.entityToDelete = entity;
			this.entityDeleteDialog = true;
		},
		removePricePlanReferencesFromItaImsiranges(pricePlanName) {
			if (
				[
					IMSI_PRICE_PLAN_TYPE.IMSI_FROM_IMSI_RANGES,
					IMSI_PRICE_PLAN_TYPE.IMSI_FROM_RANGES,
				].includes(this.getITAType)
			)
				this.getActionsByName(WIZARD_ACTIONS.UPSERT_IMSI).forEach((imsiChangeSet) => {
					if (imsiChangeSet.pricePlan?.name === pricePlanName) {
						this.$store.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_IMSI,
							payload: { ...imsiChangeSet, pricePlan: null },
						});
					}
				});
		},
		handleDisapproveDeletion() {
			this.entityDeleteDialog = false;
			this.entityToDelete = null;
		},
		handleDisapproveDiscard() {
			this.entityDiscardDialog = false;
		},
		handleRefreshDataTableData() {
			this.$emit('refreshDataTableData');
		},
		handleEntityDeleteDelegate({ id }) {
			const partnerPricePlan = this.partnerPricePlans.find((el) => el.id === id);
			if (partnerPricePlan) {
				this.$store
					.dispatch('changeRequest/addToChangeSet', {
						action: WIZARD_ACTIONS.DELETE_PRICE_PLAN,
						payload: { id: partnerPricePlan.id, name: partnerPricePlan.name, deleted: true },
					})
					.then(() => {
						this.removePricePlanReferencesFromItaImsiranges(partnerPricePlan.name);
						this.handleDisapproveDeletion();
						this.postPricePlanConfiguration();
					});
				return;
			}
			const upsertPricePlan = this.upsertPricePlans.find((el) => el.id === id);
			if (upsertPricePlan) {
				this.$store
					.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
						id: upsertPricePlan.id,
					})
					.then(() => {
						this.removePricePlanReferencesFromItaImsiranges(upsertPricePlan.name);
						this.handleDisapproveDeletion();
						this.postPricePlanConfiguration();
					});
			}
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES).forEach(
				async (rate) => {
					if (rate.pricePlans.flatMap((plan) => plan.id).includes(id)) {
						const payload = cloneDeep(rate);
						payload.pricePlans = payload.pricePlans.filter((plan) => plan.id != id);
						const action = { action: WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES, payload };
						await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
					}
				}
			);
		},
		postPricePlanConfiguration() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
		},
		async handleRollbackEntity({ id }) {
			const modifiedPricePlanData = cloneDeep(this.getAllActionByPricePlanId(id));
			await this.updateQrPricePlanList(modifiedPricePlanData);
			await this.updateRevenuePricePlanList(modifiedPricePlanData);
			await this.updateSloPricePlan(modifiedPricePlanData);
			await this.$store.dispatch('changeRequest/deleteChangeSetActionBulk', modifiedPricePlanData);
			this.postPricePlanConfiguration();
		},
		async handleEntityDiscardChanges() {
			const discardPricePlanData = this.getAllPricePlanPayloads;
			if (discardPricePlanData.length) {
				await this.$store.dispatch('changeRequest/deleteChangeSetActionBulk', discardPricePlanData);
				this.postPricePlanConfiguration();
			}
			this.handleDisapproveDiscard();
		},
		setItaType(pricePlan) {
			const originalItaType = pricePlan[0]?.itaType;
			this.$store.dispatch('pricing/setITAType', originalItaType);
		},
		async handlePricePlanDuplicate(pricePlan) {
			let newPP = cloneDeep(pricePlan);
			newPP.id = await generateUniqueId();

			newPP = omit(newPP, ['mrcGLAllocation', 'billingProductFamily']);
			newPP.mrc = omit(newPP.mrc, ['pricePlanCategory', 'taxCategory']);

			newPP.name = `Copy of ${newPP.name}`;
			const equalClonedPPs = this.pricePlans.filter((pp) => pp.name.includes(newPP.name));
			newPP.name += ` - ${equalClonedPPs.length}`;

			newPP.uniqueId = `${newPP.id}_${newPP.uniqueId.slice(-1)}`;

			try {
				this.$store.dispatch('changeRequest/addToChangeSet', {
					action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
					payload: newPP,
				});
			} catch (err) {
				EventBus.$emit('global-error', err);
			}
		},
		getEditedSuspendRateValue(editedEntity) {
			const upsertedRates = this.getChangeSetPayloadsByAction(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SUSPEND_RATE
			);
			const filteredRates = upsertedRates?.filter((rate) => rate.id === editedEntity.id);
			if (filteredRates.length && filteredRates[0].suspend?.length) {
				return filteredRates[0].suspend[0].suspendFees;
			}
			return;
		},
		async updateSloPricePlan(crPayload) {
			const planName = this.partnerPricePlans?.filter((plan) => plan.id === crPayload?.[0]?.id)?.[0]
				?.name;
			const existingSLO = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN)
			);
			if (!isEmpty(existingSLO)) {
				existingSLO.map(async (slo) => {
					let flag = false;
					if (!isEmpty(slo?.tloPricePlansAssociation)) {
						slo.tloPricePlansAssociation.map((tlo) => {
							if (tlo.id === crPayload[0].id) {
								tlo.name = planName;
								flag = true;
							}
						});
					}
					if (flag) {
						const payload = {
							...slo,
						};
						await this.$store.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN,
							payload,
						});
					}
				});
			}

			const partnerSLO = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE)
			);
			if (!isEmpty(partnerSLO)) {
				partnerSLO.map(async (slo) => {
					let flag = false;
					if (!isEmpty(slo?.tloPricePlansAssociation)) {
						slo.tloPricePlansAssociation.map((tlo) => {
							if (tlo.id.includes(crPayload?.[0]?.id)) {
								tlo.name = planName;
								flag = true;
							}
						});
					}
					if (flag) {
						const payload = {
							...slo,
						};
						await this.$store.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN_RATE,
							payload,
						});
					}
				});
			}
		},
		async updateQrPricePlanList(modifiedPayload) {
			const existingMpg = cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_MPG));
			if (!isEmpty(existingMpg)) {
				const qrList = existingMpg?.qrList?.[0]?.entities ?? [];
				const id = modifiedPayload?.[0]?.tariffId;
				const planName = this.partnerPricePlans?.filter(
					(plan) => plan.id === modifiedPayload?.[0]?.id
				)?.[0]?.name;
				if (
					qrList?.filter(
						(qr) =>
							qr?.plansNames?.filter((plan) => plan.id == id && plan.name !== planName)?.length
					)?.length
				) {
					qrList?.map((item) =>
						item.plansNames?.map((plan) => {
							if (plan?.id == id) {
								plan.name = planName;
							}
						})
					);
					const payload = {
						...existingMpg,
						qrList: [{ entities: qrList }],
					};
					await this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_MPG,
						payload,
					});
				}
			}
		},
		async updateRevenuePricePlanList(modifiedPayload) {
			const existingBrpsList = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_BRPS)
			);
			if (existingBrpsList.length) {
				existingBrpsList.map(async (existingBrps) => {
					const qrList = existingBrps?.qrList?.[0]?.entities ?? [];
					const id = modifiedPayload?.[0]?.tariffId;
					const planName = this.partnerPricePlans?.filter(
						(plan) => plan.id === modifiedPayload?.[0]?.id
					)?.[0]?.name;
					if (
						qrList?.filter(
							(qr) =>
								qr?.plansNames?.filter((plan) => plan.id == id && plan.name !== planName)?.length
						)?.length
					) {
						qrList?.map((item) =>
							item.plansNames?.map((plan) => {
								if (plan?.id == id) {
									plan.name = planName;
								}
							})
						);
						const payload = {
							...existingBrps,
							qrList: [{ entities: qrList }],
						};
						await this.$store.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_BRPS,
							payload,
						});
					}
				});
			}
		},
	},
};
</script>

<style scoped></style>
