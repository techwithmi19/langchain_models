<template>
	<div class="py-2 px-1">
		<entity-flat-list-header
			:entity="cr"
			:headers-override="headers"
			hide-title
			single-column
			no-edit
			no-delete
			class="mb-2"
		/>
		<div class="d-flex flex-row justify-space-between align-center">
			<entity-secure-button
				permission-type="ChangeRequest"
				action="update"
				color="primary"
				:disabled="computedSetLockDisabled"
				:label="$t('app.label.BRANCH_CR_SET_LOCK_ACTION')"
				@click="setLock"
			/>
			<entity-secure-button
				permission-type="ChangeRequest"
				action="update"
				color="primary"
				:disabled="computedSetLockDisabled"
				:label="$t('app.label.BRANCH_CR_RELEASE_LOCK_ACTION')"
				@click="releaseLock"
			/>
		</div>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ChangeRequestLockManagementComponent',
	components: {
		EntitySecureButton,
		EntityFlatListHeader,
	},
	props: {
		cr: {
			type: Object,
			required: true,
		},
	},
	data() {
		return {
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'lockedByUserId',
					text: 'Locked by User Id',
					align: 'left',
					type: 'id',
					display: true,
				},
				{
					value: 'lockedByUser',
					text: 'Locked by User',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'branch.lockedByUserId',
					text: 'Branch Locked by User Id',
					align: 'left',
					type: 'id',
					additionalDetails: true,
					display: true,
				},
				{
					value: 'branch.lockedByUser',
					text: 'Branch Locked by User',
					align: 'left',
					type: 'text',
					additionalDetails: true,
					display: true,
				},
			],
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequests: 'getChangeRequests',
			getBranches: 'getBranches',
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('applicationState', {
			getUser: 'getUser',
		}),
		computedUserName() {
			if (this.getUser && this.getUser['name']) {
				return this.getUser['name'];
			} else {
				return null;
			}
		},
		currentUserId() {
			return this.getUser?.id;
		},
		isIgnoreLocks() {
			if (window.__ability__ !== null && window.__ability__ !== undefined) {
				let can = window.__ability__.can('manage', this.enums.PERMISSIONS.BRANCH_CR_OWNER_BYPASS);
				if (can !== null && can !== undefined) {
					return can;
				} else {
					return false;
				}
			} else {
				return true;
			}
		},
		computedSetLockDisabled() {
			if (this.isIgnoreLocks) return false;
			return (
				this.cr.branch.status === 'Active' ||
				this.cr.branch.status === 'Rejected' ||
				this.cr.status === 'Rejected' ||
				!(
					this.cr.lockedByUserId === this.currentUserId ||
					(!this.cr.lockedByUserId && this.cr.branch.lockedByUserId === this.currentUserId) ||
					(!this.cr.lockedByUserId && !this.cr.branch.lockedByUserId)
				)
			);
		},
	},
	watch: {},
	created() {},
	beforeDestroy() {},
	mounted() {},
	methods: {
		setLock() {
			let patch = {
				id: this.cr.id,
				lockedByUserId: this.currentUserId,
				lockedByUser: this.computedUserName,
			};

			RepositoryFactory.get('repoChangeRequest')
				.update(this.cr.id, patch)
				.then((response) => {
					this.$emit('updated');
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {});
		},
		releaseLock() {
			let patch = { id: this.cr.id, lockedByUserId: null, lockedByUser: null };

			RepositoryFactory.get('repoChangeRequest')
				.update(this.cr.id, patch)
				.then((response) => {
					this.$emit('updated');
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {});
		},
	},
};
</script>

<style scoped></style>
