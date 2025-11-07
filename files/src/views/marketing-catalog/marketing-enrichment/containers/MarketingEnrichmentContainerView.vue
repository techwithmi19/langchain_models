<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<entity-details-view-header
					v-if="entity"
					:entity="entity"
					show-refresh-button
					enable-tags
					enable-history
					:loading="loading"
					@refreshEntity="fetch"
					@entityTagsUpdated="fetch"
				/>
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.marketing.WRAPPERS') }}</v-tab>
					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.label.EXTENSIONS') }}</v-tab>

					<v-tab-item>
						<div v-if="entity">
							<div v-if="wrappers && wrappers.length > 0" class="d-flex flex-row align-center pb-2">
								<v-chip-group v-model="selectedWrapper" mandatory active-class="primary--text">
									<template v-for="wrp of wrappers">
										<v-chip :key="wrp.id" label class="mr-2" :value="wrp.id" small>
											<div class="d-flex flex-row align-center">
												<div>
													{{
														$t('app.marketing.WRAPPER_IS', {
															name: wrp.name,
														})
													}}
												</div>
												<entity-management-actions
													:entity="wrp"
													no-edit
													small
													icon-only
													class="ml-2 mb-1"
													button-class=""
													permission-type="MarketingEnrichmentWrapper"
													@deleteManagedEntity="initDeleteWrapper(wrp)"
												/>
											</div>
										</v-chip>
									</template>
								</v-chip-group>

								<entity-creation-button
									permission-type="MarketingEnrichmentWrapper"
									color="primary"
									:parent-entity="entity"
									:parent-entity-change-request-id="entity.changeRequestId"
									allow-add-sub-entity-to-active-parent
									@click="wrapperAddDialog = true"
								>
									<template v-slot:entityCreationButton="{ allowed, buttonDisabled }">
										<v-chip-group column>
											<v-chip
												small
												:color="!allowed || buttonDisabled ? '' : 'primary'"
												label
												class="mr-2"
												:disabled="!allowed || buttonDisabled"
												@click="wrapperAddDialog = true"
											>
												{{ $t('app.label.ADD') }}
												<v-icon right size="20">{{ globalIcons.actions.add }}</v-icon>
											</v-chip>
										</v-chip-group>
									</template>
								</entity-creation-button>
							</div>

							<marketing-enrichment-wrapper-new
								:enrichment-spec-id="entity['mcEnrichmentSpecId']"
								:enrichment-spec-change-request-id="computedSpecChangeRequestId"
								:input-wrapper="computedSelectedWrapper"
								:parent-input-wrapper="computedParentDefaultWrapper"
								:container-id="id"
								@refresh="entitySaved"
							>
							</marketing-enrichment-wrapper-new>
						</div>
						<div v-else>{{ $t('app.label.LOADING') }}</div>
					</v-tab-item>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										v-if="entity"
										details-fields-name="formMarketingEnrichmentContainer"
										entity-repository-name="repoMarketingEnrichmentContainer"
										:input-entity="entity"
										permission-type="MarketingEnrichmentContainer"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.marketing.STATIC_ENRICHMENT_VALUES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<marketing-enrichment-container-static-values
										v-if="entity"
										:container="entity"
										:parent-container="parentContainer"
										:enrichment-spec-id="entity['mcEnrichmentSpecId']"
										:enrichment-spec-change-request-id="changeRequestId"
										@staticValuesSaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.marketing.WRAPPERS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="entity"
										entity-name="Enrichment Container Wrapper"
										entity-short-name="Wrapper"
										:card-wrapper="false"
										entity-type="temporal"
										:parent-entity-id="entity.id"
										:parent-entity-change-request-id="entity.changeRequestId"
										parent-entity-id-key="mcEnrichmentContainerId"
										table-no-padding
										temporal-entity-allow-delete-only-first-version
										fetch-references
										permission-type="MarketingEnrichmentContainerWrapper"
										allow-add-sub-entity-to-active-parent
										@entityCreated="fetch"
										@entitySaved="fetch"
										@entityDeleted="fetch"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel v-if="getLocalizationState">
								<v-expansion-panel-header>
									<span>
										{{ $t('app.label.LOCALIZATION') }}
										<v-icon small>{{ globalIcons.actions.localize }}</v-icon></span
									>
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-localization-form
										:input-entity="entity"
										entity-repository-name="repoMarketingEnrichmentContainer"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<entity-extensions-wrapper
							:input-entity="entity"
							input-entity-repo-name="repoMarketingEnrichmentContainer"
							reference-type="MarketingEnrichmentContainer"
							@extendedParametersUpdated="entitySaved"
							@extendedParametersDeleted="entitySaved"
							@refresh="fetch"
						/>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>

		<entity-dialog
			v-model="wrapperAddDialog"
			:width="800"
			action="create"
			entity-type="MarketingEnrichmentWrapper"
			@close="discardAddWrapperDialogs"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<entity-form
					v-if="wrapperAddDialog"
					permission-type="MarketingEnrichmentWrapper"
					action-override="create"
					:parent-entity-id="id"
					parent-entity-id-key="mcEnrichmentContainerId"
					details-fields-name="formMarketingEnrichmentContainerWrapper"
					entity-repository-name="repoMarketingEnrichmentContainerWrapper"
					@actionDiscardCreateEditEntity="discardAddWrapperDialogs"
					@entityCreated="handleWrapperAdd"
					@entity-updated="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-delete
			:entity-delete-dialog="deleteWrapperDialog"
			:entity="tempWrapper"
			entity-repository-name="repoMarketingEnrichmentContainerWrapper"
			:parent-entity-id="id"
			@entityDeleted="handleWrapperDeleted"
			@entityDeletionCancelled="discardDeleteWrapper"
		/>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';
