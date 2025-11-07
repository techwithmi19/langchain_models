<template>
	<v-container v-if="entity" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header
					:entity="entity"
					enable-history
					:loading="loading"
					:history-repository-name="computedRepoName"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs>
					<v-tab>
						{{ $t('app.label.DETAILS') }}
					</v-tab>

					<v-tab-item>
						<extended-entity-form :input-entity="entity" action-override="view" />
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';
import ExtendedEntityForm from '@/components/extended-entity/entity/ExtendedEntityForm';

export default {
	name: 'ExtendedEntityView',
	components: {
		ExtendedEntityForm,
		EntityDetailsViewHeader,
	},
	props: {
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			loading: false,
			entity: null,
		};
	},
	computed: {
		computedRepoName() {
			return TypeMetaFactory.getRepoName('ExtendedEntity');
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.loading = true;
			RepositoryFactory.get(this.computedRepoName)
				.getWithOpts({
					id: this.id,
					changeRequestId: this.changeRequestId,
				})
				.then((response) => {
					this.entity = response.data[0];
					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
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
