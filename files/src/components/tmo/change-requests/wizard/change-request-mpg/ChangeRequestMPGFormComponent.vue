<template>
	<div>
		<entity-data-table
			v-if="!loading"
			entity-headers-name="headersChangeRequestMpg"
			:group-by="groupBy"
			:entities="upsertMpgs"
			:search="search"
			:loading="loading"
			:edit-permission-key="CONFIGURE_MPG"
			:edit-scenario-key="getCurrentScenario"
			:delete-permission-key="CONFIGURE_MPG"
			:hideModifyActions="isDisableActions"
			:rollback-permission-key="CONFIGURE_MPG"
			:delete-scenario-key="getCurrentScenario"
			hide-refresh-button
			@searchInput="handleSearchInput"
			@initRemovalOfEntity="handleInitRemovalOfEntity"
			@initEditingOfEntity="handleInitEntity"
			@initRollbackOfEntity="showEntityRevertDialog"
		>
			<template v-slot:tableHeader>
				<entity-secure-button
					:permission-key="CONFIGURE_MPG"
					:tab-restriction="TAB_RESTRICTION_MPG"
					:scenario="getCurrentScenario"
					:label="$t('app.buttonNames.tmo.CREATE_MPG')"
					:disabled="disableAddNewPricePlan"
					:disabled-message="$t('app.error.DISABLED_CREATE_MPG')"
					icon-embedded="mdi-plus"
					color="primary"
					@click="handleEntityCreate"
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
			:custom-title="$t('app.label.DELETE_MPG')"
			:custom-message="$t('app.notification.DISCARD_TLO', { name: deletedItemName })"
			@disapprove-deletion="handleDisapproveDeletion"
			@entityDeleteDelegate="handleEntityDeleteDelegate"
		/>
		<entity-delete
			:entity-delete-dialog="entityRevertDialog"
			:entity="discardedItem"
			:custom-title="$t('app.label.DISCARD_CHANGES')"
			:custom-message="$t('app.notification.DISCARD_SLO', { name: discardedItem?.mpgName })"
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
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { SCENARIO_KEYS_ENUM } from '@/utils/mixins/enums/permissions/scenarioKeysEnum';
import { TABLE_CATEGORIES } from '@/utils/mixins/enums/tmo/table-categories';
import { EventBus } from '@/plugins/event-bus';
import { isEqual } from 'lodash-es';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { isEmpty } from 'lodash-es';
import { MPG_STATUS } from '@/utils/mixins/enums/tmo/mpg';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import moment from 'moment-timezone';
import Formatters from '@/utils/Formatters';

