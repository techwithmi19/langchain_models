<template>
	<div>
		<v-row class="ma-0 layer-bottom-border">
			<v-col class="d-flex flex-row align-center">
				<entity-creation-button
					:permission-type="criteriaType"
					content-class="mr-1"
					@click="handleInitCreate"
				/>
				<v-btn class="mx-1" color="blue-grey darken-1" text small @click="treeExpandCollapse">
					<span v-if="!expandAll">
						{{ $t('app.label.EXPAND') }}
					</span>
					<span v-else>
						{{ $t('app.label.COLLAPSE') }}
					</span>
				</v-btn>
				<v-btn
					class="mx-1"
					color="blue-grey darken-1"
					text
					small
					@click="showVersions = !showVersions"
				>
					<span v-if="showVersions">
						{{ $t('app.label.HIDE_VERSIONS') }}
					</span>
					<span v-else>
						{{ $t('app.label.SHOW_VERSIONS') }}
					</span>
				</v-btn>
				<v-spacer />
				<entity-data-table-search @input="search = $event">
					<template v-slot:search-chips>
						<tooltip-button-wrapper :message="$t('app.label.SHOW_DISABLED')">
							<entity-data-table-search-chip
								:icon="globalIcons.actions.showOutlined"
								:active="showDisabled"
								@click="showDisabled = !showDisabled"
							/>
						</tooltip-button-wrapper>
						<tooltip-button-wrapper :message="$t('app.tooltip.table.REFRESH')">
							<entity-data-table-search-chip :icon="globalIcons.refresh" @click="fetch" />
						</tooltip-button-wrapper>
					</template>
				</entity-data-table-search>
			</v-col>
		</v-row>
		<v-row class="ma-0">
			<v-col class="pa-0">
				<v-treeview ref="tree" :items="tree" open-on-click :search="search" class="taTree">
					<template v-slot:prepend="{ item }">
						<template v-if="item[parentIdKey]">
							<v-icon color="primary">{{ criteriaIcon }}</v-icon>
						</template>
						<template v-else>
							<v-icon color="primary">{{ rootCriteriaIcon }}</v-icon>
						</template>
					</template>

					<template v-slot:label="{ item }">
						<div class="d-flex flex-row align-center taHeader">
							<span class="px-1">
								{{ item.name }}
							</span>
							<entity-id-field :entity-id="item.id" hide-full-id class="ml-2" />
							<v-chip v-if="item.disabled" small dark color="red">
								{{ $t('app.label.DISABLED') }}
							</v-chip>
						</div>
					</template>

					<template v-slot:append="{ item }">
						<div class="d-flex flex-row align-center">
							<versioning-change-request-chips
								v-if="showVersions"
								:entity="item"
								:change-request-id="item.changeRequestId"
								display-change-request
								class="mr-5"
							/>
							<entity-creation-button
								v-if="criteriaType !== 'Brand'"
								:permission-type="criteriaType"
								icon-only
								:icon="globalIcons.actions.add"
								content-class="mr-3"
								color="pigeon"
								@click="handleInitCreateWithParent(item)"
							/>
							<entity-management-actions
								:entity="item"
								show-extended-params
								:permission-type="criteriaType"
								button-class="mr-3"
								temporal-entity-allow-delete-only-first-version
								@editManagedEntity="handleEditManagedEntity"
								@deleteManagedEntity="handleDeleteManagedEntity"
								@openExtendedParams="handleOpenExtendedParams"
							/>
						</div>
					</template>
				</v-treeview>
				<div v-if="!tree || tree.length === 0" class="text-center pigeon--text pb-3 pt-4">
					{{ $t('app.label.NO_DATA') }}
				</div>
			</v-col>
			<v-col v-if="createEditDialog" class="layer-left-border">
				<span>{{ $t('app.label.DETAILS') }}</span>
				<entity-form
					:details-fields-name="computedDetailsFields"
					:action-override="tempAction"
					:input-entity="tempCriteria"
					:entity-repository-name="computedRepositoryName"
					:default-values="criteriaCreationDefaults"
					:permission-type="criteriaType"
					@entityCreated="handleEntityCreated"
					@entitySaved="handleEntitySaved"
					@actionDiscardCreateEditEntity="discard"
				/>
			</v-col>

			<v-col v-if="extendedParamsDialog" class="layer-left-border">
				<div class="pt-2 pb-4 px-2 d-flex flex-row align-center">
					<span>{{ $t('app.label.EXTENDED_PARAMS') }}</span>
					<v-spacer />
					<v-btn icon @click="discard">
						<v-icon size="20">{{ globalIcons.actions.close }}</v-icon>
					</v-btn>
				</div>
				<entity-extensions-management
					:input-entity="tempCriteria"
					:entity-repository-name="computedRepositoryName"
					:card-wrapper="false"
					local-refresh
					@extendedParametersUpdated="handleExtendedParamsChange"
					@extendedParametersDeleted="handleExtendedParamsChange"
				/>
			</v-col>
		</v-row>

		<entity-delete
			v-if="tempCriteria"
			:entity-short-name="computedTitle"
			:entity-delete-dialog="deleteDialog"
			:entity="tempCriteria"
			:entity-repository-name="computedRepositoryName"
			@entityDeleted="handleEntityDeleted"
			@entityDeletionCancelled="discard"
		/>
	</div>
