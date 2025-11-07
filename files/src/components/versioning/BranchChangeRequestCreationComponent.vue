<template>
	<div>
		<div class="py-3 pl-1 pr-4">
			<v-alert type="info" class="inner-card-shadow" border="left" colored-border>
				<div class="body-2">
					{{
						$t('app.notification.BRANCH_CHANGE_REQUEST_CREATION', {
							crName: computedChangeRequestName,
							branchName: computedBranchName,
						})
					}}
				</div>
			</v-alert>
		</div>

		<entity-form
			details-fields-name="formBranchChangeRequest"
			permission-type="ChangeRequest"
			action-override="create"
			actions-no-disable
			@entity-updated="handleUpdate"
			@entityCreationDelegate="handleCreate"
			@actionDiscardCreateEditEntity="$emit('discard')"
		/>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'BranchChangeRequestCreationComponent',
	components: { EntityForm },
	data() {
		return {
			name: null,
		};
	},
	computed: {
		computedBranchName() {
			return this.name ? `Branch ${this.name}` : null;
		},
		computedChangeRequestName() {
			return this.name ? `Change Request ${this.name}` : null;
		},
	},
	methods: {
		handleUpdate(event) {
			this.name = event.name;
		},
		handleCreate(event) {
			this.name = event.name;

			let branchPayload = {
				...event,
				name: this.computedBranchName,
				status: 'Open',
			};

			let changeRequestPayload = {
				description: event.description,
				name: this.computedChangeRequestName,
				status: 'Open',
			};

			RepositoryFactory.get(TypeMetaFactory.getRepoName('Branch'))
				.createWithOpts({
					payload: branchPayload,
				})
				.then((branchResponse) => {
					RepositoryFactory.get(TypeMetaFactory.getRepoName('ChangeRequest'))
						.createWithOpts({
							payload: {
								...changeRequestPayload,
								branchId: branchResponse.data.id,
							},
						})
						.then((crResponse) => {
							this.$store.dispatch('versioning/refreshBranches').then(() => {
								this.$store.dispatch('versioning/refreshChangeRequests').then(() => {
									this.$emit('branchChangeRequestCreated', {
										branch: branchResponse.data,
										changeRequest: crResponse.data,
									});
								});
							});
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>

<style scoped></style>