export default {
	name: 'ChangeRequestMPGFormComponent',
	components: {
		EntityDataTable,
		EntitySecureButton,
		EntityDelete,
	},
	props: {
		step: {
			type: Number,
		},
		mpgStep: {
			type: Number,
		},
	},
	data() {
		return {
			entity: null,
			payload: null,
			mpgs: [],
			search: null,
			loading: false,
			entityRevertDialog: false,
			entityDeleteDialog: false,
			discardedItem: null,
			unchangedMPG: null,
			entityToDelete: null,
			CONFIGURE_MPG: PERMISSION_KEYS_ENUM.CONFIGURE_MPG,
			entityDiscardDialog: false,
			partnerMpg: [],
			TAB_RESTRICTION_MPG: TAB_RESTRICTION_KEYS.MPG_TAB,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeRequest',
			'hasChangeSetCurrentEntity',
			'getChangeSetPayloadsByAction',
			'getCurrentPartner',
			'getIsIotcc',
			'isDecommissionPartner',
			'isImsiRealTime',
		]),
		...mapGetters('config', ['getSystemInfo']),
		groupBy() {
			return this.getCurrentPartner ? 'category' : undefined;
		},
		get isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		disableAddNewPricePlan() {
			return (
				this.isDisableActions ||
				this.loading ||
				this.upsertMpgs?.some((mpg) => !mpg.category) ||
				this.upsertMpgs?.some(
					(mpg) => mpg.mpgStatus === MPG_STATUS.PENDING_ACTIVATION && !mpg.deleted
				)
			);
		},
		upsertMpgs() {
			let mpgs = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_MPG) ?? [];
			let deletedMpgs = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.DELETE_MPG) ?? [];
			if (!isEmpty(mpgs) && !isEmpty(this.partnerMpg)) {
				mpgs = mpgs.filter((mpg) => this.partnerMpg.filter((eMpg) => eMpg.id !== mpg.id).length);
			}
			const newMpg = mpgs
				.filter((mpg) => !this.partnerMpg?.find((partnermpg) => partnermpg.id === mpg.id))
				.map((el) => ({
					...el.mpgTerms[0],
					id: el.id,
					category: TABLE_CATEGORIES.NEW,
					mpgStatus: MPG_STATUS.DRAFT,
				}));
			if (!isEmpty(this.partnerMpg)) {
				const existingMpg = this.partnerMpg.map((el) => ({
					...el,
					id: el.id,
					total: el.hasOwnProperty('totalMpg') ? el?.totalMpg : el?.total,
					category: TABLE_CATEGORIES.EXISTING,
					edited:
						this.hasChangeSetCurrentEntity(el.id) ||
						!isEmpty(deletedMpgs.find((deleted) => deleted.mpgId === el.id)),
					disableEdit: this.disableEditButton,
					hideEditBtn: ![MPG_STATUS.ACTIVE, MPG_STATUS.PENDING_ACTIVATION].includes(el.mpgStatus),
					hideDeleteBtn: MPG_STATUS.PENDING_ACTIVATION !== el.mpgStatus,
					deleted: deletedMpgs.some(
						(deletedMpg) => deletedMpg.id === el.id && !deletedMpg.validFrom
					),
				}));
				return [...existingMpg, ...newMpg];
			}
			return newMpg;
		},
		deletedItemName() {
			return this.entityToDelete ? this.entityToDelete.mpgName : '';
		},
		disableEditButton() {
			return this.getCurrentPartner
				? !!(
						this.getCurrentPartner.partnerCategory?.name === CATEGORY_NAMES.IOTCC &&
						this.getSystemInfo.partnerCiscoMpgModifyDisabled === 'true'
				  )
				: !!(
						this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PARTNER)[0]?.partnerCategory
							?.name === CATEGORY_NAMES.IOTCC &&
						this.getSystemInfo.partnerCiscoMpgModifyDisabled === 'true'
				  );
		},
		getCurrentScenario() {
			return this.getCurrentPartner
				? SCENARIO_KEYS_ENUM.MODIFY_PARTNER
				: SCENARIO_KEYS_ENUM.NEW_PARTNER;
		},
	},
	watch: {
		step(nextStep, prevStep) {
			if (nextStep === this.mpgStep && this.getCurrentPartner?.id && isEmpty(this.partnerMpg)) {
				this.getPartnerMpgList(this.getCurrentPartner.id);
			}
			if (
				prevStep === this.mpgStep &&
				this.getChangeRequest.changeSet &&
				!isEqual(this.unchangedMPG, this.getChangeRequest.changeSet)
			) {
				this.handlePostChangeRequest();
			}
			this.unchangedMPG = this.getChangeRequest?.changeSet;
		},
	},
	methods: {
		handleSearchInput(searchString) {
			this.search = searchString;
		},
		async handleEntityCreate() {
			try {
				this.$emit('navigateToMpgWizard');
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
			const deleteMpg = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.DELETE_MPG).find(
				(deleted) => deleted.mpgId === entity.id
			);
			if (deleteMpg?.id) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_MPG,
					id: deleteMpg.id,
				});
			}

			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_MPG,
				id: entity.id,
			});

			this.closeEntityRevertDialog();
			this.handlePostChangeRequest();
		},
		async handleInitEntity({ id, category, mainBillingAcctNumber }) {
			await this.$store.dispatch('mpg/setMPGId', id);
			await this.$store.dispatch('mpg/setMPGStatus', category);
			await this.$store.dispatch('mpg/setMPGBillingAcctNumber', mainBillingAcctNumber);
			this.$emit('navigateToMpgWizard');
		},
		handleEntityDeleteDelegate({ id, mpgStatus, category }) {
			const upsertMPG = this.upsertMpgs.find((el) => el.id === id);
			if (upsertMPG) {
				if (mpgStatus === MPG_STATUS.PENDING_ACTIVATION && category === TABLE_CATEGORIES.EXISTING) {
					const payload = {
						id: id,
						mpgName: upsertMPG.mpgName,
						deletedDate: moment().format(Formatters.DATE_FORMAT),
					};
					this.$store
						.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.DELETE_MPG,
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
							action: WIZARD_ACTIONS.UPSERT_MPG,
							id: upsertMPG.id,
						})
						.then(() => {
							this.entityDeleteDialog = false;
							this.entityToDelete = null;
						});
				}
			}
		},
		async getPartnerMpgList(partnerId) {
			try {
				this.loading = true;
				const { data } =
					(await RepositoryFactory.get('repoMpgList').getExistingMpg(partnerId)) ?? [];
				this.partnerMpg = data;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.loading = false;
			}
		},
		handlePostChangeRequest() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-change-request-form {
	&__text {
		color: #626d82;
	}
}
</style>
