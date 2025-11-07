<template>
	<entity-list
		ref="list"
		entity-repository-name="repoMasterRevision"
		entity-table-config-name="headersMasterRevision"
		sorted-by="revision"
		item-no-delete
		:card-wrapper="false"
		table-no-padding
		:permission-type="enums.PERMISSIONS.PUBLISH_MASTER_REVISION"
		delegate-modification
		non-version-actions
		@initModifyEntityDelegate="initEditingOfEntity"
	>
		<template v-slot:customTableHeader>
			<entity-secure-button
				color="primary"
				:label="$t('app.label.PUBLISH')"
				content-class="mr-2"
				:permission-type="enums.PERMISSIONS.PUBLISH_MASTER_REVISION"
				action="create"
				:loading="publishProgress"
				@click="publishCatalog"
			/>

			<entity-secure-button
				color="primary"
				:label="$t('app.label.DISTRIBUTE')"
				action="create"
				:permission-type="enums.PERMISSIONS.BRANCH_DISTRIBUTION"
				@click="distributeMaster"
			/>
		</template>

		<template v-slot:customTableCol="{ entity, customHeader }">
			<template v-if="customHeader.value === 'jobLink'">
				<v-btn v-if="entity['jobLink']" color="primary" text class="mr-2" :href="entity['jobLink']">
					{{ $t('app.label.VIEW_JENKINS_JOB') }}
				</v-btn>
			</template>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="masterDistributionDialog"
				:title="$t('app.label.NON_PROD_MASTER_DISTRIBUTION')"
				@close="masterDistributionDialog = false"
			>
				<branch-distribution-component
					v-if="masterDistributionDialog"
					is-master-distribution
					@discard="masterDistributionDialog = false"
				/>
			</entity-dialog>

			<entity-dialog
				v-model="editDialog"
				details-fields-name="formMasterRevision"
				:title="$t('app.label.EDIT_ACTION') + ' ' + $t('app.dynamic.names.Master Revision')"
				@close="editDialog = false"
			>
				<entity-form
					v-if="masterRevision && editDialog"
					:input-entity="masterRevision"
					details-fields-name="formMasterRevision"
					action-override="edit"
					entity-repository-name="repoMasterRevision"
					:permission-type="enums.PERMISSIONS.MASTER_REVISION"
					@entitySaved="entitySaved"
					@actionDiscardCreateEditEntity="editDialog = false"
				/>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import BranchDistributionComponent from '@/components/versioning/branch/BranchDistributionComponent';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'MasterRevisionListComponent',
	components: {
		EntityList,
		EntityForm,
		EntityDialog,
		EntitySecureButton,
		BranchDistributionComponent,
	},
	data() {
		return {
			search: '',
			publishProgress: false,
			masterDistributionDialog: false,
			editDialog: false,
			masterRevision: null,
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getLongAPICallTimeout: 'getLongAPICallTimeout',
		}),
	},
	methods: {
		refreshDataTableData() {
			this.$store.dispatch('versioning/refreshMasterRevisions').then((_) => {
				this?.$refs?.list?.refreshDataTableData();
				this.$forceUpdate();
			});
		},
		publishCatalog() {
			this.publishProgress = true;

			let publishPromise = this.axios.post('/catalog/rt/v1/masterRevision/publish', null, {
				timeout: this.getLongAPICallTimeout * 1000,
			});

			publishPromise
				.then((_) => {
					EventBus.$emit('global-info', this.$t('app.notification.PUBLISH_SUCCESS'));
				})
				.catch((publishError) => {
					EventBus.$emit('global-error', publishError.message);
				})
				.finally((_) => {
					this.publishProgress = false;
					this.$store.dispatch('versioning/refreshMasterRevisions').then((_) => {
						this?.$refs?.list?.refreshDataTableData();
						this.$forceUpdate();
					});
				});
		},
		distributeMaster() {
			this.masterDistributionDialog = true;
		},
		initEditingOfEntity(entity) {
			this.masterRevision = entity;
			this.editDialog = true;
		},
		entitySaved() {
			this.refreshDataTableData();
			this.editDialog = false;
			this.masterRevision = null;
		},
	},
};
</script>

<style scoped></style>
