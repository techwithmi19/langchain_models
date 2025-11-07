<template>
	<entity-list
		ref="list"
		entity-name="Enrichment Container"
		entity-short-name="Enrichment Container"
		permission-type="MarketingEnrichmentContainer"
		entity-type="temporal"
		temporal-entity-allow-delete-only-first-version
		custom-creation-button
		fetch-references
		:custom-actions="computedCopyAction"
	>
		<template v-slot:customTableCol="{ entity, customHeader }">
			<promise-renderer-with-cache
				v-if="getEntityReferenceFiledId(entity, customHeader)"
				:entity-id="getEntityReferenceFiledId(entity, customHeader)"
				:entity-change-request-id="entity.changeRequestId"
				repository-name="repoEntity"
			>
				<template v-slot:result="{ value }">
					<entity-router-link v-if="value && value['id']" :entity="value" />
					<div v-else>{{ value }}</div>
				</template>
			</promise-renderer-with-cache>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="copyDialog"
				:title="$t('app.marketing.COPY_MARKETING_ENRICHMENT_CONTAINER')"
				@close="discardCopyContainer"
			>
				<div class="pt-3">
					<validation-observer ref="observer">
						<v-form>
							<validation-provider v-slot="{ errors }" name="Name" vid="name" rules="required">
								<v-text-field
									v-model="copyContainerName"
									:label="`${$t('app.label.NAME')}*`"
									filled
									rounded
									dense
									:error-messages="errors"
								/>
							</validation-provider>

							<promise-renderer :prom="computedCopyPromise">
								<template v-slot:result="{ value }">
									<validation-provider
										v-slot="{ errors }"
										name="Reference"
										vid="referenceId"
										rules=""
									>
										<entity-reference-field-autocomplete
											v-if="value && value.data"
											v-model="copyContainerReference"
											:items="value.data"
											:label="`${$t('app.label.REFERENCE')}`"
											:error-messages="errors"
											filled
											rounded
											dense
										/>
									</validation-provider>
								</template>
							</promise-renderer>

							<v-radio-group v-model="containerCopyMode" @change="toggleCopyMode">
								<v-radio :label="$t('app.marketing.DEFAULT_WRAPPER')" value="default" />
								<v-radio disabled :label="$t('app.marketing.ALL_WRAPPERS')" value="all" />
							</v-radio-group>
							<div class="d-flex flex-row">
								<entity-secure-button
									:label="$t('app.label.COPY_ACTION')"
									color="primary"
									permission-type="MarketingEnrichmentContainer"
									class="mr-2"
									:disabled="copyDataLoading"
									@click="handleCopyContainerAction"
								/>
								<cancel-action-button @cancelAction="discardCopyContainer" />
							</div>
						</v-form>
					</validation-observer>
				</div>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import cloneDeep from 'lodash-es/cloneDeep';
import find from 'lodash-es/find';
import get from 'lodash-es/get';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { ValidationObserver, ValidationProvider } from 'vee-validate';

