<template>
	<v-container fluid>
		<v-row>
			<v-col class="pa-0">
				<v-card class="elevation-1 px-1 py-2">
					<v-row>
						<v-col xl="5" lg="5" md="8" sm="8" cols="8" class="d-flex flex-row align-center">
							<entity-reference-field-autocomplete
								:items="associationTypes"
								:label="$t('app.label.ASSOCIATION_TYPE')"
								:placeholder="$t('app.label.ASSOCIATION_TYPE')"
								filled
								rounded
								hide-details
								single-line
								dense
								class="toggle-aligned-input mx-2"
								@handleEntityReferenceFieldLookup="fetchAssociationTypes"
								@input="selectAssociationType"
							/>
							<v-alert
								v-if="selectedAssociationType === null"
								type="warning"
								colored-border
								border="left"
								dense
								class="inner-card-shadow ml-2 my-0"
							>
								<span class="black--text body-2">
									{{ $t('app.hint.ASSOCIATION_CREATION') }}
								</span>
							</v-alert>
						</v-col>
					</v-row>
				</v-card>
			</v-col>
		</v-row>
		<v-row>
			<v-col class="pl-0" cols="5">
				<v-card class="elevation-1 pa-3">
					<v-data-iterator
						:items="offeringsArray"
						:items-per-page.sync="sourceItemsPerPage"
						:page.sync="sourcePageNumber"
						:server-items-length="sourceTotalItems"
					>
						<template v-slot:header>
							<div class="pb-3">
								<v-text-field
									v-model="sourceSearch"
									:label="`${$t('app.label.SEARCH')} ${$t(
										`app.dynamic.types.full.${selectedTargetType}`
									)}`"
									:append-icon="globalIcons.actions.magnify"
									filled
									rounded
									hide-details
									class="pb-2"
								/>
								<toggle v-model="selectedTargetType" :items="toggleItems" block />
							</div>
						</template>
						<template v-slot:default="{ items }">
							<v-card
								v-for="item of items"
								:key="item.id"
								class="pa-2 mb-1 inner-card-shadow d-flex flex-row align-center justify-space-between"
								:class="
									selectedAssociationsToAdd.includes(item.id) ? 'selected-draggable-item' : ''
								"
								@click="handleSelectAssociationForBulkAdding(item)"
							>
								<entity-router-link :entity="item" />
								<tooltip-button-wrapper
									:disabled="!!selectedAssociationType"
									:message="$t('app.hint.ASSOCIATION_CREATION')"
								>
									<v-btn
										text
										color="pigeon"
										:disabled="!selectedAssociationType"
										@click="createAssociation({ added: [{ element: item }] })"
									>
										{{ $t('app.label.ADD') }}
										<v-icon>{{ globalIcons.joystick.doubleRight }}</v-icon>
									</v-btn>
								</tooltip-button-wrapper>
							</v-card>
						</template>
					</v-data-iterator>
				</v-card>
			</v-col>
			<v-col class="pr-0" cols="7">
				<v-card class="elevation-1 pa-3">
					<v-data-iterator :items="computedAssociations" :search="targetSearch">
						<template v-slot:header>
							<div class="pb-3">
								<v-text-field
									v-model="targetSearch"
									:label="$t('app.label.SEARCH_ASSOCIATION')"
									filled
									rounded
									hide-details
									:append-icon="globalIcons.actions.magnify"
								/>
							</div>
						</template>
						<template v-slot:default="{ items }">
							<v-card v-for="item of items" :key="item.id" class="pa-2 mb-1 inner-card-shadow">
								<v-row>
									<v-col cols="1">
										<v-checkbox class="ma-0 pa-0" @change="toggleSelectAssociation($event, item)" />
									</v-col>
									<v-col>
										<promise-renderer-with-cache
											:entity-id="item.fromId"
											:repository-name="
												item.fromType === 'ProductOffering'
													? 'repoProductOffering'
													: 'repoTangibleProduct'
											"
											:entity-change-request-id="getSelectedChangeRequestId"
										>
											<template v-slot:result="{ value }">
												<entity-router-link :entity="value" />
											</template>
										</promise-renderer-with-cache>
									</v-col>
									<v-col>
										<promise-renderer-with-cache
											:entity-id="item.toId"
											:repository-name="
												item.toType === 'ProductOffering'
													? 'repoProductOffering'
													: 'repoTangibleProduct'
											"
											:entity-change-request-id="getSelectedChangeRequestId"
										>
											<template v-slot:result="{ value }">
												<entity-router-link :entity="value" />
											</template>
										</promise-renderer-with-cache>
									</v-col>
									<v-col>{{ item.toType }}</v-col>
									<v-col>
										<promise-renderer-with-cache
											:entity-id="item.associationTypeId"
											repository-name="repoAssociationType"
											:entity-change-request-id="getSelectedChangeRequestId"
										>
											<template v-slot:result="{ value }">
												{{ value.name }}
												<template v-if="value['isTwoWayAssociation']">
													<v-icon class="mx-1">
														{{ globalIcons.actions.swapHorizontal }}
													</v-icon>
												</template>
												<template v-else>
													<v-icon class="mx-1">
														{{ globalIcons.label.arrowRight }}
													</v-icon>
												</template>
											</template>
										</promise-renderer-with-cache>
									</v-col>
									<v-col cols="1">
										<entity-secure-button
											:icon="globalIcons.actions.delete"
											icon-small
											small
											permission-type="Association"
											action="delete"
											:disabled="deletionLock || !getSelectedChangeRequestId"
											:disabled-message="
												!getSelectedChangeRequestId
													? $t('app.error.NO_SELECTED_CHANGE_REQUEST')
													: ''
											"
											@click="deleteAssociation(item)"
										/>
									</v-col>
								</v-row>
							</v-card>
						</template>
					</v-data-iterator>
					<div style="position: absolute; bottom: 20px; left: 15px">
						<entity-secure-button
							:label="$t('app.label.REMOVE_SELECTED')"
							color="primary"
							permission-type="Association"
							action="delete"
							:disabled="!getSelectedChangeRequestId || selectedAssociations.length < 1"
							:disabled-message="
								getSelectedChangeRequestId
									? $t('app.error.BULK_REMOVAL_MODE_NO_ITEMS')
									: $t('app.error.NO_SELECTED_CHANGE_REQUEST')
							"
							@click="removeSelectedAssociations"
						/>
					</div>
				</v-card>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import isArray from 'lodash-es/isArray';
import cloneDeep from 'lodash-es/cloneDeep';
import PromiseRendererWithCache from '@/components/commons/utils/PromiseRendererWithCache';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import Toggle from '@/components/commons/utils/Toggle';

export default {
	name: 'AssociationReferenceComponent',
	components: {
		Toggle,
		TooltipButtonWrapper,
		EntityReferenceFieldAutocomplete,
		EntitySecureButton,
		PromiseRendererWithCache,
		EntityRouterLink,
	},
	props: {
		entity: {
			type: Object,
		},
		entityType: {
			type: String,
		},
	},
	data() {
		return {
			groupConfig: {
				name: 'dnd',
				pull: false,
				put: true,
			},
			offeringsArray: [],
			tangibleProductsArray: [],
			associationsArray: [],
			selectedAssociationType: null,
			selectedTargetType: 'Product Offering',
			isSearchNotFirst: false,
			sourceItemsPerPage: 10,
			sourcePageNumber: 1,
			sourceTotalItems: 10,
			sourceSearch: null,
			sourceFilter: null,
			targetSearch: null,
			displayAdvancedFilter: false,
			headers: null,
			deletionLock: false,
			selectedAssociations: [],
			subscription: null,
			associationTypes: [],
			selectedAssociationsToAdd: [],
			toggleItems: [
				{
					value: 'Product Offering',
					text: 'Product Offering',
				},
				{
					value: 'Tangible Product',
					text: 'Tangible Product',
				},
			],
		};
	},
	computed: {
		computedAssociations() {
			return this.associationsArray
				? this.associationsArray.filter((el) => {
						if (this.selectedAssociationType) {
							if (el.associationTypeId === this.selectedAssociationType) {
								return true;
							} else {
								return false;
							}
						}

						return true;
				  })
				: [];
		},
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
	},
	watch: {
		sourcePageNumber(newVal) {
			this.fetchReferences();
		},
		sourceItemsPerPage(newVal) {
			this.fetchReferences();
		},
		sourceSearch(newVale) {
			this.fetchReferences();
		},
		sourceFilter(newValue) {
			this.fetchReferences();
		},
		selectedTargetType: {
			handler(newValue) {
				if (this.selectedTargetType === 'Product Offering') {
					this.headers = cloneDeep(
						ConfigurationFactory.get('headersProductOffering', 'ui')['headers']
					);
				} else if (this.selectedTargetType === 'Tangible Product') {
					this.headers = cloneDeep(ConfigurationFactory.get('headersTangibleProduct', 'ui'));
				}
				this.fetchReferences();
			},
			immediate: true,
		},
		getSelectedChangeRequestId: {
			handler() {
				this.fetchReferences();
				this.fetchAssociations();
				this.fetchAssociationTypes();
			},
		},
	},
	created() {
		this.fetch();

		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode' && !this.getSelectedChangeRequestId) {
				this.fetchReferences();
				this.fetchAssociations();
				this.fetchAssociationTypes();
			}
		});
	},
	beforeDestroy() {
		this.subscription();
	},
	methods: {
		fetch() {
			this.fetchAssociations();
			this.fetchAssociationTypes();
		},
		fetchReferences() {
			if (this.selectedTargetType === 'Product Offering') {
				this.fetchProductOfferings();
			} else if (this.selectedTargetType === 'Tangible Product') {
				this.fetchTangibleProducts();
			}
		},
		fetchAssociationTypes() {
			return new Promise((resolve, reject) => {
				RepositoryFactory.get('repoAssociationType')
					.list({
						fetchMode: this.getSelectedChangeRequestId ? 'mergedChangeRequest' : this.getFetchMode,
						changeRequestId: this.getSelectedChangeRequestId ?? this.getFetchModeId,
						branchId: this.getSelectedChangeRequestId ?? this.getFetchModeId,
						parentId: this.entity?.id,
					})
					.then((response) => {
						this.associationTypes = response.data;
						resolve();
					})
					.catch((error) => {
						reject(error);
					});
			});
		},
		fetchAssociations() {
			return new Promise((resolve, reject) => {
				RepositoryFactory.get('repoAssociationEffective')
					.list({
						fetchMode: this.getSelectedChangeRequestId ? 'mergedChangeRequest' : this.getFetchMode,
						changeRequestId: this.getSelectedChangeRequestId ?? this.getFetchModeId,
						branchId: this.getSelectedChangeRequestId ?? this.getFetchModeId,
						parentId: this.entity?.id,
					})
					.then((response) => {
						this.associationsArray = response.data;
						resolve();
					})
					.catch((error) => {
						reject(error);
					});
			});
		},
		fetchProductOfferings() {
			return new Promise((resolve, reject) => {
				RepositoryFactory.get('repoProductOffering')
					.list({
						fetchMode: this.getSelectedChangeRequestId ? 'mergedChangeRequest' : this.getFetchMode,
						changeRequestId: this.getSelectedChangeRequestId ?? this.getFetchModeId,
						branchId: this.getSelectedChangeRequestId ?? this.getFetchModeId,
						limit: this.sourceItemsPerPage !== -1 ? this.sourceItemsPerPage : '',
						offset:
							this.sourceSearch && this.sourceSearch !== '' && !this.isSearchNotFirst
								? 0
								: (this.sourcePageNumber - 1) * this.sourceItemsPerPage,
						search: this.sourceSearch,
						filter: this.sourceFilter,
					})
					.then((response) => {
						this.sourceTotalItems = Number.parseInt(response.headers['x-total-count']);
						this.offeringsArray = response.data;
						if (this.sourceSearch && this.sourceSearch !== '') {
							if (!this.isSearchNotFirst) this.sourcePageNumber = 1;
							this.isSearchNotFirst = true;
						} else this.isSearchNotFirst = false;
						resolve();
					})
					.catch((error) => {
						reject(error);
					});
			});
		},
		fetchTangibleProducts() {
			return new Promise((resolve, reject) => {
				RepositoryFactory.get('repoTangibleProduct')
					.list({
						fetchMode: this.getSelectedChangeRequestId ? 'mergedChangeRequest' : this.getFetchMode,
						changeRequestId: this.getSelectedChangeRequestId ?? this.getFetchModeId,
						branchId: this.getSelectedChangeRequestId ?? this.getFetchModeId,
						limit: this.sourceItemsPerPage !== -1 ? this.sourceItemsPerPage : '',
						offset: (this.sourcePageNumber - 1) * this.sourceItemsPerPage,
						search: this.sourceSearch,
						filter: this.sourceFilter,
					})
					.then((response) => {
						this.sourceTotalItems = Number.parseInt(response.headers['x-total-count']);
						this.offeringsArray = response.data;
						resolve();
					})
					.catch((error) => {
						reject(error);
					});
			});
		},
		selectAssociationType(event) {
			this.selectedAssociationType = event;
		},
		createAssociation(event) {
			if (this.selectedAssociationType !== null && this.selectedAssociationType !== undefined) {
				let promises = [];

				if (isArray(event?.added)) {
					for (let assoc of event.added) {
						let tempAssociation = {
							fromId: this.entity.id,
							fromType: this.entityType,
							toId: assoc.element.id,
							toType: assoc.element.type,
							name: `${this.entity.name} -> ${assoc.element.name}`,
							associationTypeId: this.selectedAssociationType,
						};
						promises.push(RepositoryFactory.get('repoAssociation').create(tempAssociation));
					}
				} else {
					let tempAssociation = {
						fromId: this.entity.id,
						fromType: this.entityType,
						toId: event.added.element.id,
						toType: event.added.element.type,
						name: `${this.entity.name} -> ${event.added.element.name}`,
						associationTypeId: this.selectedAssociationType,
					};
					promises.push(RepositoryFactory.get('repoAssociation').create(tempAssociation));
				}

				Promise.all(promises)
					.then((_) => {
						this.fetchAssociations();
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				EventBus.$emit('global-error', 'Association Type is not selected');
			}
		},
		applyAdvancedFilter(event) {
			if (event && event !== '') {
				this.sourceFilter = event;
			} else {
				this.sourceFilter = null;
			}
		},
		clearAdvancedFilter() {
			this.sourceFilter = null;
		},
		deleteAssociation(association) {
			this.deletionLock = true;

			RepositoryFactory.get('repoAssociation')
				.delete(association.id)
				.then((_) => {
					this.fetchAssociations();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.deletionLock = false;
				});
		},
		toggleSelectAssociation(event, item) {
			if (event) {
				this.selectedAssociations.push(item.id);
			} else {
				this.selectedAssociations = this.selectedAssociations.filter((el) => el !== item.id);
			}
		},
		removeSelectedAssociations() {
			let promises = [];

			for (let assoc of this.selectedAssociations) {
				promises.push(RepositoryFactory.get('repoAssociation').delete(assoc));
			}

			Promise.all(promises)
				.then((_) => {
					this.selectedAssociations = cloneDeep([]);
					this.fetch();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleSelectAssociationForBulkAdding(event) {},
	},
};
</script>

<style scoped>
.selected-draggable-item {
	border: 2px solid #0068ff !important;
}
.ghost-draggable-item {
	border: 2px solid #ffb02e !important;
}

>>> .toggle-aligned-input > .v-input__control > .v-input__slot {
	height: 44px !important;
}
</style>
