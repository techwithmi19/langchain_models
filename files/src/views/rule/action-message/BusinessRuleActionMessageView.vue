<template>
	<v-container v-if="actionMessage" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="actionMessage" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.label.USED_BY') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										permission-type="BusinessPolicyActionMessage"
										:details-fields-name="formName"
										:entity-repository-name="repoName"
										:input-entity="actionMessage"
										@entitySaved="entityChanged"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel v-if="getLocalizationState">
								<v-expansion-panel-header>
									<span>
										{{ $t('app.label.LOCALIZATION') }}
										<v-icon small>{{ globalIcons.actions.localize }}</v-icon>
									</span>
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-localization-form
										:input-entity="actionMessage"
										:entity-repository-name="repoName"
										@entityLocalizationSaved="entityChanged"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
					<v-tab-item>
						<v-expansion-panels :value="0">
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.tab.ACTIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-type-name="BusinessPolicyAction"
										item-no-create
										:pre-filter-query="computedPreFilterUsedBy"
										entity-table-config-name="headersBusinessPolicyActionSimple"
										:card-wrapper="false"
										table-no-padding
										item-no-delete
										item-no-edit
										:enable-advanced-filters="true"
										:auto-inject-actions="false"
										hide-creation-button
										entity-type="immutable"
										permission-type="BusinessPolicyAction"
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

import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityList from '@/components/commons/EntityList';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';

export default {
	name: 'BusinessRuleActionMessageView',
	components: {
		EntityLocalizationForm,
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
		EntityList,
	},
	mixins: [globalFetchMixin, EntitySelectionFetchMode, GlobalTabsMixin],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
	},
	data: () => ({
		panels: [0, 1],
		actionMessage: null,

		dialog: false,
	}),
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		repoName() {
			return TypeMetaFactory.getRepoName('BusinessPolicyActionMessage');
		},
		formName() {
			return TypeMetaFactory.getFormConfigName('BusinessPolicyActionMessage');
		},
		computedPreFilterUsedBy() {
			return `actionMessageId==${this.id}`;
		},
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
			value: this.condition,
		});
	},
	methods: {
		entityChanged(entity) {
			if (entity && this.changeRequestId) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
		fetch() {
			RepositoryFactory.get(this.repoName)
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Business Policy Action Message was fetched - the first one is picked'
						);
					}
					this.actionMessage = response.data[0];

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
	},
};
</script>

<style scoped></style>