import EntityList from '@/components/commons/EntityList';
import EntityDialog from '@/components/commons/EntityDialog';
import PromiseRenderer from '@/components/commons/utils/PromiseRenderer';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import PromiseRendererWithCache from '@/components/commons/utils/PromiseRendererWithCache';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'MarketingEnrichmentContainerListView',
	components: {
		PromiseRendererWithCache,
		CancelActionButton,
		EntityReferenceFieldAutocomplete,
		EntitySecureButton,
		EntityDialog,
		EntityRouterLink,
		PromiseRenderer,
		EntityList,
		ValidationObserver,
		ValidationProvider,
	},
	mixins: [GlobalTabsMixin],
	data() {
		return {
			referenceEntity: null,
			copyDialog: false,
			containerCopyMode: 'default',
			copyContainer: null,
			copyDefaultWrapper: null,
			copyAllWrapper: null,
			copyDataLoading: false,
			copyContainerName: null,
			copyContainerReference: null,
		};
	},
	computed: {
		computedCopyAction() {
			return [
				{
					type: 'create',
					action: 'create',
					visible: true,
					icon: this.globalIcons.actions.copy,
					disable: true,
					label: this.$t('app.label.COPY_ACTION'),
					disableFunction: (entity) => null,
					actionFunction: (entity) => this.initCopyContainer(entity),
				},
			];
		},
		computedCopyPromise() {
			if (this.copyContainer) {
				if (this.copyContainer.referenceType) {
					let repoName = TypeMetaFactory.getRepoName(this.copyContainer.referenceType);
					if (repoName) {
						return RepositoryFactory.get(repoName).list({
							fetchMode: 'mergedChangeRequest',
							changeRequestId: this.getSelectedChangeRequestId,
						});
					}
				}

				return null;
			} else {
				return null;
			}
		},
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
	},
	methods: {
		getEntityReferenceFiledId(entity, header) {
			let result = get(entity, header.value);
			return result;
		},
		initCopyContainer(container) {
			this.copyContainer = container;
			this.copyDialog = true;
			this.copyDataLoading = true;

			RepositoryFactory.get('repoMarketingEnrichmentContainerWrapper')
				.list({
					parentId: this.copyContainer.id,
					fetchMode: 'mergedChangeRequest',
					changeRequestId: this.getSelectedChangeRequestId,
				})
				.then((response) => {
					// Todo: Assuming only default wrappers are supported
					if (response.data && response.data.length > 0) {
						if (this.containerCopyMode === 'default') {
							this.copyDefaultWrapper = find(response.data, ['isDefault', true]);
						} else {
							this.copyAllWrapper = response.data;
						}
					}
					this.copyDataLoading = false;
				});
		},
		discardCopyContainer() {
			this.copyDialog = false;
			this.containerCopyMode = 'default';
			this.copyContainer = null;
			this.copyDefaultWrapper = null;
			this.copyAllWrapper = null;
			this.copyDataLoading = false;
			this.copyContainerName = null;
			this.copyContainerReference = null;
			this.$refs.observer.reset();
		},
		toggleCopyMode(event) {},
		handleCopyContainerAction() {
			this.$refs.observer.reset();
			this.$refs.observer.validate().then((validationResult) => {
				if (validationResult === true) {
					let tempContainer = this.cloneAndCleanEntity(this.copyContainer);
					delete tempContainer['marketingEnrichmentSpec'];
					tempContainer['name'] = this.copyContainerName;
					tempContainer['displayName'] = this.copyContainerName;
					tempContainer['referenceId'] = this.copyContainerReference
						? this.copyContainerReference
						: null;

					let tempWrappers = [];
					if (this.containerCopyMode === 'default' && this.copyDefaultWrapper) {
						let tempDefaultWrapper = this.cloneAndCleanEntity(this.copyDefaultWrapper);
						tempWrappers.push(tempDefaultWrapper);
					}

					RepositoryFactory.get('repoMarketingEnrichmentContainer')
						.create(tempContainer)
						.then((containerResponse) => {
							let containerId = containerResponse.data.id;
							let promises = [];
							for (let wrapper of tempWrappers) {
								promises.push(
									RepositoryFactory.get('repoMarketingEnrichmentContainerWrapper').create(
										wrapper,
										containerId
									)
								);
							}

							Promise.all(promises)
								.then((_) => {
									this.discardCopyContainer();
									this.handleEntityCreateForGlobalTabs(containerResponse.data);
								})
								.catch((error) => {
									EventBus.$emit('global-error', error);
								});
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						});
				}
			});
		},
		cloneAndCleanEntity(entity) {
			let temp = cloneDeep(entity);
			delete temp['id'];
			delete temp['createdTimestamp'];
			delete temp['version'];
			delete temp['type'];
			delete temp['uniqueId'];
			delete temp['changeRequestId'];

			return temp;
		},
	},
};
</script>

<style scoped>
.button-shadow {
	box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.15) !important;
}
</style>
