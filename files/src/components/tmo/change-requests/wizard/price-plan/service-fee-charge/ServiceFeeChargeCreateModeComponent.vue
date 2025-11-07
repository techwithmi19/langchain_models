<template>
	<div>
		<entity-data-table
			entity-headers-name="headersChangeRequestServiceFeeCharge"
			hide-refresh-button
			:entities="entities"
			:loading="dataLoading"
			:edit-permission-key="SERVICE_FEE_CREATE_EDIT"
			:delete-permission-key="SERVICE_FEE_CREATE_DELETE"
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
					:disabled="isDisableActions"
					:permission-key="SERVICE_FEE_CREATE"
					:label="$t('app.buttonNames.tmo.CONFIGURE_SERVICE_FEE_CHARGE')"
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
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDelete from '@/components/commons/EntityDelete';
import { mapGetters } from 'vuex';
import { cloneDeep, isEmpty } from 'lodash-es';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import store from '@/store/store';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';

export default {
	name: 'ServiceFeeChargeCreateModeComponent',
	components: {
		EntityDataTable,
		EntitySecureButton,
		EntityDelete,
	},
	props: {
		partner: {
			type: Object,
		},
		entityList: {
			type: Array,
		},
		selectedEntity: {
			type: Object,
		},
	},
	data() {
		return {
			deletedItemName: null,
			entityDeleteDialog: false,
			tempDeleteEntity: null,
			SERVICE_FEE_CREATE: PERMISSION_KEYS_ENUM.SERVICE_FEE_CREATE,
			SERVICE_FEE_CREATE_EDIT: PERMISSION_KEYS_ENUM.SERVICE_FEE_EDIT,
			SERVICE_FEE_CREATE_DELETE: PERMISSION_KEYS_ENUM.SERVICE_FEE_DELETE,
			dataLoading: false,
			existingServiceFeeCharges: [],
			search: null,
			customFuseOptions: {
				threshold: 0.0,
			},
		};
	},
	mounted() {},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadsByAction',
			'deleteChangeSetAction',
			'getChangeRequest',
			'getAllActionByPricePlanId',
			'isDecommissionPartner',
			'getCurrentPartner',
			'isImsiRealTime',
		]),
		...mapGetters('permission', ['isEditLocked']),
		...mapGetters('pricing', ['getPricePlanSelectedItemById']),
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
		isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		entities() {
			return this.isModifyPartner
				? this.entityList ?? []
				: this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE) ?? [];
		},
		showButton() {
			return this.isModifyPartner ? this.selectedEntity?.status === PRICE_PLAN_STATUSES.NEW : true;
		},
	},
	methods: {
		async handleEntityCreate() {
			this.$emit('handleEntityCreate');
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
			this.$emit('handleEntityEdit', entity);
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
						PRICE_PLAN_TYPE.SERVICE_FEE,
						entity?.fakeId ?? this.selectedEntity?.fakeId
					)
				);
				selectedServiceFee.serviceFeeChargesInfoResultElements =
					selectedServiceFee?.serviceFeeChargesInfoResultElements?.filter(
						(item) => item.id !== entity.id
					);
				store.dispatch('pricing/updatePricePlanItemData', {
					type: PRICE_PLAN_TYPE.SERVICE_FEE,
					payload: selectedServiceFee,
				});
				if (!selectedServiceFee?.serviceFeeChargesInfoResultElements?.length) {
					store.dispatch('pricing/removePricePlanItemData', {
						id: entity?.fakeId,
						type: PRICE_PLAN_TYPE.SERVICE_FEE,
					});
					this.$emit('updateChips', entity?.fakeId);
				}
			}

			this.$store
				.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_SERVICE_FEE_CHARGE,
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
