<template>
	<v-container v-if="extendedEntitySpec" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="extendedEntitySpec" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs>
					<v-tab>
						{{ $t('app.label.DETAILS') }}
					</v-tab>
					<v-tab>
						{{ $t('app.label.EXTENDED_ENTITY_FORM') }}
					</v-tab>

					<v-tab-item>
						<v-card elevation="1" class="pa-4">
							<entity-form
								permission-type="ExtendedEntitySpec"
								:input-entity="extendedEntitySpec"
								action-override="view"
								details-fields-name="formExtendedEntitySpec"
								entity-repository-name="repoExtendedEntitySpec"
							/>
						</v-card>
					</v-tab-item>

					<v-tab-item>
						<ExtendedEntitySpecFormConfiguration
							:entity-name="extendedEntitySpec.name"
							:entity-properties="extendedEntitySpec.properties"
							configuration-type="ui"
						/>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityForm from '@/components/commons/EntityForm';
import ExtendedEntitySpecFormConfiguration from '@/components/extended-entity/specification/ExtendedEntitySpecFormConfiguration';

export default {
	name: 'ExtendedEntitySpecView',
	components: { EntityForm, EntityDetailsViewHeader, ExtendedEntitySpecFormConfiguration },
	props: {
		id: {
			type: String,
		},
	},
	data() {
		return {
			extendedEntitySpec: null,
		};
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ExtendedEntitySpec'))
				.getWithOpts({
					id: this.id,
				})
				.then((response) => {
					this.extendedEntitySpec = response?.data;
					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response?.data,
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
