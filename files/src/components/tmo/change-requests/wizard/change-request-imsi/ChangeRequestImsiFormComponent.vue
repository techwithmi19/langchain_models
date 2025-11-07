<template>
	<entity-banner
		v-if="isITAPartner"
		class="mb-2"
		:banner-text="$t('app.error.IMSI_NOT_APPLICABLE_ITA')"
		:icon="globalIcons.result.alert"
		banner-width="100%"
	/>

	<div v-else class="change-request-imsi-form-component">
		<tmo-progress-linear :loading="stepLoading"></tmo-progress-linear>

		<!-- Add ternary operator in group-by category -->
		<entity-data-table
			entity-headers-name="headersChangeRequestIMSIRange"
			:entities="entityList"
			:group-by="groupBy"
			:search="search"
			:rollback-permission-key="IMSI_MODIFY"
			:edit-permission-key="IMSI_MODIFY"
			:delete-permission-key="IMSI_DELETE"
			:row-errors="errorArray"
			:hideModifyActions="isDecommissionPartner"
			:tab-restriction="TAB_RESTRICTION_IMSI"
			@initRollbackOfEntity="rollbackChanges"
			@initEditingOfEntity="openEditRangeDialog"
			@initRemovalOfEntity="entityDeleteDelegate"
			@searchInput="handleSearchInput"
		>
			<template v-slot:tableHeader>
				<entity-secure-button
					:permission-key="IMSI_CREATE"
					:label="$t('app.buttonNames.tmo.CREATE_IMSI_RANGE')"
					:disabled="isDecommissionPartner"
					:tab-restriction="TAB_RESTRICTION_IMSI"
					icon-embedded="mdi-plus"
					color="primary"
					@click="
						showPopup = true;
						imsiRangeOverlapError = null;
					"
				/>
				<entity-secure-button
					v-if="isM2MPartnerCategory"
					:permission-key="ADD_STANDARD_IMSI_RANGES"
					:disabled="isDecommissionPartner"
					:label="$t('app.buttonNames.tmo.ADD_STANDARD_IMSI_RANGES')"
					:tab-restriction="TAB_RESTRICTION_IMSI"
					color="white"
					content-class="ml-4"
					@click="fetchDefaultIMSIRange"
				/>
				<entity-secure-button
					:permission-key="IMSI_MODIFY"
					:disabled="isDecommissionPartner"
					:label="$t('app.label.DISCARD_CHANGES')"
					:tab-restriction="TAB_RESTRICTION_IMSI"
					color="white"
					content-class="ml-4"
					icon-embedded="mdi-refresh"
					@click="entityRevertDialog = true"
				/>
			</template>
		</entity-data-table>

		<entity-dialog
			v-model="showPopup"
			:title="dialogTitle"
			confirmation-dialog
			@close="closeDialog"
		>
			<entity-banner
				v-if="imsiRangeOverlapError"
				class="mb-2"
				:banner-text="imsiRangeOverlapError.message"
				:icon="
					imsiRangeOverlapError.level === 'ERROR'
						? globalIcons.result.alert
						: globalIcons.label.alert
				"
				:icon-color="imsiRangeOverlapError.level === 'ERROR' ? '#FF5260' : '#FFB02E'"
				:banner-color="imsiRangeOverlapError.level === 'ERROR' ? '#FFEAE9' : '#FFF4CC'"
				banner-width="100%"
			>
			</entity-banner>
			<entity-form
				ref="formChangeRequestIMSIRange"
				details-fields-name="formChangeRequestIMSIRange"
				:action-override="changeRequestImsiForm ? 'edit' : 'create'"
				:input-entity="changeRequestImsiForm"
				:dynamic-disabled-config="dynamicDisabledConfig"
				:disable-save="loadingExistingImsiOverlap"
				actions-no-disable
				@entityCreationDelegate="entityCreate"
				@entitySavingDelegateDelta="entitySaved"
				@actionDiscardCreateEditEntity="closeDialog"
				@entity-updated-field="testIMSIRanges"
			/>
		</entity-dialog>
		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			:custom-title="
				$t('app.dynamic.titles.Delete', { entityType: $t('app.dynamic.types.full.IMSIRange') })
			"
			:custom-message="deleteMessage"
			:disabled-button="isDisableButton"
			@disapprove-deletion="cancelOrDiscardDelete"
			@entityDeleteDelegate="deleteRange"
		/>
		<entity-delete
			:entity-delete-dialog="entityRevertDialog"
			:entity="changeRequest"
			:custom-title="$t('app.label.DISCARD_CHANGES')"
			:custom-message="$t('app.notification.DISCARD_CHANGES_MESSAGE')"
			:custom-delete-button-label="$t('app.label.DISCARD_CHANGES')"
			@disapprove-deletion="entityRevertDialog = false"
			@entityDeleteDelegate="discardChanges"
		/>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDelete from '@/components/commons/EntityDelete';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityBanner from '@/components/commons/EntityBanner';
