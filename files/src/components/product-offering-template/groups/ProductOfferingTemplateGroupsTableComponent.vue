<template>
	<div class="d-flex flex-column pa-2 v-card v-sheet theme--light elevation-1">
		<entity-delete
			v-if="deletedGroup"
			:entity-delete-dialog="deleteDialog"
			:entity="deletedGroup.entity"
			:custom-message="deletedGroup.customMessage"
			@disapprove-deletion="deleteDialog = false"
			@entityDeleteDelegate="deleteTemplateFromGroup"
		/>

		<entity-dialog
			v-model="addDialog"
			details-fields-name="formProductOfferingTemplatesGroupTemplateTab"
			:title="$t('app.label.ADD_TEMPLATE_TO_GROUP')"
			@close="addDialog = false"
		>
			<entity-form
				details-fields-name="formProductOfferingTemplatesGroupTemplateTab"
				permission-type="ProductOfferingTemplatesGroup"
				action-override="create"
				:create-button-name="$t('app.label.ADD')"
				@entityCreationDelegate="addToGroup"
				@actionDiscardCreateEditEntity="addDialog = false"
			>
				<template
					v-slot:custom.group="{
						entity,
						errors,
						label,
						disabled,
						readonly,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						fieldBlur,
					}"
				>
					<entity-reference-field-autocomplete
						v-model="entity['group']"
						:label="label"
						:items="computedExcludedGroups"
						:error-messages="errors"
						:disabled="disabled"
						:readonly="readonly"
						:clearable="false"
						disable-locked
						return-object
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						@handleEntityReferenceFieldLookup="fetchGroups"
						@blur="fieldBlur($event)"
					/>
				</template>
			</entity-form>
		</entity-dialog>
		<entity-data-table
			:entities="templateGroups"
			entity-headers-name="headersProductOfferingTemplatesGroupTemplateTab"
			entity-type="temporal"
			auto-inject-actions
			:search="search"
			disable-router-link
			:plain="false"
			item-no-edit
			:loading="loading"
			@initRemovalOfEntity="initRemovalOfEntity"
			@refreshDataTableData="fetchTemplateGroups"
			@searchInput="search = $event"
		>
			<template v-slot:tableHeader>
				<v-row>
					<v-col class="py-0 d-flex flex-row align-center">
						<entity-creation-button
							entity-type-name="Group"
							:label="$t('app.label.ADD_TEMPLATE_TO_GROUP')"
							permission-type="ProductOfferingTemplatesGroup"
							@create="addToGroupInit"
						/>
					</v-col>
				</v-row>
			</template>
			<template v-slot:custom.templates="{ entity }">
				<div class="d-flex flex-column">
					<div v-for="elem in entity.templates" :key="elem.id" class="py-1">
						<router-link :to="composeEntityRoute(elem)" class="hyperlink">
							{{ elem['name'] }}
						</router-link>
					</div>
				</div>
			</template>
		</entity-data-table>
	</div>
</template>
<script>
import { mapGetters } from 'vuex';
import { EventBus } from '../../../plugins/event-bus';
import { RepositoryFactory } from '../../../utils/repository/RepositoryFactory';
import { globalFetchMixin } from '../../../utils/repository/GlobalFetchFactory';

import EntityForm from '../../commons/EntityForm';
import EntityDelete from '../../commons/EntityDelete';
import EntityDataTable from '../../commons/EntityDataTable';
import EntityDialog from '../../commons/EntityDialog';
import EntityCreationButton from '../../commons/EntityCreationButton';
import EntityReferenceFieldAutocomplete from '../../commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'ProductOfferingTemplateGroupsTableComponent',
	components: {
		EntityForm,
		EntityDelete,
		EntityDataTable,
		EntityDialog,
		EntityCreationButton,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [globalFetchMixin],
	props: {
		templateId: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		groups: [],
		templateGroups: [],
		search: '',
		loading: false,
		addDialog: false,
		deleteDialog: false,
		deletedGroup: null,
	}),
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedExcludedGroups() {
			return this.groups.filter((group) =>
				this.templateGroups.every((templateGroup) => templateGroup.id !== group.id)
			);
		},
	},
	watch: {
		templateId() {
			this.fetchTemplateGroups();
		},
	},
	mounted() {
		this.fetchTemplateGroups();
		this.fetchGroups();
	},
	methods: {
		fetchGroups() {
			RepositoryFactory.get('repoProductOfferingTemplatesGroup')
				.getReferenceList()
				.then((response) => {
					this.groups = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchTemplateGroups() {
			this.loading = true;
			RepositoryFactory.get('repoProductOfferingTemplate')
				.getGroups(this.templateId, this.getFetchMode, this.getFetchModeId)
				.then((response) => {
					this.templateGroups = response.data.map((group) => {
						group.templates = group.productOfferingTemplateIds
							.filter((id) => id !== this.templateId)
							.map((id) => this.getStoreReferenceValue('ProductOfferingTemplate', id));
						return group;
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.loading = false;
				});
		},
		addToGroupInit() {
			this.addDialog = true;
		},
		addToGroup(entity) {
			RepositoryFactory.get('repoProductOfferingTemplatesGroup')
				.get(entity.group.id, this.getSelectedChangeRequestId)
				.then((response) => {
					let group = response.data[0];
					if (group.productOfferingTemplateIds) {
						group.productOfferingTemplateIds.push(this.templateId);
					} else {
						group.productOfferingTemplateIds = [this.templateId];
					}
					RepositoryFactory.get('repoProductOfferingTemplatesGroup')
						.update(group.id, group)
						.then((_) => {
							this.fetchTemplateGroups();
							this.addDialog = false;
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		initRemovalOfEntity(entity) {
			this.deletedGroup = {
				entity: entity,
				customMessage: this.$t('app.notification.DELETE_TEMPLATE_FROM_GROUP', {
					type1: 'Product Offering Template',
					type2: 'Product Offering Templates Group',
					group: entity.name,
					groupId: entity.id,
				}),
			};
			this.deleteDialog = true;
		},
		deleteTemplateFromGroup(entity) {
			let index = entity.productOfferingTemplateIds.findIndex(
				(templateId) => templateId === this.templateId
			);
			entity.productOfferingTemplateIds.splice(index, 1);
			delete entity.templates;
			RepositoryFactory.get('repoProductOfferingTemplatesGroup')
				.update(entity.id, entity)
				.then((_) => {
					this.fetchTemplateGroups();
					this.deletedGroup = null;
					this.deleteDialog = false;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		composeEntityRoute(item) {
			if (item) {
				let route = {
					name: 'product-offering-template',
					query: {
						changeRequestId: item['changeRequestId'],
					},
					params: {
						id: item['id'],
						name: item['name'],
						type: item['type'],
					},
				};
				return route;
			} else {
				return null;
			}
		},
	},
};
</script>