</template>

<script>
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntityIdField from '@/components/commons/EntityIdField';
import EntityManagementActions from '@/components/commons/EntityManagementActions';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import EntityForm from '@/components/commons/EntityForm';
import cloneDeep from 'lodash-es/cloneDeep';
import { TreeManagement } from '@/utils/TreeManagement';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityDelete from '@/components/commons/EntityDelete';
import EntityExtensionsManagement from '@/components/commons/EntityExtensionsManagement';
import EntityDataTableSearch from '@/components/commons/EntityDataTableSearch';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';

export default {
	name: 'EligibilityCriteriaTreeComponent',
	components: {
		TooltipButtonWrapper,
		EntityDataTableSearchChip,
		EntityDataTableSearch,
		EntityExtensionsManagement,
		EntityDelete,
		EntityCreationButton,
		EntityForm,
		VersioningChangeRequestChips,
		EntityManagementActions,
		EntityIdField,
	},
	mixins: [globalFetchMixin],
	props: {
		criteriaType: {
			type: String,
		},
		parentIdKey: {
			type: String,
		},
		rootCriteriaIcon: {
			type: String,
		},
		criteriaIcon: {
			type: String,
		},
	},
	data() {
		return {
			tree: [],
			createEditDialog: false,
			deleteDialog: false,
			extendedParamsDialog: false,
			tempAction: 'create',
			tempCriteria: null,
			showVersions: false,
			expandAll: false,
			search: null,
			criteriaCreationDefaults: null,
			showDisabled: false,
		};
	},
	computed: {
		computedTitle() {
			return this.$t(`app.dynamic.types.full.${this.criteriaType}`);
		},
		computedRepositoryName() {
			return TypeMetaFactory.getRepoName(this.criteriaType);
		},
		computedDetailsFields() {
			return TypeMetaFactory.getFormConfigName(this.criteriaType);
		},
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedFetchMode() {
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
		showDisabled() {
			this.fetch();
		},
		computedFetchMode() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.globalFetch(
				TypeMetaFactory.getRepoName(this.criteriaType),
				this.computedFetchMode.selectionFetchMode,
				this.computedFetchMode.selectionFetchModeId,
				null,
				null,
				this.showDisabled ? '' : 'disabled==false'
			)
				.then((response) => {
					this.tree = cloneDeep(this.createDataTree(response.data, this.parentIdKey));
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		createDataTree(dataset, parentIdKey) {
			const hashTable = Object.create(null);
			dataset.forEach((aData) => (hashTable[aData.id] = { ...aData, children: [] }));
			const dataTree = [];
			dataset.forEach((aData) => {
				if (aData[parentIdKey]) hashTable[aData[parentIdKey]].children.push(hashTable[aData.id]);
				else dataTree.push(hashTable[aData.id]);
			});
			return dataTree;
		},
		handleEditManagedEntity(item) {
			this.tempAction = 'edit';
			this.tempCriteria = item;
			this.createEditDialog = true;
		},
		handleEntitySaved(event) {
			if (this.tempCriteria[this.parentIdKey] !== event[this.parentIdKey]) {
				// Do move
				this.fetch();
				this.discard();
			} else {
				TreeManagement.updateNode(this.tree, event);
				this.discard();
			}
		},
		handleInitCreate() {
			this.tempAction = 'create';
			this.createEditDialog = true;
		},
		handleInitCreateWithParent(parent) {
			this.discard();
			this.$nextTick(() => {
				this.criteriaCreationDefaults = cloneDeep({
					[this.parentIdKey]: parent.id,
				});
				this.tempAction = 'create';
				this.createEditDialog = true;
			});
		},
		handleEntityCreated(event) {
			this.discard();
			TreeManagement.addNode(this.tree, event, this.parentIdKey);
		},
		handleDeleteManagedEntity(event) {
			this.tempCriteria = event;
			this.deleteDialog = true;
		},
		handleEntityDeleted() {
			this.tree = TreeManagement.deleteNode(this.tree, this.tempCriteria);
			this.discard();
		},
		handleOpenExtendedParams(event) {
			this.tempCriteria = event;
			this.extendedParamsDialog = true;
		},
		discard() {
			this.createEditDialog = false;
			this.deleteDialog = false;
			this.extendedParamsDialog = false;
			this.tempAction = 'create';
			this.tempCriteria = null;
			this.criteriaCreationDefaults = null;
		},
		treeExpandCollapse() {
			this.expandAll = !this.expandAll;
			this.$refs.tree.updateAll(this.expandAll);
		},
		treeSearchItem(event) {
			this.search = event;
		},
		handleExtendedParamsChange(event) {
			this.tempCriteria = event;
		},
	},
};
</script>

<style scoped></style>
