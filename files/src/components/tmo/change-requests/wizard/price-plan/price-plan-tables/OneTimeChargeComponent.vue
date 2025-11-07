<template>
	<div>
		<entity-data-table
			entity-headers-name="headersChangeRequestOTCPricePlan"
			hide-refresh-button
			:entities="entities"
			:loading="dataLoading"
			:edit-permission-key="OTC_EDIT"
			:hideModifyActions="isDisableActions"
			:search="search"
			:custom-fuse-options="customFuseOptions"
			:group-by="groupBy"
			:tab-restriction="TAB_RESTRICTION_OTC"
			@initEditingOfEntity="editEntity"
			@initRemovalOfEntity="showDeleteOTCDialog"
			@initRollbackOfEntity="handleRollbackEntity"
			@searchInput="handleSearchInput"
		>
			<template v-slot:custom.otcFee.name="{ entity }">
				<span
					:class="`${!isEditLocked && !entity?.hideEditBtn ? 'tmo-hyperlink' : ''}`"
					@click="editEntity(entity)"
					>{{ entity.otcFee?.name }}</span
				>
			</template>
			<template v-slot:custom.tiers="{ entity }">
				<div :key="i" v-for="(tiers, i) of entity?.tiers">
					<div
						:key="i"
						class="d-flex flex-row align-center flex-wrap"
						v-for="(tier, i) of tiers?.tiers"
					>
						<span>{{ tier?.name }} - {{ tier?.amount }}$</span>
					</div>
				</div>
			</template>
			<template v-slot:tableHeader>
				<entity-secure-button
					:disabled="isDisableActions"
					:permission-key="OTC_CREATE"
					:tab-restriction="TAB_RESTRICTION_OTC"
					:label="$t('app.buttonNames.tmo.NEW_OTC_FEE')"
					icon-embedded="mdi-plus"
					color="primary"
					@click="handleEntityCreate"
				/>
			</template>
			<template v-slot:custom.glMapping="{ entity }">
				{{ entity?.glMapping?.name ?? entity?.glMapping?.id ?? entity?.glMapping }}
			</template>
		</entity-data-table>
		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			:custom-title="
				$t('app.notification.DELETE_OTC_FEE', {
					name: deletedItemName,
				})
			"
			:custom-message="$t('app.notification.DISCARD_TLO', { name: deletedItemName })"
			@disapprove-deletion="cancelDelete"
			@entityDeleteDelegate="initRemovalOfEntity"
		/>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDelete from '@/components/commons/EntityDelete';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { cloneDeep, isEmpty } from 'lodash-es';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { PRICING_OTC_VOICE_OR_DATA_ENABLED } from '@/utils/mixins/enums/price/pricePlansEnum';

