<template>
	<v-container v-if="ratingEventType" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="ratingEventType" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formExternalRatingEventType"
										entity-repository-name="repoExternalRatingEventType"
										:input-entity="ratingEventType"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>{{
									$t('app.label.EXTERNAL_EVENT_TYPE_ATTRIBUTES')
								}}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										:parent-entity-id="id"
										:parent-entity="ratingEventType"
										:parent-entity-change-request-id="changeRequestId"
										permission-type="ExternalRatingEventTypeAttribute"
										parent-entity-id-key="ratingEventTypeId"
										entity-type="immutable"
										disable-router-link
										create-button-name="Add"
										fetch-references
										:card-wrapper="false"
										allow-add-sub-entity-to-active-parent
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntitySelectionFetchMode from '../../utils/mixins/EntitySelectionFetchMode';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'ExternalEventTypeView',
	components: {
		EntityDetailsViewHeader,
		EntityViewLoader,
		EntityForm,
		EntityList,
	},
	mixins: [EntitySelectionFetchMode],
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
			panels: [0, 1],
			showGraph: true,
			ratingEventType: null,
			repositoryPC: RepositoryFactory.get('repoExternalRatingEventType'),
			selectionFetchMode: null,
			selectionFetchModeId: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			let promise = this.repositoryPC.get(this.id, this.changeRequestId);
			promise
				.then((response) => {
					this.ratingEventType = response.data[0];

					let fetchMode = this.calculateSelectionFetchMode(response.data[0]);
					if (fetchMode) {
						this.selectionFetchMode = fetchMode.selectionFetchMode;
						this.selectionFetchModeId = fetchMode.selectionFetchModeId;
					}

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySaved() {
			this.fetch();
		},
	},
};
</script>

<style scoped></style>