import {
	generateUniqueId,
	generateUniqueIdArray,
} from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { cloneDeep, isEmpty, isEqual } from 'lodash-es';
import TmoProgressLinear from '@/components/commons/tmo/TmoProgressLinear.vue';

export default {
	name: 'ChangeRequestImsiFormComponent',
	components: {
		TmoProgressLinear,
		EntitySecureButton,
		EntityDataTable,
		EntityDialog,
		EntityForm,
		EntityDelete,
		EntityBanner,
	},
	props: {
		changeRequest: {
			type: Object,
		},
		partner: {
			type: Object,
		},
		step: {
			type: Number,
		},
	},
	data() {
		return {
			partnerCategoriesCantDelete: ['MVNO', 'MVNO IoT'],
			unchangedImsi: null,
			showPopup: false,
			entityDeleteDialog: false,
			entityRevertDialog: false,
			tempDeleteEntity: null,
			deleteMessage: null,
			changeRequestImsiForm: null,
			partnerRangeList: [],
			existingRangeList: [],
			newlyAddedRangeList: [],
			imsiNotFetched: true,
			IMSI_CREATE: PERMISSION_KEYS_ENUM.IMSI_CREATE,
			IMSI_MODIFY: PERMISSION_KEYS_ENUM.IMSI_MODIFY,
			IMSI_DELETE: PERMISSION_KEYS_ENUM.IMSI_DELETE,
			TAB_RESTRICTION_IMSI: TAB_RESTRICTION_KEYS.IMSI_RANGES,
			ADD_STANDARD_IMSI_RANGES: PERMISSION_KEYS_ENUM.ADD_STANDARD_IMSI_RANGES,
			PARTNER_CATEGORY: ['MVNO', 'MVNO IoT'],
			dynamicDisabledConfig: {
				imsiRangeFrom: () =>
					this.partner &&
					this.changeRequestImsiForm &&
					this.existingRangeList.find((el) => el.id === this.changeRequestImsiForm.id)
						? !this.PARTNER_CATEGORY.includes(this.partner.partnerCategory?.name)
						: true,
				imsiRangeTo: () =>
					this.partner &&
					this.changeRequestImsiForm &&
					this.existingRangeList.find((el) => el.id === this.changeRequestImsiForm.id)
						? !this.PARTNER_CATEGORY.includes(this.partner.partnerCategory?.name)
						: true,
			},
			search: null,
			imsiRangeOverlapError: null,
			loadingExistingImsiOverlap: false,
		};
	},
	mounted() {
		this.unchangedImsi = this.filterChangeRequestImsi();
	},
	computed: {
		...mapGetters('changeRequest', [
			'getActionsByName',
			'getChangeRequest',
			'getChangeSetByActionAndId',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
			'isDecommissionPartner',
			'getChangeRequestLoading',
			'getCurrentStep',
			'isImsiRealTime',
		]),
		...mapGetters('permission', ['isEditLocked']),
		...mapGetters('applicationState', ['getUser']),
		...mapGetters('wizardState', ['getImsiErrors']),
		groupBy() {
			return this.getCurrentPartner ? 'category' : undefined;
		},
		stepLoading() {
			return this.getCurrentStep === 3 && this.getChangeRequestLoading;
		},
		isImsiUser() {
			return this.getUser?.roleNames?.includes('PCW IMSI Real-Time');
		},
		isM2MPartnerCategory() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return (
				partnerInfo.partnerCategory &&
				['M2M', 'M2M IoT', 'POS IoT'].includes(partnerInfo.partnerCategory.name)
			);
		},
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		isDisableButton() {
			if (this.partner && this.tempDeleteEntity) {
				return (
					this.partnerCategoriesCantDelete.includes(this.partner?.partnerCategory?.name) &&
					!isEmpty(this.tempDeleteEntity?.parentId)
				);
			}
			return false;
		},
		entityList() {
			let updatedParentRangeList = [...this.partnerRangeList];
			let changeSetRanges = this.getActionsByName(WIZARD_ACTIONS.UPSERT_IMSI);
			let changeSetDeletedRanges = this.getActionsByName(WIZARD_ACTIONS.DELETE_IMSI);
			let exceptChangeSetIds = [];
			changeSetRanges.forEach((action) => {
				updatedParentRangeList = updatedParentRangeList.map((partnerRange) => {
					partnerRange.category = TABLE_CATEGORIES.EXISTING;
					if (action.id === partnerRange.id) {
						partnerRange.edited = true;
						exceptChangeSetIds.push(action.id);
						return { ...partnerRange, ...action };
					}
					return partnerRange;
				});
				if (
					action.category === TABLE_CATEGORIES.NEW &&
					!this.newlyAddedRangeList.find((range) => range.id === action.id)
				) {
					delete action.edited;
					this.newlyAddedRangeList.push(action);
				}
			});
			changeSetDeletedRanges.forEach((action) => {
				updatedParentRangeList = updatedParentRangeList.map((partnerRange) => {
					if (action.id === partnerRange.id) {
						partnerRange.category = TABLE_CATEGORIES.DELETED;
						partnerRange.deleted = true;
					}
					return partnerRange;
				});
			});
			if ((this.isImsiRealTime || this.isImsiUser) && updatedParentRangeList.length) {
				updatedParentRangeList = updatedParentRangeList.map((partnerRange) => {
					return { ...partnerRange, hideDeleteBtn: true, hideEditBtn: true };
				});
			}

			changeSetRanges = changeSetRanges.filter((range) => !exceptChangeSetIds.includes(range.id));
			return [...changeSetRanges, ...updatedParentRangeList];
		},
		dialogTitle() {
			return this.changeRequestImsiForm
				? this.$t('app.buttonNames.tmo.EDIT_IMSI_RANGE')
				: this.$t('app.buttonNames.tmo.CREATE_IMSI_RANGE');
		},
		errorArray() {
			const errors = Array.from(this.getImsiErrors);
			this.$emit('validateEntityForm', !errors.length);
			return errors;
		},
	},
	watch: {
		changeRequestImsiForm(value) {
			if (value && this.changeRequestImsiForm) {
				this.verifyErrors();
			}
		},
		step(value, oldValue) {
			if (this.isITAPartner) {
				return;
			}

			if (value === 3 && this.partner && this.imsiNotFetched) {
				this.fetch();
				return;
			}
			if (oldValue === 3 && this.getChangeRequest.changeSet && !this.isEditLocked) {
				this.updateChangeRequest();
			}
		},
	},
	methods: {
		verifyErrors() {
			const arrayErrors = this.errorArray;
			const error = arrayErrors.find((error) => error.id === this.changeRequestImsiForm.id);
			if (arrayErrors.length && error) {
				EventBus.$emit('global-error', error.message);
			}
		},
		async entityCreate(entity) {
			try {
				const id = await generateUniqueId();

				const action = this.generateAction(WIZARD_ACTIONS.UPSERT_IMSI, id, {
					name: `${entity.imsiRangeFrom}-${entity.imsiRangeTo}`,
					...entity,
					category: TABLE_CATEGORIES.NEW,
				});

				await this.$store.dispatch('changeRequest/addToChangeSet', action).then(() => {
					this.newlyAddedRangeList = this.getActionsByName(WIZARD_ACTIONS.UPSERT_IMSI);
					this.closeDialog();
				});
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		entitySaved(entity) {
			const action = this.generateAction(
				WIZARD_ACTIONS.UPSERT_IMSI,
				this.changeRequestImsiForm.id,
				entity.entity
			);

			action.payload.name = this.updateEntityName(entity);
			const indexNewlyAddedRange = this.newlyAddedRangeList.findIndex(
				(range) => range.id === action.payload.id
			);
			if (indexNewlyAddedRange > -1) {
				this.newlyAddedRangeList[indexNewlyAddedRange] = this.getActionsByName(
					WIZARD_ACTIONS.UPSERT_IMSI
				).find((action) => action.id === this.newlyAddedRangeList[indexNewlyAddedRange].id);
			}
			if (
				isEmpty(
					this.getActionsByName(WIZARD_ACTIONS.UPSERT_IMSI).find(
						(action) => action.id === this.changeRequestImsiForm.id
					)
				)
			) {
				this.$store.dispatch('changeRequest/addToChangeSet', action);
			} else {
				action.payload.edited = true;
				this.$store.dispatch('changeRequest/updateChangeSetAction', action);
			}
			this.closeDialog();
		},
		openEditRangeDialog(entity) {
			this.showPopup = true;
			this.changeRequestImsiForm = entity;
		},
		rollbackChanges(entity) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_IMSI,
				id: entity.id,
			});
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.DELETE_IMSI,
				id: entity.id,
			});
			if (!isEmpty(this.newlyAddedRangeList.find((range) => range.id === entity.id))) {
				let lastUpdatedRange = this.newlyAddedRangeList.find((range) => range.id === entity.id);
				delete lastUpdatedRange.edited;
				const action = { action: WIZARD_ACTIONS.UPSERT_IMSI, payload: lastUpdatedRange };
				this.$store.dispatch('changeRequest/addToChangeSet', action);
			}
			this.partnerRangeList = JSON.parse(JSON.stringify(this.existingRangeList));
		},
		cancelOrDiscardDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
			this.deleteMessage = null;
		},
		entityDeleteDelegate(entity) {
			this.tempDeleteEntity = entity;
			if (!this.isDisableButton) {
				this.deleteMessage = this.$t('app.notification.DELETE_IMSI', {
					name: entity.name,
				});
			} else {
				this.deleteMessage = this.$t('app.notification.CANNOT_DELETE_IMSI', {
					name: this.partner?.partnerCategory?.name,
				});
			}
			this.entityDeleteDialog = true;
		},
		deleteRange(entity) {
			this.partnerRangeList.find((range) => {
				if (range.id === entity.id) {
					range.deleted = true;
					entity.deleted = true;
					entity.category = TABLE_CATEGORIES.DELETED;
					const action = this.generateAction(WIZARD_ACTIONS.DELETE_IMSI, entity.id, entity);

					this.$store.dispatch('changeRequest/addToChangeSet', action);
					return true;
				} // TODO: need to refactor
			});
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_IMSI,
				id: entity.id,
			});
			this.cancelOrDiscardDelete();
		},
		closeDialog() {
			this.showPopup = false;
			this.changeRequestImsiForm = null;
			if (this.$refs.formChangeRequestIMSIRange?.entity) {
				this.$refs.formChangeRequestIMSIRange.entity = cloneDeep({});
			}
		},
		generateAction(action, id, payload) {
			return {
				action,
				payload: {
					id,
					...payload,
				},
			};
		},
		updateEntityName(entity) {
			return `${
				entity.patch.imsiRangeFrom ? entity.patch.imsiRangeFrom : entity.entity.imsiRangeFrom
			}-${entity.patch.imsiRangeTo ? entity.patch.imsiRangeTo : entity.entity.imsiRangeTo}`;
		},
		fetch() {
			RepositoryFactory.get('repoPartnerImsiRange')
				.list({ parentId: this.partner?.id })
				.then(({ data: rangeList }) => {
					this.partnerRangeList = rangeList;
					this.existingRangeList = JSON.parse(JSON.stringify(rangeList));
					this.imsiNotFetched = false;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		async validateImsiRange(imsiRangeFrom, imsiRangeTo) {
			try {
				const crRepo = RepositoryFactory.get('repoChangeRequestValidate');
				const imsiOverlap = await crRepo.validateImsi(imsiRangeFrom, imsiRangeTo);
				if (imsiOverlap?.data?.length) {
					this.imsiRangeOverlapError = {
						level: 'WARNING',
						message: this.$t('app.error.IMSI_RANGE_OVERLAP', {
							crName: imsiOverlap.data[0].name,
							imsiRangeFrom: imsiRangeFrom,
							imsiRangeTo: imsiRangeTo,
						}),
					};
				}
				this.loadingExistingImsiOverlap = false;
			} catch (error) {
				EventBus.$emit('global-error', error);
			}
		},
		fetchDefaultIMSIRange() {
			RepositoryFactory.get('repoDefaultImsiRange')
				.getAll()
				.then(({ data: defaultRangeList }) => {
					const uniqueDefaultIMSIList = defaultRangeList
						.filter(this.findUniqueDefaultIMSI)
						.map((el) => ({
							imsiRangeFrom: el.imsiRangeFrom,
							imsiRangeTo: el.imsiRangeTo,
							reuseSim: el.reuseSim,
							imsiIdentifier: el.imsiIdentifier,
							description: el.description,
						}));

					if (uniqueDefaultIMSIList.length) {
						generateUniqueIdArray(uniqueDefaultIMSIList.length).then((ids) => {
							const defaultIMSIList = ids.map((id, index) => {
								const entity = uniqueDefaultIMSIList[index];
								return this.generateAction(WIZARD_ACTIONS.UPSERT_IMSI, id, {
									name: `${entity.imsiRangeFrom}-${entity.imsiRangeTo}`,
									...entity,
									category: TABLE_CATEGORIES.NEW,
								});
							});

							this.$store.dispatch('changeRequest/addToChangeSetBulk', defaultIMSIList);
						});
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		findUniqueDefaultIMSI(defaultRange) {
			return !this.entityList.some(
				(inputRange) =>
					inputRange.imsiRangeFrom === defaultRange.imsiRangeFrom &&
					inputRange.imsiRangeTo === defaultRange.imsiRangeTo
			);
		},
		discardChanges() {
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_IMSI).forEach((action) => {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_IMSI,
					id: action.id,
				});
			});
			this.getActionsByName(WIZARD_ACTIONS.DELETE_IMSI).forEach((action) => {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_IMSI,
					id: action.id,
				});
			});
			this.entityRevertDialog = false;
			this.partnerRangeList = JSON.parse(JSON.stringify(this.existingRangeList));
			this.updateChangeRequest();
		},
		filterChangeRequestImsi() {
			return this.getChangeRequest?.changeSet
				?.filter((element) => element.action === 'UPSERT_IMSI')
				?.map((imsi) => {
					if (imsi.action === 'UPSERT_IMSI') {
						return imsi.payload;
					}
				});
		},
		updateChangeRequest() {
			if (!isEqual(this.filterChangeRequestImsi(), this.unchangedImsi)) {
				this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.changeRequest.id,
					entity: this.getChangeRequest,
				});
				this.$store.dispatch('wizardState/fetchChangeRequestErrors', this.changeRequest.id);
				this.unchangedImsi = this.filterChangeRequestImsi();
			}
		},
		handleSearchInput(searchString) {
			this.search = searchString;
		},
		async testIMSIRanges(dialogValues) {
			this.imsiRangeOverlapError = null;
			if (dialogValues?.entity.imsiRangeFrom && dialogValues?.entity.imsiRangeTo) {
				this.loadingExistingImsiOverlap = true;
				const dialogRangeFrom = dialogValues.entity.imsiRangeFrom;
				const dialogRangeTo = dialogValues.entity.imsiRangeTo;

				this.entityList.forEach((existingIMSIRange) => {
					const dialogRangeFromValidation =
						this.changeRequestImsiForm?.imsiRangeFrom !== existingIMSIRange.imsiRangeFrom &&
						existingIMSIRange.imsiRangeFrom <= dialogRangeFrom &&
						dialogRangeFrom <= existingIMSIRange.imsiRangeTo;
					const dialogRangeToValidation =
						this.changeRequestImsiForm?.imsiRangeTo !== existingIMSIRange.imsiRangeTo &&
						existingIMSIRange.imsiRangeFrom <= dialogRangeTo &&
						dialogRangeTo <= existingIMSIRange.imsiRangeTo;

					if (dialogRangeFromValidation || dialogRangeToValidation) {
						this.imsiRangeOverlapError = {
							level: 'WARNING',
							message: this.$t('app.error.IMSI_RANGE_OVERLAP', {
								crName: this.changeRequest.name,
								imsiRangeFrom: existingIMSIRange.imsiRangeFrom,
								imsiRangeTo: existingIMSIRange.imsiRangeTo,
							}),
						};
						this.loadingExistingImsiOverlap = false;
						return;
					}
				});

				await this.validateImsiRange(
					dialogValues.entity.imsiRangeFrom,
					dialogValues.entity.imsiRangeTo
				);
			}
		},
	},
};
</script>

<style lang="scss"></style>
