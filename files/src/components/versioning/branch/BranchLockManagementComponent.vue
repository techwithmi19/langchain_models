<template>
	<div class="py-2 px-1">
		<entity-flat-list-header
			:entity="branch"
			:headers-override="headers"
			hide-title
			single-column
			no-edit
			no-delete
		/>
		<div class="d-flex flex-row justify-space-between align-center pt-5">
			<entity-secure-button
				permission-type="Branch"
				action="update"
				color="primary"
				:disabled="computedSetLockDisabled"
				:label="$t('app.label.BRANCH_CR_SET_LOCK_ACTION')"
				@click="setLock"
			/>
			<entity-secure-button
				permission-type="Branch"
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

export default {
	name: 'BranchLockManagementComponent',
	components: {
		EntitySecureButton,
		EntityFlatListHeader,
	},
	props: {
		branch: {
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
				(this.branch.status === 'Active' || this.branch.status === 'Rejected') &&
				this.branch.lockedByUserId &&
				this.branch.lockedByUserId !== this.currentUserId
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
				id: this.branch.id,
				lockedByUserId: this.currentUserId,
				lockedByUser: this.computedUserName,
			};

			this.$store.dispatch('versioning/updateBranch', patch).then((_) => {
				this.$emit('updated');
			});
		},
		releaseLock() {
			let patch = { id: this.branch.id, lockedByUserId: null, lockedByUser: null };

			this.$store.dispatch('versioning/updateBranch', patch).then((_) => {
				this.$emit('updated');
			});
		},
	},
};
</script>

<style scoped></style>
