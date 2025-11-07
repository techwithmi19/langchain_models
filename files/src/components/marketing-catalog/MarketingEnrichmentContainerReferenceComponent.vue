<template>
	<div v-if="container">
		<div class="pb-2">
			<v-chip-group mandatory>
				<template v-for="wrp of container.wrappers">
					<v-chip
						:key="wrp.id"
						:class="page === 0 && selectedWrapper.id === wrp.id ? 'primary--text' : ''"
						label
						class="mr-2"
						small
						@click="handleSelectWrapper(wrp)"
					>
						{{
							$t('app.marketing.WRAPPER_IS', {
								name: wrp.name,
							})
						}}
					</v-chip>
				</template>
				<v-chip label :class="page === 1 ? 'primary--text' : ''" small @click="page = 1">
					{{ $t('app.marketing.STATIC_ENRICHMENT_VALUES') }}
				</v-chip>
				<v-chip label :class="page === 2 ? 'primary--text' : ''" small @click="page = 2">
					{{ $t('app.label.DETAILS') }}
				</v-chip>
			</v-chip-group>
		</div>

		<div :class="page === 0 ? '' : 'd-none'">
			<marketing-enrichment-wrapper-new
				v-if="container"
				:container-id="container.id"
				:enrichment-spec-id="container['mcEnrichmentSpecId']"
				:enrichment-spec-change-request-id="container.changeRequestId"
				:input-wrapper="selectedWrapper"
				:parent-input-wrapper="parentContainer ? parentContainer.defaultWrapper : null"
				@refresh="entityUpdated"
			/>
		</div>

		<div :class="page === 1 ? '' : 'd-none'">
			<v-expansion-panels multiple mandatory>
				<v-expansion-panel>
					<v-expansion-panel-header>
						{{ $t('app.marketing.STATIC_ENRICHMENT_VALUES') }}
					</v-expansion-panel-header>
					<v-expansion-panel-content>
						<marketing-enrichment-container-static-values
							v-if="container"
							:container="container"
							:parent-container="parentContainer"
							:enrichment-spec-id="container['mcEnrichmentSpecId']"
							:enrichment-spec-change-request-id="container.changeRequestId"
						/>
					</v-expansion-panel-content>
				</v-expansion-panel>
			</v-expansion-panels>
		</div>

		<div :class="page === 2 ? '' : 'd-none'">
			<v-expansion-panels v-model="panels" multiple>
				<v-expansion-panel>
					<v-expansion-panel-header>
						{{ $t('app.marketing.CONTAINER_DETAILS') }}
					</v-expansion-panel-header>
					<v-expansion-panel-content>
						<entity-form
							v-if="container"
							details-fields-name="formMarketingEnrichmentContainer"
							entity-repository-name="repoMarketingEnrichmentContainer"
							permission-type="MarketingEnrichmentContainer"
							:input-entity="container"
							@entitySaved="entityUpdated"
						/>
					</v-expansion-panel-content>
				</v-expansion-panel>

				<v-expansion-panel>
					<v-expansion-panel-header>
						{{ $t('app.marketing.WRAPPERS') }}
					</v-expansion-panel-header>
					<v-expansion-panel-content>
						<entity-list
							v-if="container"
							entity-name="Enrichment Container Wrapper"
							entity-short-name="Wrapper"
							:card-wrapper="false"
							:parent-entity-id="container.id"
							:parent-entity-change-request-id="container.changeRequestId"
							parent-entity-id-key="mcEnrichmentContainerId"
							table-no-padding
							permission-type="MarketingEnrichmentContainerWrapper"
							allow-add-sub-entity-to-active-parent
							@entityCreated="fetch"
							@entitySaved="fetch"
							@entityDeleted="fetch"
						/>
					</v-expansion-panel-content>
				</v-expansion-panel>
			</v-expansion-panels>
		</div>
	</div>
	<div v-else class="pt-6">
		<v-card class="elevation-1">
			<div class="d-flex flex-row align-center justify-space-between pa-3">
				<div></div>
				<div>
					<entity-creation-button
						permission-type="MarketingEnrichmentContainer"
						@create="initCreateMarketingEnrichmentContainer"
					/>
				</div>
			</div>
		</v-card>
		<div class="d-flex flex-row justify-center" style="padding: 200px 0px">
			<div
				class="text-h2 periwinkle--text text--lighten-3"
				style="cursor: pointer"
				@click="initCreateMarketingEnrichmentContainer"
			>
				{{ $t('app.marketing.CREATE_ME_CONTAINER') }}
			</div>
		</div>

		<entity-dialog
			v-model="createMarketingEnrichmentContainerDialog"
			title="Create Marketing Enrichment Container"
			@close="discardCreateMarketingEnrichmentContainer"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<entity-form
					v-if="createMarketingEnrichmentContainerDialog"
					details-fields-name="formMarketingEnrichmentContainer"
					entity-repository-name="repoMarketingEnrichmentContainer"
					action-override="create"
					:default-values="{
						referenceId: referenceId,
						referenceType: referenceType,
					}"
					:highlighted-fields="highlights"
					permission-type="MarketingEnrichmentContainer"
					@entityCreated="marketingEnrichmentContainerCreated"
					@actionDiscardCreateEditEntity="discardCreateMarketingEnrichmentContainer"
					@entity-updated="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import EntityForm from '@/components/commons/EntityForm';
