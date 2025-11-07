<template>
	<div
		:elevation="elevation !== null ? elevation : 1"
		:class="internalCardWrapper ? 'pa-2 v-card v-sheet theme--light elevation-1' : ''"
		class="d-flex flex-column"
	>
		<!--			<div v-if="showTitle" class="py-3 px-2 body-1">{{ `${entityName}s` }}</div>-->
		<entity-data-table
			ref="table"
			:entities="entityCollection"
			:permission-type="permissionType"
			:entity-headers-name="internalHeadersConfigName"
			:entity-type="entityType"
			:auto-inject-actions="autoInjectActions"
			:auto-inject-common-fields="graphQlQueryOptions ? false : true"
			:search="search"
			:disable-search="disableSearch"
			:search-delay="computedSearchDelay"
			:disable-router-link="disableRouterLink"
			:plain="false"
			:item-no-edit="itemNoEdit"
			:hide-modify-actions="hideModifyActions"
			:show-print-action="showPrintAction"
			:total="total"
			:item-no-delete="itemNoDelete"
			:non-version-actions="nonVersionActions"
			:sorted-by="sortedBy"
			:sorted-desc="sortedDesc"
			:tab-restriction="tabRestriction"
			:no-padding="tableNoPadding"
			:print-permission="printPermission"
			:all-items-expanded="allItemsExpanded"
			:custom-table="customTable"
			:loading="computedLoading"
			:temporal-entity-allow-delete-only-first-version="temporalEntityAllowDeleteOnlyFirstVersion"
			:entity-headers-override="graphQlQueryOptions ? combinedDataTableFieldsForGraphQlQuery : null"
			:server-items-length="serverItemsLength"
			:default-items-per-page="limit"
			:external-pagination="options.externalPagination"
			:non-lined="nonLined"
			:is-text-truncate="isTextTruncate"
			:hide-refresh-button="hideRefreshButton"
			:hide-search-row="hideSearchRow"
			:non-lined-colored="nonLinedColored"
			:custom-actions="customActions"
			:custom-fuse-options="customFuseSearchOptions"
			:table-config-key="graphQlQueryOptions ? internalListConfigName : internalHeadersConfigName"
			:show-select="computedShowSelect"
			:single-select="singleSelect"
			:enable-multi-editing="computedBulkOperationsEnabled"
			:custom-disable-rules="customDisableTableRules"
			:fetch-references="fetchReferences"
			:page="page"
			:render-as-expandable-list="internalRenderAsExpandableList"
			:render-as-expandable-list-no-expand="renderAsExpandableListNoExpand"
			:custom-item-filter-function="customDataTableItemFilterFunction"
			:show-expand="showExpand"
			:selected-items="selectedItems"
			:multiple-value-filters="multipleValueFilters"
			:hide-pagination="hidePagination"
			:groupValuesHeaderName="groupValuesHeaderName"
			:layout-fixed="layoutFixed"
			:sub-items-headers="subItemsHeaders"
			:dynamicHideHeaderConfiguration="dynamicHideHeaderConfiguration"
			:show-sum-in-footer="showSumInFooter"
			:footer-sum-label="footerSumLabel"
			:sum-value="sumValue"
			:hide-column-filtering="hideColumnFiltering"
			:short-fall-charge="shortFallCharge"
			:disable-edit="disableEdit"
			:hideIf="hideIf"
			@initEditingOfEntity="initEditingOfEntity"
			@initRemovalOfEntity="initRemovalOfEntity"
			@initLocalizationOfEntity="initLocalizationOfEntity"
			@refreshDataTableData="refreshDataTableData"
			@entityDataTableOptionsChange="entityDataTableOptionsChanged"
			@openExtendedParams="openExtendedParamsDialog"
			@printDataTableItem="printDataTableItem"
			@entityDataTableRowSelected="entityDataTableRowSelectedHandler"
			@flushItemInlineEditChanges="handleFlushItemInlineEditChanges"
			@dataTableToggleBulkEditing="toggleBulkEditing"
			@loadMore="handleLoadMore"
			@searchInput="handleSearchUpdate"
			@initRollbackOfEntity="initRollbackOfEntity"
		>
			<template v-slot:tableHeader>
				<slot name="customTableHeader">
					<v-row>
						<v-col class="py-0 d-flex flex-row align-center">
							<slot name="customCreationHeader">
								<slot name="tableTitle"></slot>

								<!--								:enable-additional-menu="enableDraftTabs && !hideCreationButton"-->
								<!--								:enable-create-in-new-sub-tab="enableDraftTabs && !hideCreationButton"-->
								<!--								@createInNewSubTab="createInNewSubTab"-->
								<entity-creation-button
									v-if="!hideCreationButton"
									:actions-no-disable="actionsNoDisable"
									:allow-add-sub-entity-to-active-parent="allowAddSubEntityToActiveParent"
									:parent-entity-change-request-id="parentEntityChangeRequestId"
									:parent-entity="parentEntity"
									:permission-type="permissionType"
									:entity-type-name="entityTypeName"
									:button-name="createButtonName"
									:is-check-parent-lock="temporalEntityCheckParentLockOnCreate"
									@create="createNewEntity"
								>
									<template
										v-if="customCreationButton"
										v-slot:entityCreationButton="{ buttonDisabled, allowed, label }"
									>
										<slot
											name="entityCreationButton"
											:buttonDisabled="buttonDisabled"
											:allowed="allowed"
											:label="label"
											:buttonLabel="label"
										>
										</slot>
									</template>
								</entity-creation-button>

								<slot name="entityCreationButtonAppend" :permissionType="permissionType"></slot>
							</slot>

							<entity-secure-button
								v-if="computedBulkEditEnabled && computedShowSelect"
								color="primary"
								:label="$t('app.label.BULK_EDIT')"
								:permission-type="permissionType"
								:disabled="bulkEditingEntityCollection.length < 1"
								:disabled-message="$t('app.error.BULK_EDITING_MODE_NO_ITEMS')"
								action="update"
								content-class="ml-2"
								@click="initBulkEditing"
							/>

							<entity-secure-button
								v-if="computedBulkRemoveEnabled && computedShowSelect"
								color="primary"
								:label="$t('app.label.BULK_REMOVE')"
								:permission-type="permissionType"
								:disabled="bulkEditingEntityCollection.length < 1"
								:disabled-message="$t('app.error.BULK_REMOVAL_MODE_NO_ITEMS')"
								action="update"
								content-class="ml-2"
								@click="initBulkRemoval"
							/>

							<template v-if="enableCustomBulkOperations">
								<slot
									name="customBulkOperations"
									:bulk-editing-entity-collection="bulkEditingEntityCollection"
								></slot>
							</template>
						</v-col>
					</v-row>
				</slot>
			</template>

			<template v-slot:search-prepend>
				<slot name="searchPrepend"></slot>
			</template>

			<template v-slot:search-chips-prepend="{ headers }">
				<slot name="tableHeaderActionsPrepend"> </slot>

				<template v-if="enableAdvancedFilters && advancedFiltersArePresent">
					<tooltip-button-wrapper :message="$t('app.tooltip.table.FILTER_ACTION')">
						<v-badge
							:value="advancedFilterIsApplied"
							overlap
							color="accent"
							dot
							offset-x="17"
							offset-y="12"
						>
							<entity-data-table-search-chip
								:icon="globalIcons.actions.filter"
								:active="advancedFilterIsApplied"
								@click="handleToggleAdvancedFilter(headers)"
							/>
						</v-badge>
					</tooltip-button-wrapper>
				</template>

				<template v-if="renderAsExpandableList && renderAsExpandableListShowToggle">
					<tooltip-button-wrapper :message="$t('app.tooltip.table.SWITCH_TABLE_LIST_VIEW')">
						<entity-data-table-search-chip
							:icon="
								internalRenderAsExpandableList ? globalIcons.table.table : globalIcons.table.list
							"
							@click="internalRenderAsExpandableList = !internalRenderAsExpandableList"
						/>
					</tooltip-button-wrapper>
				</template>

				<slot name="tableHeaderActionsAppend"> </slot>
			</template>

			<template v-slot:search-append>
				<slot name="searchAppend"></slot>
			</template>

			<template v-slot:headerBottomAppend>
				<slot
					name="entityListHeaderBottomAppend"
					:entities="entityCollection"
					:entitiesTotalCount="entityCollectionTotalCount"
				></slot>
			</template>

			<template v-slot:entityManagementActionsPrepend="{ entity }">
				<slot name="entityManagementActionsPrepend" :entity="entity"></slot>
			</template>

			<template v-slot:entityManagementActionsAppend="{ entity }">
				<slot name="entityManagementActionsAppend" :entity="entity"></slot>
			</template>

			<template v-slot:custom="{ entity, customHeader, customHeaders }">
				<slot
					name="customTableCol"
					:entity="entity"
					:customHeader="customHeader"
					:customHeaders="customHeaders"
				></slot>
			</template>

			<template v-slot:customTable="{ entity, customHeader, customHeaders, index }">
				<slot
					name="customTable"
					:entity="entity"
					:index="index"
					:customHeader="customHeader"
					:customHeaders="customHeaders"
				></slot>
			</template>

			<template v-slot:expanded-entity="{ entity, headers }">
				<v-card elevation="1" color="white" class="white pa-3">
					<slot name="customPanelContent" :entity="entity" :headers="headers"></slot>
				</v-card>
			</template>

			<template v-slot:customPanel="{ entity, headers }">
				<slot name="customPanel" :entity="entity" :headers="headers"></slot>
			</template>

			<template v-slot:customPanelHeader="{ entity, headers }">
				<slot name="customPanelHeader" :entity="entity" :headers="headers"></slot>
			</template>

			<template v-slot:customPanelContent="{ entity, headers }">
				<slot name="customPanelContent" :entity="entity" :headers="headers"></slot>
			</template>

			<template v-slot:customPanelHeaderTitle="{ entity, headers }">
				<slot name="customPanelHeaderTitle" :entity="entity" :headers="headers"></slot>
			</template>

			<template v-slot:customPanelHeaderDetailsAnchor="{ entity, headers }">
				<slot name="customPanelHeaderDetailsAnchor" :entity="entity" :headers="headers"></slot>
			</template>

			<template v-slot:customPanelHeaderDetails="{ entity, headers }">
				<slot name="customPanelHeaderDetails" :entity="entity" :headers="headers"></slot>
			</template>

			<template v-slot:customPanelHeaderAdditionalDetailsAnchor="{ entity, headers }">
				<slot
					name="customPanelHeaderAdditionalDetailsAnchor"
					:entity="entity"
					:headers="headers"
				></slot>
			</template>

			<template v-slot:customPanelHeaderAdditionalDetails="{ entity, headers }">
				<slot name="customPanelHeaderAdditionalDetails" :entity="entity" :headers="headers"></slot>
			</template>

			<template v-slot:customPanelHeaderActions="{ entity, headers }">
				<slot name="customPanelHeaderActions" :entity="entity" :headers="headers"></slot>
			</template>
		</entity-data-table>

		<user-interface-debug>
			<!-- eslint-disable-next-line -->
			<div>Table config: {{ internalHeadersConfigName }}</div>
			<!-- eslint-disable-next-line -->
			<div>Graph QL table config: {{ internalListConfigName }}</div>
			<!-- eslint-disable-next-line -->
			<div>List options:</div>
			<code>
				{{ options }}
			</code>
		</user-interface-debug>

		<entity-dialog
			v-if="(!itemNoEdit || !itemNoCreate) && (!delegateCreation || !delegateModification)"
			v-model="dialog"
			:entity-type="permissionType"
			:action="actionOverride"
			:action-title-localization-key="createDialogTitleLocalizationKey"
			:details-fields-name="internalFormConfigName"
			:width-override="dialogMaxWidth"
			@close="discardEntityDetailsDialog"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<slot
					name="entity-form"
					:formEntity="tempEntity"
					:action="actionOverride"
					:parentEntityId="parentEntityId"
					:parentEntityIdKey="parentEntityIdKey"
					:destroyForm="destroyCreateEditForm"
					:permissionType="permissionType"
					:entityRepositoryName="internalRepoName"
					:entityCreated="entityCreated"
					:discardEntityDetailsDialog="discardEntityDetailsDialog"
					:requestClosureConfirmation="requestClosureConfirmation"
				>
					<entity-form
						v-if="dialog"
						ref="mainForm"
						:details-fields-name="internalFormConfigName"
						:entity-repository-name="internalRepoName"
						:action-override="actionOverride"
						:input-entity="tempEntity"
						:parent-entity-id="parentEntityId"
						:parent-entity-id-key="parentEntityIdKey"
						:small-buttons="smallButtons"
						:actions-no-disable="actionsNoDisable"
						:default-values="defaultValues"
						:allow-reference-creation="true"
						:create-button-name="createButtonFormName"
						:permission-type="permissionType"
						:dynamic-disabled-config="dynamicDisabledConfig"
						:dynamic-hide-config="dynamicHideConfig"
						:entity-id-key="entityIdKey"
						:validate-entity-creation="validateEntityCreation"
						:validate-entity-update="validateEntityUpdate"
						:dynamic-disable-function="dynamicDisableFunction"
						:dynamic-nullify-function="dynamicNullifyFunction"
						:dynamic-disable-and-nullify-config="dynamicDisableAndNullifyConfig"
						:dynamic-hide-and-nullify-config="dynamicHideAndNullifyConfig"
						@entityCreated="entityCreated"
						@entityCreationDelegate="entityCreationDelegate"
						@actionCreateEntityError="actionCreateEntityError"
						@entitySaved="entitySaved"
						@entitySavingDelegate="entitySavingDelegate"
						@actionDiscardCreateEditEntity="discardEntityDetailsDialog"
						@actionSaveEntityError="actionSaveEntityError"
						@create-reference-entity="triggerCreateReferenceEntity"
						@entity-updated="requestClosureConfirmation(true)"
					>
						<template v-slot:pre-controls="{ entity, action }">
							<slot name="form-pre-controls" :entity="entity" :action="action"></slot>
						</template>

						<template v-slot:entityFormPrepend>
							<slot name="entityFormPrepend"></slot>
						</template>
					</entity-form>
				</slot>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="entityLocalizationDialog"
			:width="700"
			:title="$t('app.label.LOCALIZATION')"
			content-class="px-5 py-3"
			@close="entityLocalizationDialog = false"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<entity-localization-form
					v-if="tempLocalizationEntity"
					:input-entity="tempLocalizationEntity"
					:entity-repository-name="internalRepoName"
					:parent-entity-id="parentEntityId"
					action-override="edit"
					@actionDiscardCreateEditLocalizationEntity="handleDiscardLocalization"
					@entityLocalizationSaved="handleSaveLocalization"
					@entity-localization-updated="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="extendedParamsDialog"
			:title="$t('app.label.EXTENDED_PARAMS')"
			:width="900"
			@close="closeExtendedParamsDialog"
		>
			<entity-extensions-management
				v-if="extendedParamsEntity"
				:input-entity="extendedParamsEntity"
				:entity-repository-name="internalRepoName"
				:card-wrapper="false"
				local-refresh
				:forward-in-new-cr="false"
				:parent-id="parentEntityId"
				@extendedParametersUpdated="extendedParamsChanged"
				@extendedParametersDeleted="extendedParamsChanged"
			/>
		</entity-dialog>

		<entity-delete
			v-if="!itemNoDelete && !delegateRemoval"
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			:entity-short-name="internalShortName"
			:custom-message="deleteCustomMessage"
			:entity-repository-name="internalRepoName"
			:parent-entity-id="parentEntityId"
			:card-wrapper="false"
			:show-title="false"
			@disapprove-deletion="discardRemovalOfEntity"
			@entityDeleted="entityDeleted"
			@entityDeleteDelegate="entityDeleteDelegate"
		>
			<template v-slot:entityDeleteMessageAppend>
				<slot name="entityDeleteMessageAppend"></slot>
			</template>
		</entity-delete>

		<entity-dialog
			v-if="!itemNoEdit && !delegateModification"
			v-model="bulkEditingDialog"
			:title="$t('app.label.BULK_EDITOR')"
			@close="discardBulkEditing"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<entity-list-bulk-editor
					v-if="bulkEditingDialog"
					:entities="bulkEditingEntityCollection"
					:entity-form-config-name="internalFormConfigName"
					:entity-repository-name="internalRepoName"
					:permission-type="permissionType"
					:parent-entity-id="parentEntityId"
					:parent-entity-id-key="parentEntityIdKey"
					:parent-entity-change-request-id="parentEntityChangeRequestId"
					@closeBulkEditingMode="discardBulkEditing"
					@updateBulkEditingMode="fetch"
					@bulk-edit-updated="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="bulkRemovalDialog"
			:title="$t('app.label.BULK_REMOVAL')"
			@close="discardBulkRemoval"
		>
			<entity-list-bulk-removal
				v-if="bulkRemovalDialog"
				:entities="bulkEditingEntityCollection"
				:permission-type="permissionType"
				:entity-repository-name="internalRepoName"
				:parent-entity-id="parentEntityId"
				:parent-entity-id-key="parentEntityIdKey"
				:parent-entity-change-request-id="parentEntityChangeRequestId"
				@updateBulkRemovalMode="handleBulkRemoval"
				@closeBulkRemovalMode="discardBulkRemoval"
			/>
		</entity-dialog>

		<slot name="entityListAppend"></slot>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { i18n } from '@/plugins/vuetify';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntityDataTable from './EntityDataTable';
