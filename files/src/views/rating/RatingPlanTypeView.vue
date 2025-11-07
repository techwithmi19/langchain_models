<template>
	<v-container v-if="ratingPlanType" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="ratingPlanType" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>
						{{ $t('app.entity.EXTERNAL_RATE_PLANS') }}
					</v-tab>
					<v-tab> {{ $t('app.entity.EXTERNAL_EVENT_TYPES') }} </v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panel">
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										permission-type="ExternalRatingPlanType"
										details-fields-name="formExternalRatingPlanType"
										entity-repository-name="repoExternalRatingPlanType"
										:input-entity="ratingPlanType"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<rating-plan-list-component :rating-plan-type="ratingPlanType" />
					</v-tab-item>

					<v-tab-item>
						<rating-plan-type-to-event-type-list-component :rating-plan-type="ratingPlanType" />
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
import RatingPlanListComponent from '@/components/rating/RatingPlanListComponent';
import RatingPlanTypeToEventTypeListComponent from '@/components/rating/RatingPlanTypeToEventTypeListComponent';
import EntitySelectionFetchMode from '../../utils/mixins/EntitySelectionFetchMode';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';

export default {
	name: 'RatingPlanTypeView',
	components: {
		EntityDetailsViewHeader,
		RatingPlanListComponent,
		RatingPlanTypeToEventTypeListComponent,
		EntityViewLoader,
		EntityForm,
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
			panel: 0,
			showGraph: true,
			ratingPlanType: null,
			repositoryPC: RepositoryFactory.get('repoExternalRatingPlanType'),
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
					this.ratingPlanType = response.data[0];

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
