<template>
	<div>
		<template v-if="loading">
			<v-progress-circular indeterminate color="primary" size="26" />
		</template>
		<template v-else>
			<template v-if="revision">
				<v-chip color="indigo" text-color="white" small>
					<v-icon small color="white" class="mr-1">
						{{ globalIcons.versioning.master }}
					</v-icon>
					<span>
						{{ `${$t('app.label.MASTER_LC')} ${revision.revision}` }}
					</span>
				</v-chip>
			</template>
		</template>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'BranchActivatedMasterRevision',
	props: {
		branch: {
			type: Object,
		},
	},
	data() {
		return {
			loading: false,
			revision: null,
		};
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.loading = true;
			this.revision = null;
			RepositoryFactory.get('repoMasterRevision')
				.list({
					filter: `changedByBranchId==${this.branch?.id}`,
				})
				.then((response) => {
					if (response.data?.length > 0) {
						// Todo: here we get the last revision touched by the branch
						this.revision = response.data[response.data.length - 1];
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
	},
};
</script>

<style scoped></style>