import EntityList from '@/components/commons/EntityList';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import MarketingEnrichmentContainerStaticValues from '@/components/marketing-catalog/MarketingEnrichmentContainerStaticValues';
import MarketingEnrichmentWrapperNew from '@/components/marketing-catalog/MarketingEnrichmentWrapperNew';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'MarketingEnrichmentContainerReferenceComponent',
	components: {
		MarketingEnrichmentWrapperNew,
		EntityCreationButton,
		EntityDialog,
		EntityList,
		EntityForm,
		MarketingEnrichmentContainerStaticValues,
	},
	mixins: [globalFetchMixin],
	props: {
		referenceId: {
			type: String,
		},
		referenceChangeRequestId: {
			type: String,
		},
		referenceType: {
			type: String,
		},
		referenceName: {
			type: String,
		},
		parentReferenceId: {
			type: String,
		},
		parentReferenceType: {
			type: String,
		},
	},
	data() {
		return {
			panels: [0, 1],
			container: null,
			parentContainer: null,
			page: 0,
			createMarketingEnrichmentContainerDialog: false,
			highlights: {
				mcEnrichmentSpecId: {
					class: 'yellow lighten-4',
				},
				availableFrom: {
					class: 'yellow lighten-4',
				},
			},
			wrappers: [],
			selectedWrapper: null,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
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
		getFetchMode(newValue) {
			this.fetch();
		},
		getFetchModeId(newValue) {
			this.fetch();
		},
	},
	deactivated() {
		this.createMarketingEnrichmentContainerDialog = false;
	},
	mounted() {
		this.selectedWrapper = null;
		this.fetch();
	},
	methods: {
		fetch() {
			this.fetchContainerByReferenceOrId(this.referenceId).then((result) => {
				this.container = result?.container || null;
				if (!this.selectedWrapper) {
					this.selectedWrapper = result?.defaultWrapper ? cloneDeep(result.defaultWrapper) : null;
				}

				if (this.container?.['parentContainerId']) {
					this.fetchContainerByReferenceOrId(this.container['parentContainerId'], true).then(
						(parentResult) => {
							this.parentContainer = parentResult?.container || null;
						}
					);
				}
			});
		},
		fetchContainerByReferenceOrId(id, isFetchParent) {
			return new Promise((resolve, reject) => {
				let prom;
				if (!isFetchParent) {
					prom = RepositoryFactory.get('repoMarketingEnrichmentContainer').getByReferenceId(
						id,
						this.getFetchMode,
						this.getFetchModeId
					);
				} else {
					prom = this.globalFetchByIdWithParams({
						repositoryName: 'repoMarketingEnrichmentContainer',
						fetchMode: isFetchParent
							? this.computedNestedFetchMode.selectionFetchMode
							: this.getFetchMode,
						fetchId: isFetchParent
							? this.computedNestedFetchMode.selectionFetchModeId
							: this.getFetchModeId,
						id: id,
					});
				}
				prom
					.then((response) => {
						if (response.data && response.data.length > 0) {
							let containerTemp = response.data?.find((el) => {
								let currentTimestamp = this.$moment().unix();
								let availableFrom = this.$moment(el.availableFrom).unix();
								if (el.availableTo) {
									let availableTo = this.$moment(el.availableTo).unix();
									if (availableFrom <= currentTimestamp && availableTo >= currentTimestamp) {
										return true;
									}
								} else {
									if (availableFrom <= currentTimestamp) {
										return true;
									}
								}

								return false;
							});
							RepositoryFactory.get('repoMarketingEnrichmentContainerWrapper')
								.list({
									changeRequestId: this.getFetchModeId,
									branchId: this.getFetchModeId,
									fetchMode: isFetchParent
										? this.computedNestedFetchMode.selectionFetchMode
										: this.getFetchMode,
									parentId: containerTemp.id,
								})
								.then((wrappersResponse) => {
									let defaultWrapper = null;
									if (wrappersResponse.data && wrappersResponse.data.length > 0) {
										containerTemp['wrappers'] = wrappersResponse.data;

										for (let wrapper of wrappersResponse.data) {
											if (wrapper.isDefault) {
												containerTemp['defaultWrapper'] = wrapper;
												defaultWrapper = wrapper;
												break;
											}
										}
									}

									resolve({
										container: containerTemp,
										wrappers: wrappersResponse.data,
										defaultWrapper: defaultWrapper,
									});
								})
								.catch((error) => {
									reject(error);
								});
						}
					})
					.catch((error) => {
						reject(error);
					});
			});
		},
		initCreateMarketingEnrichmentContainer() {
			this.createMarketingEnrichmentContainerDialog = true;
		},
		discardCreateMarketingEnrichmentContainer() {
			this.createMarketingEnrichmentContainerDialog = false;
		},
		marketingEnrichmentContainerCreated(event) {
			this.$emit('me-entity-updated', event);

			this.fetch();
			this.discardCreateMarketingEnrichmentContainer();
		},
		entityUpdated(event) {
			this.$emit('me-entity-updated', event);
			this.fetch();
		},
		handleSelectWrapper(wrapper) {
			if (this.page !== 0) {
				this.page = 0;
			}
			this.selectedWrapper = cloneDeep(wrapper);
		},
	},
};
</script>

<style scoped></style>