export default {
	name: 'OneTimeChargeComponent',
	components: {
		EntityDataTable,
		EntitySecureButton,
		EntityDelete,
	},
	props: {
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			deletedItemName: null,
			entityDeleteDialog: false,
			tempDeleteEntity: null,
			OTC_CREATE: PERMISSION_KEYS_ENUM.OTC_FEE_CREATE,
			OTC_EDIT: PERMISSION_KEYS_ENUM.OTC_FEE_EDIT,
			TAB_RESTRICTION_OTC: TAB_RESTRICTION_KEYS.ONE_TIME_CHARGES,
			dataLoading: false,
			existingOTCS: [],
			search: null,
			customFuseOptions: {
				threshold: 0.0,
			},
		};
	},
	mounted() {
		this.fetchModifyOneTimeCharge();
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadsByAction',
			'deleteChangeSetAction',
			'getChangeRequest',
			'getAllActionByPricePlanId',
			'isDecommissionPartner',
			'getChangeSetByActionAndId',
			'hasChangeSetCurrentEntity',
			'getCurrentPartner',
			'isImsiRealTime',
		]),
		...mapGetters('permission', ['isEditLocked']),
		isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		getOTCFees() {
			return (
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE).map((el) => {
					const tiers = this.getChangeSetByActionAndId(el.id, WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE)
						?.payload?.tiers;

					const booleanVoice =
						el.configuration.voiceOrData === PRICING_OTC_VOICE_OR_DATA_ENABLED.VOICE_ENABLED;
					return {
						...el.configuration,
						id: el.id,
						voice: el.configuration.voiceOrData ? booleanVoice : false,
						data: el.configuration.voiceOrData ? !booleanVoice : false,
						category: TABLE_CATEGORIES.NEW,
						tiers: tiers,
					};
				}) || []
			);
		},
		groupBy() {
			return this.getCurrentPartner ? 'category' : undefined;
		},
		getChangeSetModify() {
			return (
				[
					...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_MODIFY),
					...this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_TIERS),
					...this.getChangeSetPayloadsByAction(
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_RATE_EXCEPTIONS
					),
				].map((el) => {
					return {
						id: el.id,
						parentId: el.parentId,
					};
				}) || []
			);
		},
		entities() {
			if (!this.getOTCFees.length && !this.getChangeSetModify?.length)
				return [...this.existingOTCS];
			const formattedExistingOTC = [];
			const removeExistingIds = [];
			this.existingOTCS.forEach((otc) => {
				const existingOTCEditedData = [...this.getOTCFees, ...this.getChangeSetModify].find(
					(item) => item?.id === otc?.id
				);

				if (existingOTCEditedData) {
					removeExistingIds.push(otc.id);
				}

				formattedExistingOTC.push({
					...otc,
					...existingOTCEditedData,
					category: TABLE_CATEGORIES.EXISTING,
					hideDeleteBtn: true,
					edited:
						this.hasChangeSetCurrentEntity(otc.id) ||
						this.getChangeSetModify?.find((el) => el.id === otc.id),
				});
			});

			if (isEmpty(this.getOTCFees)) {
				return [...formattedExistingOTC];
			}

			const formattedNewlyCreatedOTC = [...this.getOTCFees, ...this.getChangeSetModify].filter(
				(otc) => !removeExistingIds.includes(otc?.id)
			);

			return [...formattedNewlyCreatedOTC, ...formattedExistingOTC];
		},
	},
	methods: {
		async handleEntityCreate() {
			await this.$store.dispatch('pricing/setModifyOTCPricePlan', false);
			await this.$emit('editOtc', null);
			if (this.existingOTCS) {
				let existingOtcsValues = this.existingOTCS
					.flatMap((el) => {
						return [el?.otcFee?.id, el?.chargeOtcFee?.id];
					})
					?.filter((x) => x !== undefined);
				await this.$emit('existingOTCS', existingOtcsValues);
			}
			this.$emit('navigateToOTC');
		},
		postChangeRequest() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest?.id,
				entity: this.getChangeRequest,
			});
		},
		handleSearchInput(searchString) {
			this.search = searchString;
		},
		async handleRollbackEntity({ id }) {
			const modifiedOtcData = cloneDeep(this.getAllActionByPricePlanId(id));
			await this.$store.dispatch('changeRequest/deleteChangeSetActionBulk', modifiedOtcData);
			this.postChangeRequest();
		},
		async editEntity(entity) {
			if (this.existingOTCS) {
				let existingOtcsValues = this.existingOTCS
					.flatMap((el) => {
						return [el?.otcFee?.id, el?.chargeOtcFee?.id];
					})
					?.filter((x) => x !== undefined);
				await this.$emit('existingOTCS', existingOtcsValues);
			}
			await this.$store.dispatch('pricing/setModifyOTCPricePlan', entity?.hideDeleteBtn ?? false);
			const otc = {
				id: entity.id || entity.configuration.otcFee.id,
				name: entity?.otcFee?.name || entity?.configuration?.otcFee?.name,
			};
			await this.$emit('editOtc', otc);
			this.$emit('navigateToOTC');
		},
		showDeleteOTCDialog(entity) {
			this.tempDeleteEntity = entity;
			this.entityDeleteDialog = true;
			this.deletedItemName = entity?.otcFee?.name;
		},
		cancelDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
			this.deletedItemName = null;
		},
		async fetchModifyOneTimeCharge() {
			if (!isEmpty(this.partner)) {
				try {
					this.dataLoading = true;
					const { data: Otc } = await RepositoryFactory.get('repoOTCList').getOTCInfo(
						this.partner?.id
					);
					this.existingOTCS = Otc.map((otc) => {
						const booleanVoice =
							otc?.configuration.voiceOrData === PRICING_OTC_VOICE_OR_DATA_ENABLED.VOICE_ENABLED;
						return cloneDeep({
							...otc?.configuration,
							tiers: otc?.tiers,
							glMapping: otc?.configuration?.glMapping?.name,
							id: otc?.configuration?.otcFee?.id,
							category: TABLE_CATEGORIES.EXISTING,
							hideDeleteBtn: true,
							edited: this.hasChangeSetCurrentEntity(otc?.id),
							voice: otc?.configuration.voiceOrData ? booleanVoice : false,
							data: otc?.configuration.voiceOrData ? !booleanVoice : false,
						});
					});
				} catch (error) {
					EventBus.$emit('global-error', error);
				} finally {
					this.dataLoading = false;
				}
			}
		},
		initRemovalOfEntity(entity) {
			this.$store
				.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE,
					id: entity.id,
				})
				.then(() => {
					this.postChangeRequest();
				});
			this.cancelDelete();
		},
	},
};
</script>

<style scoped></style>
