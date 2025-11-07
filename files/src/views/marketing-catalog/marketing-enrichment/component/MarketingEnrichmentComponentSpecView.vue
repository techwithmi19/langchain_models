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
										details-fields-name="formMarketingEnrichmentComponentSpec"
										entity-repository-name="repoMarketingEnrichmentComponentSpec"
										permission-type="MarketingEnrichmentComponentSpec"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.ATTRIBUTES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="entity"
										:card-wrapper="false"
										entity-name="Enrichment Component Spec Attribute Use"
										entity-short-name="Attribute Use"
										:parent-entity-id="entity.id"
										:parent-entity-change-request-id="entity.changeRequestId"
										parent-entity-id-key="mcEnrichmentComponentSpecId"
										table-no-padding
										allow-add-sub-entity-to-active-parent
										item-no-edit
										entity-type="temporal"
										permission-type="MarketingEnrichmentComponentSpecAttrUse"
										:enable-draft-tabs="false"
										:validate-entity-creation="validateAttributeCreation"
									>
										<template v-slot:entityDeleteMessageAppend>
											<v-alert
												class="my-2 inner-card-shadow body-1"
												colored-border
												border="left"
												type="warning"
											>
												{{ $t('app.marketing.FORM_REGENERATION_HINT') }}
											</v-alert>
										</template>

										<template v-slot:entityFormPrepend>
											<v-alert
												class="mx-2 my-2 inner-card-shadow body-1"
												colored-border
												border="left"
												type="warning"
											>
												{{ $t('app.notification.ENRICHMENT_COMPONENT_SPEC_ATTRIBUTE_ADD') }}
											</v-alert>
										</template>
									</entity-list>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel v-if="getLocalizationState && entity">
								<v-expansion-panel-header>
									<span>
										{{ $t('app.label.LOCALIZATION') }}
										<v-icon small>{{ globalIcons.actions.localize }}</v-icon></span
									>
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-localization-form
										:input-entity="entity"
										entity-repository-name="repoMarketingEnrichmentComponentSpec"
									/>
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
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { mapGetters } from 'vuex';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';

export default {
	name: 'MarketingEnrichmentComponentSpecView',
	components: {
		EntityDetailsViewHeader,
		EntityList,
		EntityForm,
		EntityLocalizationForm,
	},
	mixins: [globalFetchMixin, GlobalTabsMixin],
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
			tabs: [
				{
					id: 0,
					name: 'Details',
					value: 'details',
				},
				{
					id: 1,
					name: 'Form',
					value: 'form',
				},
			],
			entity: null,
			formConfig: null,
			groupFormConfig: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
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
			RepositoryFactory.get('repoMarketingEnrichmentComponentSpec')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					this.entity = response.data[0];
					this.$store.dispatch('catalog/setContextEntity', {
						value: this.entity,
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		validateAttributeCreation(attribute) {
			return {
				valid: true,
			};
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

<style scoped>
>>> .borderless-panel .v-expansion-panel-content__wrap {
	padding-left: 0 !important;
	padding-right: 0 !important;
}
</style>
