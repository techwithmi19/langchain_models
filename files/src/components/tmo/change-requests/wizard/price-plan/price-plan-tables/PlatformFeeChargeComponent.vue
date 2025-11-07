<template>
	<div>
		<template v-if="isModifyPartner">
			<platform-fee-charge-modify-mode-component
				@handleEntityCreate="handleEntityCreate"
				@handleEntityEdit="handleEntityEdit"
			>
			</platform-fee-charge-modify-mode-component>
		</template>
		<template v-else>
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
				:group-by="groupBy"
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
		</template>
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
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import PlatformFeeChargeModifyModeComponent from '@/components/tmo/change-requests/wizard/price-plan/platform-fee-charge/PlatformFeeChargeModifyModeComponent';
import { PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';

export default {
	name: 'PlatformFeeChargeComponent',
	components: {
		PlatformFeeChargeModifyModeComponent,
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
			PLATFORM_FEE_CREATE: PERMISSION_KEYS_ENUM.PLATFORM_FEE_CREATE,
			PLATFORM_FEE_CREATE_EDIT: PERMISSION_KEYS_ENUM.PLATFORM_FEE_EDIT,
			PLATFORM_FEE_CREATE_DELETE: PERMISSION_KEYS_ENUM.PLATFORM_FEE_DELETE,
			dataLoading: false,
			existingServiceFeeCharges: [],
			search: null,
			customFuseOptions: {
				threshold: 0.0,
			},
		};
	},
	mounted() {
		this.fetchModifyServiceFeeCharges();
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
		getServiceFeeCharges() {
			return (
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PLATFORM_FEE_CHARGE).map((el) => {
					return {
						...el,
						category: TABLE_CATEGORIES.NEW,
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
					...this.getChangeSetPayloadsByAction(
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN_PLATFORM_FEE_MODIFY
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
			if (!this.getServiceFeeCharges?.length && !this.getChangeSetModify?.length)
				return [...this.existingServiceFeeCharges];
			const formattedExistingServiceFee = [];
			const removeExistingIds = [];
			this.existingServiceFeeCharges.forEach((serviceFee) => {
				const existingServiceFeeEditedData = [
					...this.getServiceFeeCharges,
					...this.getChangeSetModify,
				].find((item) => item?.id === serviceFee?.id);

				if (existingServiceFeeEditedData) {
					removeExistingIds.push(serviceFee.id);
				}

				formattedExistingServiceFee.push({
					...serviceFee,
					...existingServiceFeeEditedData,
					category: TABLE_CATEGORIES.EXISTING,
					hideDeleteBtn: true,
					edited:
						this.hasChangeSetCurrentEntity(serviceFee.id) ||
						this.getChangeSetModify?.find((el) => el.id === serviceFee.id),
				});
			});

			if (isEmpty(this.getServiceFeeCharges)) {
				return [...formattedExistingServiceFee];
			}

			const formattedNewlyCreatedServiceFee = [
				...this.getServiceFeeCharges,
				...this.getChangeSetModify,
			].filter((serviceFee) => !removeExistingIds.includes(serviceFee?.id));

			return [...formattedNewlyCreatedServiceFee, ...formattedExistingServiceFee];
		},
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
	},
	methods: {
		async handleEntityCreate(entity) {
			await this.$store.dispatch('pricing/setModifyPlatformFeePricePlan', false);
			await this.$emit('editPlatformFee', null);
			this.$emit('navigateToPlatformFee', entity);
		},
		async handleEntityEdit(entity) {
			await this.$store.dispatch(
				'pricing/setModifyPlatformFeePricePlan',
				entity?.hideDeleteBtn ?? false
			);
			this.$emit('navigateToPlatformFee', entity);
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
			const modifiedServiceData = cloneDeep(this.getAllActionByPricePlanId(id));
			await this.$store.dispatch('changeRequest/deleteChangeSetActionBulk', modifiedServiceData);
			this.postChangeRequest();
		},
		async editEntity(entity) {
			await this.$store.dispatch(
				'pricing/setModifyPlatformFeePricePlan',
				entity?.hideDeleteBtn ?? false
			);
			this.$emit('navigateToPlatformFee', entity);
		},
		showDeleteServiceDialog(entity) {
			this.tempDeleteEntity = entity;
			this.entityDeleteDialog = true;
		},
		cancelDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
		},
		async fetchModifyServiceFeeCharges() {},
		initRemovalOfEntity(entity) {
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
	},
};
</script>

<style scoped></style>