import EntityCreationButton from './EntityCreationButton';
import EntityForm from './EntityForm';
import { EventBus } from '@/plugins/event-bus';
import EntityLocalizationForm from './EntityLocalizationForm';
import EntityDelete from './EntityDelete';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { prepareGraphQLQuery } from '@/utils/graphql/GraphQLQueryGeneration';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import { PIM_GRAPHQL_API } from '@/plugins/axios';
import EntityExtensionsManagement from './EntityExtensionsManagement';
import EntityDialog from '@/components/commons/EntityDialog';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
// import EntityListAdvancedFilter from '@/components/commons/EntityListAdvancedFilter';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import cloneDeep from 'lodash-es/cloneDeep';
import isArray from 'lodash-es/isArray';
import set from 'lodash-es/set';
import { v4 as uuidv4 } from 'uuid';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityListBulkEditor from '@/components/commons/EntityListBulkEditor';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EntityListFiltersFactory } from '@/utils/EntityListFiltersFactory';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';
import EntityListBulkRemoval from '@/components/commons/EntityListBulkRemoval';
import { isEmpty, get } from 'lodash';

const SERVER_SIDE_SEARCH_DELAY = 500;

export default {
	name: 'EntityList',
	components: {
		EntityListBulkRemoval,
		EntityDataTableSearchChip,
		UserInterfaceDebug,
		EntityListBulkEditor,
		EntitySecureButton,
		TooltipButtonWrapper,
		// EntityListAdvancedFilter,
		EntityDialog,
		EntityLocalizationForm,
		EntityForm,
		EntityCreationButton,
		EntityDataTable,
		EntityDelete,
		EntityExtensionsManagement,
	},
	mixins: [globalFetchMixin, GlobalTabsMixin, EntitySelectionFetchMode],
	props: {
		entities: {
			type: Array,
		},
		entityFormConfigName: {
			type: String,
		},
		entityTableConfigName: {
			type: String,
		},
		isTextTruncate: {
			type: Boolean,
			default: false,
		},
		entityRepositoryName: {
			type: String,
		},
		entityListConfigName: {
			type: String,
		},
		selectionFetchModeOverride: {
			type: String,
		},
		selectionFetchModeIdOverride: {
			type: String,
		},
		entityName: {
			type: String,
		},
		entityShortName: {
			type: String,
		},
		// showTitle: {
		// 	type: Boolean,
		// },
		disableRouterLink: {
			type: Boolean,
		},
		dialogMaxWidth: {
			type: Number,
		},
		itemNoCreate: {
			type: Boolean,
		},
		hideRefreshButton: {
			type: Boolean,
		},
		itemNoEdit: {
			type: Boolean,
		},
		itemNoDelete: {
			type: Boolean,
		},
		temporalEntityAllowDeleteOnlyFirstVersion: {
			type: Boolean,
		},
		temporalEntityCheckParentLockOnCreate: {
			type: Boolean,
		},
		nonVersionActions: {
			type: Boolean,
		},
		pathAppend: {
			type: String,
		},
		total: {
			type: Number,
		},
		parentEntityId: {
			type: String,
		},
		parentEntityIdKey: {
			type: String,
		},
		parentEntityChangeRequestId: {
			type: String,
		},
		parentEntity: {
			type: Object,
		},
		smallButtons: {
			type: Boolean,
		},
		actionsNoDisable: {
			type: Boolean,
		},
		elevation: {
			type: Number,
		},
		defaultValues: {
			type: Object,
		},
		sortedBy: {
			type: String,
		},
		sortedDesc: {
			type: Boolean,
		},
		hideCreationButton: {
			type: Boolean,
		},
		createButtonName: {
			type: String,
			default: i18n.t('app.label.NEW_ACTION'),
		},
		createButtonFormName: {
			type: String,
			default: i18n.t('app.label.CREATE_ACTION'),
		},
		disableFetchModeMonitoring: {
			type: Boolean,
		},
		filter: {
			type: Object,
		},
		customCreationButton: {
			type: Boolean,
		},
		allowAddSubEntityToActiveParent: {
			type: Boolean,
		},
		cardWrapper: {
			type: Boolean,
			default: true,
		},
		tableNoPadding: {
			type: Boolean,
		},
		dynamicHideHeaderConfiguration: {
			type: Object,
		},
		entityType: {
			type: String,
		},
		autoInjectActions: {
			type: Boolean,
			default: true,
		},
		deleteCustomMessage: {
			type: String,
		},
		permissionType: {
			type: String,
		},
		disableAutoRoutingOnCreate: {
			type: Boolean,
			default: false,
		},
		additionalFilter: {
			type: Object,
		},
		dynamicDisabledConfig: {
			type: Object,
		},
		dynamicHideConfig: {
			type: Object,
		},
		restrictRemovalOnCount: {
			type: Number,
			default: 0,
		},
		maxVisibleActions: {
			type: Number,
		},
		nonLined: {
			type: Boolean,
		},
		nonLinedColored: {
			type: Boolean,
		},
		customActions: {
			type: Array,
		},
		showSelect: {
			type: Boolean,
			default: null,
		},
		singleSelect: {
			type: Boolean,
		},
		fetchReferences: {
			type: Boolean,
			default: true,
		},
		entityIdKey: {
			type: String,
			default: 'id',
		},
		// type: {
		// 	type: String,
		// },
		enableAdvancedFilters: {
			type: Boolean,
			default: true,
		},
		customDisableTableRules: {
			type: Object,
		},
		selectedItems: {
			type: Array,
		},
		customDynamicHideFilterRules: {
			type: Object,
		},
		validateEntityCreation: {
			type: Function,
		},
		validateEntityUpdate: {
			type: Function,
		},
		enableDraftTabs: {
			type: Boolean,
			default: true,
		},
		tabRestriction: {
			type: String,
		},
		customDraftTab: {
			type: Boolean,
			default: false,
		},
		entityTypeName: {
			type: String,
		},
		dynamicDisableFunction: {
			type: Function,
		},
		dynamicNullifyFunction: {
			type: Function,
		},
		dynamicDisableAndNullifyConfig: {
			type: Object,
		},
		dynamicHideAndNullifyConfig: {
			type: Object,
		},
		disableSearch: {
			type: Boolean,
		},
		delegateCreation: {
			type: Boolean,
			default: false,
		},
		delegateModification: {
			type: Boolean,
			default: false,
		},
		delegateRemoval: {
			type: Boolean,
			default: false,
		},
		customTable: {
			type: Boolean,
			default: false,
		},
		preFilterQuery: {
			type: String,
		},
		preFilterQueryAlias: {
			type: String,
		},
		createDialogTitleLocalizationKey: {
			type: String,
		},
		hideModifyActions: {
			type: Boolean,
			default: false,
		},
		showPrintAction: {
			type: Boolean,
			default: false,
		},
		renderAsExpandableList: {
			type: Boolean,
			default: false,
		},
		hideSearchRow: {
			type: Boolean,
		},
		allItemsExpanded: {
			type: Boolean,
		},
		renderAsExpandableListShowToggle: {
			type: Boolean,
			default: false,
		},
		customLoading: {
			type: Boolean,
		},
		printPermission: {
			type: String,
		},
		renderAsExpandableListNoExpand: {
			type: Boolean,
			default: false,
		},
		customDataTableItemFilterFunction: {
			type: Function,
		},
		showExpand: {
			type: Boolean,
		},
		multipleValueFilters: {
			type: Object,
		},
		hidePagination: {
			type: Boolean,
		},
		enableCustomBulkOperations: {
			type: Boolean,
			default: false,
		},
		emitEntityCollection: {
			type: Boolean,
			default: false,
		},
		customFuseSearchOptions: {
			type: Object,
		},
		defaultFilters: {
			type: Object,
		},
		groupValuesHeaderName: {
			type: String,
			default: null,
		},
		layoutFixed: {
			type: Boolean,
			default: true,
		},
		showSumInFooter: {
			type: Boolean,
		},
		footerSumLabel: {
			type: String,
		},
		subItemsHeaders: {
			type: String,
		},
		sumValue: {
			type: String,
		},
		hideColumnFiltering: {
			type: Boolean,
		},
		shortFallCharge: {
			type: String,
		},
		disableEdit: {
			type: Boolean,
		},
		hideIf: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			entityCollection: [],
			preservedEntityCollection: [],
			entityCollectionTotalCount: null,
			dialog: false,
			editingMode: false,
			creationMode: false,
			editedItemIndex: -1,
			search: '',
			loading: false,
			loadingCount: 0,
			actionOverride: 'create',
			tempEntity: {},
			tempLocalizationEntity: {},
			tempDeleteEntity: {},
			entityDeleteDialog: false,
			entityLocalizationDialog: false,
			selectionFetchMode: null,
			selectionFetchModeId: null,
			dialogWindowName: '',
			subscription: null,
			combinedDataTableFieldsForGraphQlQuery: null,
			graphQlQueryOptions: null,
			graphQLQuery: null,
			limit: 10, // null,
			offset: 0,
			serverItemsLength: -1,
			sortOptions: null,
			extendedParamsDialog: false,
			extendedParamsEntity: null,
			destroyCreateEditForm: true,
			displayAdvancedFilter: false,
			advancedFiltersArePresent: false,
			advancedFilterIsApplied: false,
			advancedFilterQuery: null,
			isExtendedParamsChanged: false,
			bulkEditingEntityCollection: [],
			bulkEditingDialog: false,
			bulkOperationIsOn: false,
			bulkRemovalDialog: false,

			internalRepoName: null,
			internalFormConfigName: null,
			internalHeadersConfigName: null,
			internalListConfigName: null,
			internalShortName: null,
			internalLongName: null,

			options: {
				externalPagination: false,
				inlineEditing: false,
				localization: false,
				extendedParameters: false,
				bulkEditing: false,
			},

			page: null,
			appendEntityCollection: false,
			pageForPanelView: 1,
			internalRenderAsExpandableList: false,
			internalCardWrapper: true,

			tid: null,

			compareValues: {
				'==': (a, b) => {
					return a == b;
				},
				'>=': (a, b) => {
					return a >= b;
				},
				'>': (a, b) => {
					return a > b;
				},
				'<=': (a, b) => {
					return a <= b;
				},
				'<': (a, b) => {
					return a < b;
				},
				'!=': (a, b) => {
					return a != b;
				},
			},
			filteredQuery: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedLoading() {
			return this.customLoading || this.loading;
			// return this.loadingCount > 0;
		},
		computedBulkEditEnabled() {
			let result = false;
			if (this.combinedDataTableFieldsForGraphQlQuery) {
				result = !!this.combinedDataTableFieldsForGraphQlQuery?.['enableBulkEditing'];
			} else if (this.internalHeadersConfigName) {
				result = !!ConfigurationFactory.get(this.internalHeadersConfigName, 'ui')?.[
					'enableBulkEditing'
				];
			}
			return result;
		},
		computedBulkRemoveEnabled() {
			let result = false;
			if (this.combinedDataTableFieldsForGraphQlQuery) {
				result = !!this.combinedDataTableFieldsForGraphQlQuery?.['enableBulkRemoval'];
			} else if (this.internalHeadersConfigName) {
				result = !!ConfigurationFactory.get(this.internalHeadersConfigName, 'ui')?.[
					'enableBulkRemoval'
				];
			}
			return result;
		},
		computedBulkOperationsEnabled() {
			return (
				this.computedBulkEditEnabled ||
				this.computedBulkRemoveEnabled ||
				this.enableCustomBulkOperations
			);
		},
		computedShowSelect() {
			return this.showSelect !== null && this.showSelect !== undefined
				? this.showSelect
				: this.computedBulkOperationsEnabled && this.bulkOperationIsOn;
		},
		computedSearchDelay() {
			return this.options.externalPagination ? SERVER_SIDE_SEARCH_DELAY : 0;
		},
	},
	watch: {
		pathAppend: {
			handler() {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: false,
					withResetSearch: false,
				});
			},
		},
		parentEntityId: {
			handler() {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: true,
				});
			},
		},
		selectionFetchModeOverride: {
			handler() {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: false,
				});
			},
		},
		selectionFetchModeIdOverride: {
			handler() {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: false,
				});
			},
		},
		entityTableConfigName: {
			handler() {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: true,
				});
			},
			// immediate: true,
		},
		entityListConfigName: {
			handler(newValue) {
				if (newValue) {
					this.handleListConfigChange(newValue);
				}
			},
			// immediate: true,
			deep: true,
		},
		additionalFilter: {
			handler() {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: false,
				});
			},
		},
		renderAsExpandableList: {
			handler() {
				this.appendEntityCollection = !!this.renderAsExpandableList;
				this.internalRenderAsExpandableList = this.renderAsExpandableList;
			},
			immediate: true,
		},
		internalRenderAsExpandableList() {
			this.internalCardWrapper = !this.internalRenderAsExpandableList;
		},
		cardWrapper: {
			handler() {
				this.internalCardWrapper = this.cardWrapper;
			},
			immediate: true,
		},
		dialog: {
			handler(value) {
				this.$emit('dialogStatusChanged', value);
			},
		},
		preFilterQuery: {
			handler() {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: false,
				});
			},
		},
		entities: {
			handler() {
				if (this.entities) {
					this.entityCollection = this.entities.filter((entity) => !entity.isDisplay);
					if (this.filteredQuery) this.clientSideFilter(this.filteredQuery, true);
				}
			},
		},
	},
	created() {
		this.tid = uuidv4();

		if (this.permissionType) {
			if (this.entityRepositoryName) {
				this.internalRepoName = this.entityRepositoryName;
			} else {
				this.internalRepoName = TypeMetaFactory.getRepoName(this.permissionType);
			}

			if (this.entityFormConfigName) {
				this.internalFormConfigName = this.entityFormConfigName;
			} else {
				this.internalFormConfigName = TypeMetaFactory.getFormConfigName(this.permissionType);
			}

			let listConfigName = this.entityListConfigName
				? this.entityListConfigName
				: TypeMetaFactory.getListConfigName(this.permissionType);

			if (!!listConfigName && !this.entityTableConfigName) {
				this.internalListConfigName = listConfigName;
				this.handleListConfigChange(listConfigName);
			} else {
				if (this.entityTableConfigName) {
					this.internalHeadersConfigName = this.entityTableConfigName;
				} else {
					this.internalHeadersConfigName = TypeMetaFactory.getTableConfigName(this.permissionType);
				}
			}

			if (this.entityName) {
				this.internalLongName = this.entityName;
			} else {
				this.internalLongName = TypeMetaFactory.getLongName(this.permissionType);
			}

			if (this.entityShortName) {
				this.internalShortName = this.entityShortName;
			} else {
				this.internalShortName = TypeMetaFactory.getShortName(this.permissionType);
			}
		} else {
			this.internalRepoName = this.entityRepositoryName;
			this.internalFormConfigName = this.entityFormConfigName;
			this.internalHeadersConfigName = this.entityTableConfigName;
			this.internalListConfigName = this.entityListConfigName;
			this.internalLongName = this.entityName;
			this.internalShortName = this.entityShortName;
		}

		// Init options
		let tableConfigNameTemp;
		if (this.internalHeadersConfigName) {
			tableConfigNameTemp = this.internalHeadersConfigName;
		} else if (this.internalListConfigName) {
			tableConfigNameTemp = ConfigurationFactory.get(this.internalListConfigName, 'ui')?.query
				?.entityHeaders;
		}

		let configTemp = ConfigurationFactory.get(tableConfigNameTemp, 'ui');
		if (!isArray(configTemp)) {
			this.options = cloneDeep({
				externalPagination: !!configTemp.enableServerPagination,
				extendedParameters: !!configTemp.enableExtendedParameters,
				localization: !!configTemp.enableLocalization,
				inlineEditing: !!configTemp.enableInlineEditing,
				bulkEditing: !!configTemp.enableBulkEditing,
			});
		}

		// Todo: temporary w/a as default limit is set to 10
		if (this.internalListConfigName) {
			this.handleListConfigChange(this.internalListConfigName);
		}

		if (!this.disableFetchModeMonitoring) {
			this.subscription = this.$store.subscribe((mutation, state) => {
				if (mutation.type === 'catalog/setFetchMode') {
					this.calculateFetchMode();
					this.fetch({
						withAppend: false,
						withResetFetchOptions: true,
						withResetSearch: false,
					});
				}
			});
		}

		if (this.entities) {
			this.entityCollection = this.entities;
		}

		EventBus.$on('refreshChildEntityList', (event) => {
			if (this.parentEntityId && event === this.parentEntityId && !this.entities) {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: true,
				});
			}
		});

		EventBus.$on('refreshEntityList', (event) => {
			if (this.permissionType === event && !this.entities) {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: true,
				});
			}
		});

		this.registerAdvancedFilterPanelListeners();

		this.applyDefaultFilters();
	},
	beforeDestroy() {
		if (!this.disableFetchModeMonitoring) {
			this.subscription();
		}

		this.$store.dispatch('advancedFilters/removeFilter', this.tid);
	},
	deactivated() {
		this.destroyCreateEditForm = true;
		this.dialog = false;
		this.extendedParamsDialog = false;
		this.bulkEditingDialog = false;
		this.entityDeleteDialog = false;
		this.entityLocalizationDialog = false;
	},
	mounted() {
		if (this.enableAdvancedFilters) {
			this.advancedFiltersArePresent = true;
		}

		if (!this.options.externalPagination || this.renderAsExpandableList) {
			this.fetch({
				withAppend: false,
				withResetFetchOptions: true,
				withResetSearch: true,
			});
		}
	},
	methods: {
		entityDataTableOptionsChanged(dataTableOptions) {
			if (this.options.externalPagination) {
				if (dataTableOptions.sortBy.length) {
					this.sortOptions = dataTableOptions.sortDesc[0] ? '+' : '-';
					this.sortOptions += dataTableOptions.sortBy[0];
				} else this.sortOptions = null;
				if (dataTableOptions.itemsPerPage > 1) {
					this.limit = dataTableOptions.itemsPerPage;
					this.offset = (dataTableOptions.page - 1) * dataTableOptions.itemsPerPage;
				} else {
					this.limit = null;
				}

				this.fetch({
					withAppend: false,
					withResetFetchOptions: false,
					withResetSearch: false,
				});
			}
		},
		handleLoadMore(event) {
			if (event) {
				if (this.options.externalPagination) {
					this.limit = 10;
					this.pageForPanelView++;
					this.offset = (this.pageForPanelView - 1) * this.limit;

					this.fetch({
						withAppend: true,
						withResetFetchOptions: false,
						withResetSearch: false,
					});
				}
			}
		},
		handleSearchUpdate(event) {
			if (event) {
				this.search = event;
				if (this.options.externalPagination) {
					this.fetch({
						withAppend: false,
						withResetFetchOptions: true,
						withResetSearch: false,
					});
				}
			} else {
				this.search = null;
				if (this.options.externalPagination) {
					this.fetch({
						withAppend: false,
						withResetFetchOptions: true,
						withResetSearch: true,
					});
				}
			}
			this.$emit('searchInput', event);
		},
		initRollbackOfEntity(entity) {
			this.$emit('initRollbackOfEntity', entity);
		},
		fetch({ withAppend = false, withResetFetchOptions = false, withResetSearch = false } = {}) {
			if (withResetSearch) {
				this.search = null;
			}

			if (withResetFetchOptions) {
				this.resetFetchOptions();
			}

			if (!this.entities) {
				this._fetch(
					!!this.internalListConfigName,
					this.advancedFilterQuery,
					this.limit,
					this.offset,
					withAppend,
					this.search
				);
			}
		},
		resetFetchOptions() {
			this.offset = 0;
			this.pageForPanelView = 1;
			this.page = 1;
		},
		_fetch(refreshGQlOptions, query, limit = 10, offset = 0, appendMode = false, search) {
			this.calculateFetchMode();

			let combinedQuery = query ? `${query}` : '';
			const delimiter = combinedQuery === '' ? '' : ';';
			if (this.preFilterQuery) {
				combinedQuery = `${combinedQuery}${delimiter}${this.preFilterQuery}`;
			} else {
				let key = this.preFilterQueryAlias
					? this.preFilterQueryAlias
					: this.$options.parent.$options.name;
				let componentFilterQuery = EntityListFiltersFactory.get(key);
				if (componentFilterQuery) {
					combinedQuery = `${combinedQuery}${delimiter}${componentFilterQuery}`;
				}
			}

			if (this.graphQlQueryOptions) {
				if (refreshGQlOptions) {
					this._alterGraphQlFetch(
						limit,
						offset,
						search,
						combinedQuery && combinedQuery !== '' ? combinedQuery : null,
						this.additionalFilter,
						this.sortOptions,
						true,
						appendMode
					);
				}
				this._fetchGraphQL(appendMode);
				return;
			}

			this.loading = true;
			this.loadingCount++;
			this.globalFetch(
				this.internalRepoName,
				this.selectionFetchMode,
				this.selectionFetchModeId,
				this.parentEntityId,
				this.pathAppend,
				combinedQuery && combinedQuery !== '' ? combinedQuery : null,
				null,
				this.options.externalPagination ? limit : null,
				this.options.externalPagination ? offset : null,
				this.options.externalPagination ? (search ? encodeURIComponent(search) : null) : null,
				this.sortOptions
			)
				.then((response) => {
					this.entityCollectionTotalCount = response?.headers?.['x-total-count'];
					if (this.filter) {
						this.entityCollection = response.data.filter((el) => {
							return el[this.filter.name] === this.filter.value;
						});
					} else {
						if (this.appendEntityCollection && appendMode) {
							this.entityCollection?.push(...response.data);
						} else {
							this.entityCollection = response.data;
						}
					}
					if (this.options.externalPagination)
						this.serverItemsLength = parseInt(response.headers['x-total-count']);
				})
				.catch((error) => {
					this.$emit('raiseEntityListFetchError', error);
					EventBus.$emit('global-error', error);
					this.loading = false;
				})
				.finally((_) => {
					this.loading = false;
					this.loadingCount--;
					if (this.emitEntityCollection) {
						this.$emit('entityListRefreshed', this.entityCollection);
					} else {
						this.$emit('entityListRefreshed');
					}
				});
		},
		_fetchGraphQL(appendMode = false) {
			this.loading = true;
			this.loadingCount++;
			this.$axios
				.post(PIM_GRAPHQL_API, {
					query: `query {${this.graphQLQuery.query.toString()}}`,
				})
				.then((response) => {
					if (response.data) {
						if (response.data.errors) {
							EventBus.$emit('global-error', response.data.errors[0]);
						} else if (response.data.data) {
							if (this.options.externalPagination)
								this.serverItemsLength = parseInt(response.headers['x-total-count']);

							if (this.appendEntityCollection && appendMode) {
								this.entityCollection?.push(
									...response.data.data[this.graphQlQueryOptions.entityQuery]
								);
							} else {
								this.entityCollection = response.data.data[this.graphQlQueryOptions.entityQuery];
							}
						}
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.loading = false;
					this.loadingCount--;
					if (this.emitEntityCollection) {
						this.$emit('entityListRefreshed', this.entityCollection);
					} else {
						this.$emit('entityListRefreshed');
					}
				});
		},
		_alterGraphQlFetch(
			limit,
			offset,
			search,
			filter,
			additionalFilters,
			sortOptions,
			noRefresh,
			appendMode = false
		) {
			let limitParam = null;
			let offsetParam = null;
			let searchParam = null;
			let sortOptionsParam = null;
			if (this.options.externalPagination) {
				limitParam = limit !== null && limit !== undefined && limit > 0 ? limit : null;
				offsetParam = offset !== null && offset !== undefined ? offset : null;
				searchParam = search && search.length >= 3 ? search : null;
				sortOptionsParam = sortOptions != null && sortOptions !== undefined ? sortOptions : null;
			}
			this.graphQLQuery = prepareGraphQLQuery(
				this.graphQlQueryOptions,
				this.entityType,
				this.parentEntityId,
				this.selectionFetchMode,
				this.selectionFetchModeId,
				true,
				true,
				null,
				limitParam,
				offsetParam,
				searchParam,
				filter !== null && filter !== undefined ? filter : null,
				additionalFilters !== null && additionalFilters !== undefined
					? Object.assign({}, additionalFilters)
					: null,
				sortOptionsParam
			);

			if (!noRefresh) this._fetchGraphQL(appendMode);
		},
		queryAdvancedFilter(fullQuery) {
			const query = fullQuery?.query;

			if (query !== null && query !== undefined && query !== '') {
				this.advancedFilterQuery = query;
				this.advancedFilterIsApplied = true;
			} else {
				this.advancedFilterQuery = null;
				this.advancedFilterIsApplied = false;
			}

			if (this.options.externalPagination) {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: true,
				});
			} else {
				this.clientSideFilter(fullQuery.filters, false);
			}
			this.$emit('filterList', this.advancedFilterQuery);
		},
		clearAdvancedFilter() {
			this.advancedFilterQuery = null;
			this.advancedFilterIsApplied = false;

			if (this.options.externalPagination) {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: true,
				});
			} else {
				this.resetEntityCollection();
			}
			this.filteredQuery = null;
			this.$emit('filteredData', this.entityCollection);
			this.$emit('filterList', this.advancedFilterQuery);
		},
		closeAdvancedFilter() {
			this.displayAdvancedFilter = false;
		},
		applyDefaultFilters() {
			if (isEmpty(this.defaultFilters)) {
				return;
			}

			this.$store.dispatch('advancedFilters/addFilter', {
				id: this.tid,
				filters: {
					simple: this.defaultFilters.filters,
				},
			});

			this.advancedFilterQuery = this.defaultFilters.query;
			this.advancedFilterIsApplied = true;
		},
		resetEntityCollection() {
			if (this.preservedEntityCollection.length) {
				this.entityCollection = this.preservedEntityCollection;
			}
		},
		clientSideFilter(items, forceUpdatePreservedList) {
			this.filteredQuery = items;
			if (forceUpdatePreservedList || !this.preservedEntityCollection.length) {
				this.preservedEntityCollection = this.entityCollection;
			}
			if (this.entityCollection.length < this.preservedEntityCollection.length) {
				this.resetEntityCollection();
			}

			// Simple filters
			Object.keys(items.simple).map((key) => {
				if (Array.isArray(items.simple[key]) && !items.simple[key].length) {
					items.simple[key] = null;
				}
			});
			Object.entries(items.simple).forEach((simpleFilter) => {
				if (simpleFilter[1] !== null) {
					this.entityCollection = this.entityCollection.filter((entity) => {
						let tableProp;
						if (simpleFilter[0].includes('.')) {
							tableProp = get(entity, simpleFilter[0]);
						} else {
							tableProp = entity[simpleFilter[0]];
						}
						let filterVal = simpleFilter[1];

						if (
							tableProp == undefined &&
							filterVal?.constructor === Boolean &&
							filterVal === false
						) {
							return true;
						}

						switch (tableProp?.constructor) {
							case String:
								if (filterVal?.constructor === String) {
									if (filterVal.includes('literal:')) {
										filterVal = filterVal.split(':')[1];
										return tableProp.toLowerCase() === filterVal.toLowerCase();
									}
									return tableProp.toLowerCase().includes(filterVal.toLowerCase());
								}
								if (filterVal?.constructor === Array) {
									return filterVal.find((v) => v === tableProp);
								}
								return;

							case Boolean:
								return tableProp === filterVal;

							case Number:
								return tableProp === JSON.parse(filterVal);

							case Array:
								if (tableProp?.every((property) => property?.constructor === Object)) {
									return tableProp.filter((property) =>
										property?.name.toLowerCase()?.includes(filterVal.toLowerCase())
									).length;
								}
								return tableProp.filter((property) =>
									property.toLowerCase().includes(filterVal.toLowerCase())
								).length;

							case Object:
								if (tableProp?.name?.toLowerCase().includes(filterVal.toLowerCase())) return true;
						}
					});
				}
			});

			// Complex filters
			Object.entries(items.complex).forEach((complexFilter) => {
				this.entityCollection = this.entityCollection.filter((entity) => {
					let tableProp = entity[complexFilter[0]];
					let filterData = complexFilter[1];

					if (!filterData.operator) return;

					switch (filterData.type) {
						case 'number':
						case 'money':
							return this.compareValues[filterData.operator.text](
								tableProp,
								JSON.parse(filterData.value)
							);

						case 'datetime':
							return this.compareValues[filterData.operator.text](
								new Date(tableProp).getTime(),
								filterData.value.getTime()
							);

						case 'date':
							if (tableProp?.includes('T')) {
								tableProp = tableProp.split('T')[0];
							}
							return this.compareValues[filterData.operator.text](
								new Date(tableProp).getTime(),
								new Date(filterData.value).getTime()
							);

						case 'tags':
							// TODO: Add filters for tags - tags are not currently being used by TMO
							return true;
					}
				});
			});
			this.$emit('filteredData', this.entityCollection);
		},
		cleanUpMutationOnGraphQLQueryMode(value) {
			if (this.graphQlQueryOptions) {
				delete value['__typename'];
				if (this.graphQlQueryOptions.children) {
					for (const el of this.graphQlQueryOptions.children) {
						delete value[el.entityQuery];
					}
				}
			}
		},
		calculateFetchMode() {
			if (this.selectionFetchModeOverride) {
				this.selectionFetchMode = this.selectionFetchModeOverride;
				this.selectionFetchModeId = this.selectionFetchModeIdOverride;
			} else {
				let calculatedFetchModeConfig = this.calculateListFetchMode(
					this.parentEntityId,
					this.parentEntityChangeRequestId,
					this.allowAddSubEntityToActiveParent
				);
				this.selectionFetchMode = calculatedFetchModeConfig.selectionFetchMode;
				this.selectionFetchModeId = calculatedFetchModeConfig.selectionFetchModeId;
			}
		},
		entityCreated(entity) {
			this.dialog = false;
			this.$emit('entityCreated', entity);
			this.destroyCreateEditForm = true;
			if (
				entity &&
				EntityRouteResolver.hasOwnComponentRoute(entity) &&
				!this.disableAutoRoutingOnCreate
			) {
				this.handleEntityCreateForGlobalTabs(entity);
			} else {
			}

			this.fetch({
				withAppend: false,
				withResetFetchOptions: true,
				withResetSearch: false,
			});
		},
		entityCreationDelegate(entity) {
			this.$emit('entityCreationDelegate', entity);
		},
		actionCreateEntityError(error) {
			this.$emit('actionCreateEntityError', error);
		},
		createNewEntity() {
			if (this.delegateCreation) {
				this.$emit('initCreateEntityDelegate');
			} else {
				this.dialog = false;
				this.destroyCreateEditForm = true;
				this.actionOverride = 'create';
				this.dialogWindowName =
					(this.createButtonName ? this.createButtonName : this.$t('app.label.NEW_ACTION')) +
					' ' +
					this.$t(`app.dynamic.names.${this.internalLongName}`);
				this.tempEntity = Object.assign({}, null);
				this.destroyCreateEditForm = false;
				this.dialog = true;
				this.$emit('initCreateNewEntity');
			}
		},
		initEditingOfEntity(value) {
			if (this.delegateModification) {
				this.$emit('initModifyEntityDelegate', value);
			} else {
				this.dialog = false;
				this.destroyCreateEditForm = true;
				this.actionOverride = 'edit';
				this.dialogWindowName =
					this.$t('app.label.EDIT_ACTION') +
					' ' +
					this.$t(`app.dynamic.names.${this.internalLongName}`);
				this.tempEntity = Object.assign({}, value);
				this.cleanUpMutationOnGraphQLQueryMode(this.tempEntity);
				this.destroyCreateEditForm = false;
				this.dialog = true;
				this.$emit('initEditEntity', this.tempEntity);
			}
		},
		initRemovalOfEntity(value) {
			if (this.delegateRemoval) {
				this.$emit('initRemoveEntityDelegate', value);
			} else {
				if (this.entityCollection.length - this.restrictRemovalOnCount === 0) {
					EventBus.$emit(
						'global-error',
						this.$t('app.error.ENTITY_LIMIT', {
							number: this.restrictRemovalOnCount,
						})
					); // TODO Change Wording
				} else {
					this.tempDeleteEntity = Object.assign({}, value);
					this.cleanUpMutationOnGraphQLQueryMode(this.tempDeleteEntity);
					this.entityDeleteDialog = true;
				}
			}
		},
		printDataTableItem(entity) {
			this.$emit('printDataTableItem', entity);
		},
		discardRemovalOfEntity() {
			this.entityDeleteDialog = false;
		},
		entityDeleted(value) {
			this.tempDeleteEntity = Object.assign({}, null);
			this.entityDeleteDialog = false;
			this.fetch({
				withAppend: false,
				withResetFetchOptions: true,
				withResetSearch: false,
			});
			this.$emit('entityListEntityDeleted');
			this.$emit('entityDeleted', value);
		},
		entityDeleteDelegate(value) {
			this.$emit('entityDeleteDelegate', value);
		},
		initLocalizationOfEntity(value) {
			this.tempLocalizationEntity = Object.assign({}, value);
			this.entityLocalizationDialog = true;
		},
		entitySaved(value) {
			this.dialog = false;
			this.entityLocalizationDialog = false;
			this.fetch({
				withAppend: false,
				withResetFetchOptions: true,
				withResetSearch: false,
			});
			this.$emit('entitySaved', value);
			this.destroyCreateEditForm = true;
		},
		entitySavingDelegate(entity) {
			this.$emit('entitySavingDelegate', entity);
		},
		actionSaveEntityError(error) {
			this.$emit('actionSaveEntityError', error);
		},
		discardEntityDetailsDialog() {
			this.destroyCreateEditForm = true;
			this.dialog = false;
			this.actionOverride = 'create';
			this.tempEntity = null;
		},
		refreshDataTableData() {
			if (this.renderAsExpandableList) {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: false,
				});
			} else {
				this.fetch({
					withAppend: false,
					withResetFetchOptions: false,
					withResetSearch: false,
				});
			}

			this.$emit('refreshDataTableData');
		},

		triggerCreateReferenceEntity(event) {
			this.$emit('create-reference-entity', event);
		},
		extendedParamsChanged() {
			this.isExtendedParamsChanged = true;
		},
		openExtendedParamsDialog(entity) {
			this.extendedParamsDialog = true;
			this.isExtendedParamsChanged = false;
			this.extendedParamsEntity = entity;
		},
		closeExtendedParamsDialog() {
			this.extendedParamsDialog = false;
			this.extendedParamsEntity = null;
			if (this.isExtendedParamsChanged) this._fetch(true, this.advancedFilterQuery);
			this.isExtendedParamsChanged = false;
		},
		updateAvailableAdvancedFilters(event) {
			if (this.enableAdvancedFilters) {
				this.advancedFiltersArePresent = true;
			}
		},
		enrichPayloadForInlineChanges(event) {
			//enrich extended parameters
			if (!(event && event.item && event.payload['extendedParameters'])) return;

			Object.keys(event.payload['extendedParameters'])?.forEach((el) => {
				let extValue = event.payload['extendedParameters'][el];
				delete event.payload['extendedParameters'][el];
				set(event, `payload.extendedParameters.${el}[0]`, extValue);
			});
			event.payload['extendedParameters'] = Object.assign(
				event.item?.['extendedParameters'] ? event.item?.['extendedParameters'] : {},
				event.payload['extendedParameters']
			);
		},
		handleFlushItemInlineEditChanges(event) {
			this.enrichPayloadForInlineChanges(event);
			RepositoryFactory.get(this.internalRepoName)
				.update(event.id, event.payload, event.parentId)
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.fetch({
						withAppend: false,
						withResetFetchOptions: false,
						withResetSearch: false,
					});
				});
		},
		toggleBulkEditing() {
			this.bulkOperationIsOn = !this.bulkOperationIsOn;
		},
		entityDataTableRowSelectedHandler(event) {
			this.$emit('entityDataTableRowSelected', event);

			if (this.computedBulkOperationsEnabled && this.computedShowSelect) {
				this.bulkEditingEntityCollection = cloneDeep(event);
			}
		},
		initBulkEditing() {
			this.bulkEditingDialog = true;
		},
		discardBulkEditing() {
			this.bulkEditingDialog = false;
		},
		initBulkRemoval() {
			this.bulkRemovalDialog = true;
		},
		discardBulkRemoval() {
			this.bulkRemovalDialog = false;
		},
		handleBulkRemoval() {
			this.fetch();
			EventBus.$emit('entity-data-table-reset-selection', this.permissionType);
		},
		handleListConfigChange(newValue) {
			let entityListConfig = ConfigurationFactory.get(newValue, 'ui');
			if (entityListConfig && entityListConfig['query']) {
				this.calculateFetchMode();
				this.graphQlQueryOptions = entityListConfig['query'];
				if (this.options.externalPagination)
					this.limit = entityListConfig['defaultLimit'] ? entityListConfig['defaultLimit'] : 10;

				this._alterGraphQlFetch(
					this.limit,
					this.offset,
					null,
					this.advancedFilterQuery,
					this.additionalFilter,
					this.sortOptions,
					true
				);
				this.combinedDataTableFieldsForGraphQlQuery = this.graphQLQuery.headers;
			} else {
				this.graphQlQueryOptions = null;
			}
			this.search = '';
		},
		handleSaveLocalization(event) {
			this.entityLocalizationDialog = false;
			this.tempLocalizationEntity = cloneDeep(null);
			this.$emit('entitySaved', event);
			this.fetch({
				withAppend: false,
				withResetFetchOptions: true,
				withResetSearch: false,
			});
		},
		handleDiscardLocalization() {
			this.entityLocalizationDialog = false;
			this.tempLocalizationEntity = cloneDeep(null);
		},
		registerAdvancedFilterPanelListeners() {
			EventBus.$on('advancedFilterPanelQuery', (event) => {
				if (event?.tid === this.tid) {
					this.queryAdvancedFilter(event?.queryDetails);
				}
			});

			EventBus.$on('advancedFilterPanelClear', (event) => {
				if (event?.tid === this.tid) {
					this.clearAdvancedFilter();
				}
			});
		},
		handleToggleAdvancedFilter(headers) {
			EventBus.$emit('toggleAdvancedFilterPanel', {
				headers: headers,
				tid: this.tid,
				entityType: this.permissionType,
			});
		},
	},
};
</script>

<style scoped>
.append-menu-button {
	padding-right: 0 !important;
	padding-left: 0 !important;
	max-width: 32px !important;
	min-width: 32px !important;
}

>>> .append-menu-button .v-btn__content {
	padding-left: 0 !important;
	padding-right: 0 !important;
	max-width: 32px !important;
}
</style>
