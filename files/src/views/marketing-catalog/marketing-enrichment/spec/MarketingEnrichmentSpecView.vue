<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<entity-details-view-header
					v-if="entity"
					:entity="entity"
					show-refresh-button
					@refreshEntity="fetch"
				/>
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
										v-if="entity"
										:input-entity="entity"
										details-fields-name="formMarketingEnrichmentSpec"
										entity-repository-name="repoMarketingEnrichmentSpec"
										permission-type="MarketingEnrichmentSpec"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.COMPONENTS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="entity"
										entity-name="Component Specification"
										entity-short-name="Component"
										entity-type-name="MarketingEnrichmentSpecComponentUse"
										create-button-name="Add"
										create-dialog-title-localization-key="app.label.ADD"
										:card-wrapper="false"
										entity-type="temporal"
										:parent-entity-id="entity.id"
										:parent-entity-change-request-id="entity.changeRequestId"
										parent-entity-id-key="mcEnrichmentSpecId"
										allow-add-sub-entity-to-active-parent
										table-no-padding
										fetch-references
										permission-type="MarketingEnrichmentSpecComponentUse"
										@entityCreated="fetch"
										@entitySaved="fetch"
										@entityDeleted="fetch"
									>
										<template v-slot:entityFormPrepend>
											<v-alert
												class="mx-2 my-2 inner-card-shadow body-1"
												colored-border
												border="left"
												type="warning"
											>
												{{ $t('app.notification.ENRICHMENT_SPEC_COMPONENT_ADD_MODIFY') }}
											</v-alert>
										</template>

										<template v-slot:entityDeleteMessageAppend>
											<v-alert
												class="my-2 inner-card-shadow body-1"
												colored-border
												border="left"
												type="warning"
											>
												{{ $t('app.notification.ENRICHMENT_SPEC_COMPONENT_REMOVE') }}
											</v-alert>
										</template>
									</entity-list>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.ATTRIBUTES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="entity"
										entity-name="Attribute"
										entity-short-name="Attribute"
										entity-type-name="MarketingEnrichmentSpecAttrUse"
										create-button-name="Add"
										create-dialog-title-localization-key="app.label.ADD"
										:card-wrapper="false"
										entity-type="temporal"
										:parent-entity-id="entity.id"
										:parent-entity-change-request-id="entity.changeRequestId"
										parent-entity-id-key="mcEnrichmentSpecId"
										allow-add-sub-entity-to-active-parent
										table-no-padding
										fetch-references
										permission-type="MarketingEnrichmentSpecAttrUse"
										@entityCreated="fetch"
										@entitySaved="fetch"
										@entityDeleted="fetch"
									>
										<template v-slot:entityFormPrepend>
											<v-alert
												class="mx-2 my-2 inner-card-shadow body-1"
												colored-border
												border="left"
												type="warning"
											>
												{{ $t('app.notification.ENRICHMENT_SPEC_ATTRIBUTE_ADD_MODIFY') }}
											</v-alert>
										</template>

										<template v-slot:entityDeleteMessageAppend>
											<v-alert
												class="my-2 inner-card-shadow body-1"
												colored-border
												border="left"
												type="warning"
											>
												{{ $t('app.notification.ENRICHMENT_SPEC_ATTRIBUTE_REMOVE') }}
											</v-alert>
										</template>
									</entity-list>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityList from '@/components/commons/EntityList';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';

export default {
	name: 'MarketingEnrichmentSpecView',
	components: {
		EntityDetailsViewHeader,
		EntityList,
		EntityForm,
	},
	mixins: [GlobalTabsMixin],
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
			panels: [0, 1, 2],
			entity: null,
			tabs: [
				{
					id: 0,
					name: 'Details',
					value: 'details',
				},
			],
		};
	},
	watch: {
		id() {
			this.fetch();
		},
		changeRequestId() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.entity,
		});
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoMarketingEnrichmentSpec')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 0) {
						this.entity = response.data[0];
						this.$store.dispatch('catalog/setContextEntity', {
							value: this.entity,
						});
					}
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

<style scoped></style>
