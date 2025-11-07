<template>
	<v-container v-if="barringSpec" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<entity-details-view-header :entity="barringSpec" />
			</v-col>
		</v-row>
		<v-row>
			<v-col class="pt-0">
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>
					<v-tab>
						{{ $t('app.label.DETAILS') }}
					</v-tab>
					<v-tab>{{ $t('app.label.USED_BY') }}</v-tab>
					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formBusinessBarringSpecification"
										entity-repository-name="repoBusinessBarringSpecification"
										permission-type="BusinessBarringSpecification"
										:input-entity="barringSpec"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<v-expansion-panels v-model="usedByPanel" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.tab.TEMPLATES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										permission-type="ProductOfferingTemplateAllowedBarring"
										entity-repository-name="repoProductOfferingTemplateAllowedBarring"
										entity-table-config-name="headersProductOfferingTemplateAllowedBarring"
										:pre-filter-query="computedPreFilterUsedByTemplate"
										allow-add-sub-entity-to-active-parent
										:card-wrapper="false"
										table-no-padding
										item-no-create
										item-no-delete
										item-no-edit
										hide-creation-button
										:enable-advanced-filters="true"
										:auto-inject-actions="false"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.APPLIED_BY_OFFERINGS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										permission-type="ProductOffering"
										entity-repository-name="repoProductOffering"
										entity-table-config-name="headersProductOffering"
										:pre-filter-query="computedPreFilterAppliedBarring"
										allow-add-sub-entity-to-active-parent
										:card-wrapper="false"
										table-no-padding
										item-no-create
										item-no-delete
										item-no-edit
										hide-creation-button
										:enable-advanced-filters="true"
										:auto-inject-actions="false"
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
import EntityList from '@/components/commons/EntityList';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import { mapGetters } from 'vuex';
import EntityForm from '@/components/commons/EntityForm';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';

const barringSpecRep = RepositoryFactory.get('repoBusinessBarringSpecification');

export default {
	name: 'BarringSpecificationsView',
	components: {
		EntityForm,
		EntityDetailsViewHeader,
		EntityList,
		EntityViewLoader,
	},
	mixins: [EntitySelectionFetchMode, GlobalTabsMixin],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			panels: [0],
			usedByPanel: [0, 1],
			barringSpec: null,
			barringSpecRepository: barringSpecRep,
			selectionFetchMode: null,
			selectionFetchModeId: null,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedPreFilterUsedByTemplate() {
			return `businessBarringSpecId==${this.id}`;
		},
		computedPreFilterAppliedBarring() {
			return `appliedBusinessBarringSpecId==${this.id}`;
		},
	},
	watch: {
		changeRequestId() {
			this.fetch();
		},
		id() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.barringSpec,
		});
	},
	methods: {
		fetch() {
			this.barringSpecRepository
				.get(this.id, this.changeRequestId)
				.then((response) => {
					this.barringSpec = response.data[0];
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
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
	},
};
</script>
<style lang="scss" scoped></style>