import EntityList from '@/components/commons/EntityList';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { EventBus } from '@/plugins/event-bus';
import MarketingEnrichmentContainerStaticValues from '@/components/marketing-catalog/MarketingEnrichmentContainerStaticValues';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityManagementActions from '@/components/commons/EntityManagementActions';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import MarketingEnrichmentWrapperNew from '@/components/marketing-catalog/MarketingEnrichmentWrapperNew';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityDelete from '@/components/commons/EntityDelete';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'MarketingEnrichmentContainerView',
	components: {
		EntityDelete,
		EntityDialog,
		EntityCreationButton,
		EntityExtensionsWrapper,
		MarketingEnrichmentWrapperNew,
		EntityManagementActions,
		MarketingEnrichmentContainerStaticValues,
		EntityList,
		EntityForm,
		EntityDetailsViewHeader,
		EntityLocalizationForm,
	},
	mixins: [GlobalTabsMixin, globalFetchMixin, EntitySelectionFetchMode],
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
			entity: null,
			wrappers: [],
			defaultWrapper: null,
			parentDefaultWrapper: null,
			referenceEntity: null,
			selectedWrapper: null,
			loading: false,
			parentContainer: null,
			wrapperAddDialog: false,
			deleteWrapperDialog: false,
			tempWrapper: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedSelectedWrapper() {
			return this.wrappers?.find((el) => {
				return el.id === this.selectedWrapper;
			});
		},
		computedParentDefaultWrapper() {
			return this.parentDefaultWrapper;
		},
		computedSpecChangeRequestId() {
			return this.computedSelectedWrapper?.changeRequestId ?? this.changeRequestId;
		},
		computedNestedFetchMode() {
			if (this.getFetchMode === 'branch') {
				return {
					selectionFetchMode: 'mergedBranch',
					selectionFetchModeId: this.getFetchModeId,
				};
			}
			if (this.getFetchMode === 'cr') {
				return {
					selectionFetchMode: 'mergedChangeRequest',
					selectionFetchModeId: this.getFetchModeId,
				};
			}
			return {
				selectionFetchMode: this.getFetchMode,
				selectionFetchModeId: this.getFetchModeId,
			};
		},
	},
	watch: {
		id() {
			this.fetch();
		},
		changeRequestId() {
			this.fetch();
		},
		getFetchMode() {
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
			this.loading = true;
			this.wrappers = [];
			this.defaultWrapper = null;
			this.parentDefaultWrapper = null;

			RepositoryFactory.get('repoMarketingEnrichmentContainer')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 0) {
						this.entity = response.data[0];
						this.$refs?.specPreview?.fetch();
						this.$store.dispatch('catalog/setContextEntity', {
							value: this.entity,
						});

						this.globalFetchWithParams({
							repositoryName: 'repoMarketingEnrichmentContainerWrapper',
							fetchMode: this.calculateNestedEntitySelectionFetchMode(this.entity)
								.selectionFetchMode,
							fetchId: this.calculateNestedEntitySelectionFetchMode(this.entity)
								.selectionFetchModeId,
							parentId: this.id,
						}).then((wrappersResponse) => {
							EventBus.$emit('refreshMarketingEnrichmentSpecForContainer', this.id);

							for (let wrapper of wrappersResponse.data) {
								if (wrapper.isDefault) {
									this.defaultWrapper = wrapper;
									if (!this.selectedWrapper) {
										this.selectedWrapper = wrapper.id;
									}
								}

								this.wrappers.push(wrapper);
							}

							if (this.entity['parentContainerId']) {
								this.fetchParentContainer(this.entity['parentContainerId']).then((data) => {
									for (let wrapper of data.wrappers) {
										if (wrapper.isDefault) {
											this.parentDefaultWrapper = wrapper;
											break;
										}
									}
									this.loading = false;
								});
							} else {
								this.loading = false;
							}
						});
					}
				});
		},
		fetchParentContainer(containerId) {
			return new Promise((resolve, reject) => {
				this.globalFetchByIdWithParams({
					repositoryName: 'repoMarketingEnrichmentContainer',
					fetchMode: this.computedNestedFetchMode.selectionFetchMode,
					fetchId: this.computedNestedFetchMode.selectionFetchModeId,
					id: containerId,
				})
					.then((response) => {
						if (response.data && response.data[0]) {
							let containerTemp = response.data[0];
							this.parentContainer = response.data[0];
							RepositoryFactory.get('repoMarketingEnrichmentContainerWrapper')
								.getByChangeRequestId({
									changeRequestId: containerTemp.changeRequestId,
									parentId: containerTemp.id,
								})
								.then((wrappersResponse) => {
									resolve({
										container: containerTemp,
										wrappers: wrappersResponse.data,
									});
								});
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
						reject(error);
					});
			});
		},
		initDeleteWrapper(event) {
			this.tempWrapper = cloneDeep(event);
			this.deleteWrapperDialog = true;
		},
		discardDeleteWrapper() {
			this.deleteWrapperDialog = false;
			this.tempWrapper = null;
		},
		handleWrapperDeleted() {
			this.discardDeleteWrapper();
			this.fetch();
		},
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
		discardAddWrapperDialogs() {
			this.wrapperAddDialog = false;
		},
		handleWrapperAdd() {
			this.fetch();
			this.wrapperAddDialog = false;
		},
	},
};
</script>

<style scoped></style>
