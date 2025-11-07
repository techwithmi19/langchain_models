<template>
	<!--	<div :class="!noPadding ? 'pr-2 pl-2' : ''">-->
	<div v-frag>
		<div v-if="showHeader" :class="computedHeaderClass">
			<div>
				<slot name="headerTopAppend"></slot>
			</div>
			<div :class="computedHeaderMainRowClass">
				<div class="flex-grow-1 d-flex flex-row align-center justify-start">
					<slot name="tableHeader"></slot>
				</div>

				<div
					v-if="!hideDeletePayloadButton"
					class="flex-grow-1 d-flex flex-row align-center justify-end ml-auto"
				>
					<entity-secure-button
						v-if="entities.length"
						text
						color="error"
						icon-size="16"
						:label="$t('app.buttonNames.tmo.DELETE')"
						:icon-embedded="globalIcons.actions.delete"
						:permission-key="deletePermissionKey"
						@click="showDialog('delete')"
					/>
				</div>

				<div
					v-if="!hideSearchRow"
					class="flex-shrink-1 d-flex flex-row align-center justify-end ml-auto"
				>
					<slot name="search-prepend"></slot>
					<entity-data-table-search
						:enable-bulk-edit="enableMultiEditing"
						:enable-inline-edit="enableInlineEditing"
						:disable-search="disableSearch"
						:delay="searchDelay"
						@input="$emit('searchInput', $event)"
					>
						<template v-slot:search-chips>
							<slot name="search-chips-prepend" :headers="confHeaders"></slot>
							<slot name="tableHeaderActions" :headers="confHeaders"></slot>

							<tooltip-button-wrapper :message="$t('app.tooltip.table.EDIT')">
								<entity-data-table-search-chip
									v-if="enableInlineEditing"
									:icon="globalIcons.table.edit"
									:active="inlineEditingMode"
									@click="toggleInlineEditing"
								/>
							</tooltip-button-wrapper>

							<tooltip-button-wrapper :message="$t('app.tooltip.table.BULK_EDIT')">
								<entity-data-table-search-chip
									v-if="enableMultiEditing"
									:icon="globalIcons.table.bulkEdit"
									:active="showSelect"
									@click="toggleBulkEditingSelection"
								/>
							</tooltip-button-wrapper>
							<tooltip-button-wrapper :message="$t('app.tooltip.table.TABLE_FILTER_COLUMN_ACTION')">
								<entity-data-table-column-filtering-menu
									v-if="!hideColumnFiltering"
									:entity-headers="computedFilterHeaders"
									:fuse-options="fuseOptions"
									:entity-headers-name="
										tableConfigKey ? tableConfigKey : entityHeadersName ? entityHeadersName : null
									"
									chip
								/>
							</tooltip-button-wrapper>

							<tooltip-button-wrapper :message="$t('app.tooltip.table.REFRESH')">
								<entity-data-table-search-chip
									v-if="!hideRefreshButton"
									:icon="globalIcons.refresh"
									@click="refreshSourceData"
								/>
							</tooltip-button-wrapper>

							<slot name="search-chips-append" :headers="confHeaders"></slot>
							<slot name="tableHeaderActionsAppend"></slot>
						</template>
					</entity-data-table-search>
					<slot name="search-append"></slot>
				</div>
			</div>

			<div>
				<slot name="headerBottomAppend"></slot>
			</div>

			<div :class="!noPadding ? 'mx-2' : ''">
				<slot name="advancedFiltering" :headers="confHeaders"></slot>
			</div>
		</div>

		<v-data-table
			v-model="rowSelected"
			v-if="!renderAsExpandableList"
			:value="selected"
			:headers="computedHeaders"
			:items="filteredItems"
			class="data-table-font"
			:class="computedTableStyle"
			item-key="uniqueId"
			:item-class="computedTableItemStyle"
			:show-select="showSelect"
			:single-select="singleSelect"
			:dense="dense"
			:group-by="groupBy"
			:show-expand="showExpand"
			:single-expand="singleExpand"
			:expanded.sync="expandedItems"
			:loading="loading"
			:sort-by="sortedBy"
			:sort-desc="sortedDesc"
			:custom-sort="customSort"
			:options.sync="dataTableOptions"
			:server-items-length="serverItemsLength"
			:disable-pagination="hidePagination"
			:hide-default-footer="hidePagination"
			:hide-default-header="hideColumnHeaders"
			:page="page"
			:selectable-key="
				!disableManageabilityCheck && enableMultiEditing ? '__is_manageable' : undefined
			"
			:footer-props="computedFooterOptions"
			@item-expanded="itemExpand"
			@dblclick:row="handleDoubleClick"
			@input="$emit('entityDataTableRowSelected', $event)"
		>
			<template v-slot:[`header.data-table-select`] v-if="disabledHeaderCheckbox">
				<slot name="headerCheckbox"></slot>
			</template>
			<!-- <template v-slot:header="{ props }">
				<template v-for="head of props.headers">
					<template v-if="head.tooltipMessageCode">
						<entity-form-field-hint
							v-bind:key="head.value"
							:formField="head"
						></entity-form-field-hint>
					</template>
				</template>
			</template> -->
			<template
				v-for="headerField in computedHeaders"
				v-slot:[`header.${headerField.value}`]="{ header }"
			>
				<div class="table-header" v-bind:key="headerField.text">
					<div class="text">
						{{ header.text }}
					</div>
					<entity-form-field-hint
						v-if="header.tooltipMessageCode && !header.hideTooltip && !hideTooltip"
						:formField="header"
					></entity-form-field-hint>
				</div>
			</template>

			<template v-slot:group.header="{ group, headers }">
				<td :colspan="headers.length">
					<slot name="group" :group="group" :headers="headers">
						<span>{{ groupBy ? groupItems[typeof group === 'number' ? group : 1] : group }}</span>
					</slot>
				</td>
			</template>

			<template v-slot:item.id="{ item }">
				<entity-id-field :entity-id="item.id" />
			</template>

			<template
				v-for="businessHeader of computedBusinessColumns"
				v-slot:[`item.${businessHeader.value}`]="{ item }"
			>
				<template v-if="inlineEditingMode && businessHeader['isInlineEdit'] === true">
					<entity-data-table-inline-editing-field
						v-if="businessHeader.type === 'number'"
						:key="businessHeader.value"
						:entity="item"
						:field="businessHeader"
						:disabled="!computedInlineEditingFields[item.id]"
						@flushItemInlineEditChanges="flushItemInlineEditChanges(businessHeader, $event)"
					/>
					<template v-else>
						<slot
							name="customInlineEdit"
							:flushFn="flushItemInlineEditChanges"
							:header="businessHeader"
							:entity="item"
							:disabled="!computedInlineEditingFields[item.id]"
						></slot>
					</template>
				</template>
				<div
					v-else-if="
						groupValuesHeaderName &&
						groupValuesHeaderName === businessHeader.value &&
						item[groupValuesHeaderName]?.length > 1 &&
						!item.showAllValues
					"
					:key="`${businessHeader.value}_singleValue`"
					class="d-flex flex-row"
				>
					<entity-value-render
						:entity="{ ...item, [groupValuesHeaderName]: [{ ...item[groupValuesHeaderName][0] }] }"
						:definition="businessHeader"
						:fetch-reference="fetchReferences"
						:render-bool-as-icon="renderBoolAsIcon"
						:multiple-value-filters="multipleValueFilters"
						:no-text-truncate="businessHeader.textNoTruncate"
						:render-null-value="businessHeader.renderNullValue"
					/>
					<div>
						<a
							class="ml-1 hyperlink"
							@click="
								() => {
									item.showAllValues = true;
								}
							"
						>
							{{
								$t('app.label.MORE_ENTITY_LIST_VALUES', {
									numberOfHiddenEntities: item[groupValuesHeaderName]?.length - 1,
								})
							}}
						</a>
					</div>
				</div>
				<entity-value-render
					v-else
					:key="businessHeader.value"
					:entity="item"
					:definition="businessHeader"
					:fetch-reference="fetchReferences"
					:render-bool-as-icon="renderBoolAsIcon"
					:multiple-value-filters="multipleValueFilters"
					:no-text-truncate="businessHeader.textNoTruncate"
					:render-null-value="businessHeader.renderNullValue"
					:isTextTruncate="isTextTruncate"
					:isMultiline="isMultiline"
				/>
			</template>

			<!-- TODO: TMO does not support versioning colum now  -->

			<template v-slot:item.lockedByChangeRequestId="{ item }">
				<div
					v-if="
						item['lockedByChangeRequestId'] && getChangeRequestById(item['lockedByChangeRequestId'])
					"
					class="d-flex flex-row"
				>
					<v-icon color="purple darken4" small class="mr-1">{{ globalIcons.actions.lock }}</v-icon>
					<entity-router-link
						v-if="getChangeRequestById(item['lockedByChangeRequestId'])"
						class="text-no-wrap"
						:entity="getChangeRequestById(item['lockedByChangeRequestId'])"
					/>
					<span v-else class="text-no-wrap">{{ item['lockedByChangeRequestId'] }}</span>
				</div>
			</template>

			<template
				v-for="customHeader in computedCustomHeader"
				v-slot:[`item.${customHeader.value}`]="{ item, index }"
			>
				<div :key="customHeader.value">
					<slot
						:name="[`custom.${customHeader.value}`]"
						:entity="item"
						:customHeader="customHeader"
						:inlineEditing="inlineEditingMode"
						:index="index"
					></slot>
					<slot
						name="custom"
						:entity="item"
						:customHeaders="computedCustomHeader"
						:customHeader="customHeader"
						:inlineEditing="inlineEditingMode"
					></slot>
				</div>
			</template>

			<template v-slot:expanded-item="{ headers, item }">
				<td
					:colspan="headers.length"
					class="smoke layer-bottom-border py-3"
					v-bind:class="{
						modifySubItems: showModifyActionForSubItems,
						subItems: !showModifyActionForSubItems,
						existingSubItems: subItemsHeaders === 'headerChargePeriodSummaryModify',
					}"
				>
					<template v-if="item.subItems">
						<entity-data-table
							:entity-headers-name="subItemsHeaders"
							:entities="item.subItems"
							:auto-inject-actions="showModifyActionForSubItems"
							:show-header="false"
							:hide-modify-actions="!showModifyActionForSubItems"
							hide-search-row
							hide-creation-button
							hide-pagination
							@initRemovalOfEntity="handleInitRemovalOfSubItemsEntity"
							@initEditingOfEntity="handleInitEditingOfSubItemsEntity"
						/>
					</template>
					<template v-else>
						<slot name="expanded-entity" :entity="item" :headers="computedHeaders"></slot>
					</template>
				</td>
			</template>
			<template v-slot:item.data-table-select="{ item, select, isSelected }">
				<v-tooltip
					bottom
					:disabled="enableMultiEditing && !disableManageabilityCheck ? item.__is_manageable : true"
				>
					<template v-slot:activator="{ on }">
						<div v-on="on">
							<v-checkbox
								v-model="isSelected"
								:disabled="
									enableMultiEditing && !disableManageabilityCheck
										? item.disableRow ?? !item.__is_manageable
										: false
								"
								class="my-1 pa-0"
								hide-details
								@change="select"
							/>
						</div>
					</template>

					<span>{{ $t('app.error.ENTITY_IS_LOCKED') }}</span>
				</v-tooltip>
			</template>
			<template v-if="customTable" v-slot:item="{ item, index }">
				<slot name="customTable" :entity="item" :index="index" :headers="computedHeaders"> </slot>
			</template>

			<template v-slot:item.__ACTION__="{ item, index }">
				<div class="d-flex flex-row justify-start pl-5 align-center">
					<entity-management-actions
						:hide-modify-actions="hideModifyActions"
						:show-print-action="showPrintAction"
						:entity="item"
						:permission-type="permissionType"
						:non-version-actions="nonVersionActions"
						:show-extended-params="actionsConfig.extendedParameters"
						:permission-print="printPermission"
						:no-edit="hideDeleteButton"
						:no-delete="itemNoDelete"
						:localization="actionsConfig.localization"
						:temporal-custom-entity-editing="temporalCustomEntityEditing"
						:temporal-entity-allow-delete-only-first-version="
							temporalEntityAllowDeleteOnlyFirstVersion
						"
						:max-visible-actions="maxVisibleActions"
						:custom-actions="customActions"
						:custom-disable-rules="customDisableRules"
						:tab-restriction="tabRestriction"
						:delete-permission-key="deletePermissionKey"
						:edit-permission-key="editPermissionKey"
						:edit-scenario-keys="getCurrentScenarioKey(item, editScenarioKey)"
						:delete-scenario-keys="getCurrentScenarioKey(item, deleteScenarioKey)"
						:rollback-permission-key="rollbackPermissionKey"
						:disable-edit="disableEdit"
						@rollbackDataTableItem="rollbackDataTableItem"
						@editDataTableItem="editDataTableItem"
						@deleteDataTableItem="deleteDataTableItem"
						@localizeDataTableItem="localizeDataTableItem"
						@openExtendedParams="openExtendedParams"
						@printDataTableItem="printDataTableItem"
					>
						<template v-slot:entityManagementActionsPrepend="{ entity }">
							<slot name="entityManagementActionsPrepend" :entity="entity" :index="index"></slot>
						</template>

						<template v-slot:entityManagementActionsAppend="{ entity }">
							<slot name="entityManagementActionsAppend" :entity="entity"></slot>
						</template>
					</entity-management-actions>
				</div>
			</template>

			<template v-slot:body.append="{ headers }">
				<tr v-if="showSumInFooter || total" class="black--text">
					<th :colspan="headers.length - (showModifyActionForSubItems ? 2 : 1)">
						<h3>{{ footerSumLabel }}</h3>
					</th>
					<th>
						<h3 class="pl-1">
							${{
								total?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || sumFooterValue()
							}}
						</h3>
					</th>
				</tr>
			</template>
		</v-data-table>

		<template v-else>
			<template v-if="filteredItems && filteredItems.length > 0">
				<template v-if="renderAsExpandableListNoExpand">
					<v-card
						v-for="itemIt of filteredItems"
						:key="itemIt.id"
						elevation="1"
						class="pa-3 mb-2 d-flex flex-row align-center justify-space-between"
					>
						<slot name="customPanel" :entity="itemIt" :headers="computedHeaders">
							<slot name="customPanelHeader" :entity="itemIt" :headers="computedHeaders">
								<entity-flat-list-header
									:entity="itemIt"
									:headers-override="computedHeaders"
									:no-edit="itemNoEdit"
									:no-delete="itemNoDelete"
									:show-extended-params="false"
									:multiple-value-filters="multipleValueFilters"
									class="mr-3 flex-grow-1"
									disable-actions
									@editManagedEntity="editDataTableItem"
									@deleteManagedEntity="deleteDataTableItem"
									@openExtendedParams="openExtendedParams"
								>
									<template v-slot:title>
										<slot
											name="customPanelHeaderTitle"
											:entity="itemIt"
											:headers="computedHeaders"
										></slot>
									</template>

									<template v-slot:detailsAnchor="{ anchorHeaders }">
										<slot
											name="customPanelHeaderDetailsAnchor"
											:entity="itemIt"
											:headers="anchorHeaders"
										></slot>
									</template>

									<template v-slot:details="{ headers }">
										<slot
											name="customPanelHeaderDetails"
											:entity="itemIt"
											:headers="headers"
										></slot>
									</template>

									<template v-slot:additionalDetailsAnchor="{ anchorHeaders }">
										<slot
											name="customPanelHeaderAdditionalDetailsAnchor"
											:entity="itemIt"
											:headers="anchorHeaders"
										></slot>
									</template>

									<template v-slot:additionalDetails="{ headers }">
										<slot
											name="customPanelHeaderAdditionalDetails"
											:entity="itemIt"
											:headers="headers"
										></slot>
									</template>

									<template v-slot:actions>
										<slot
											name="customPanelHeaderActions"
											:entity="itemIt"
											:headers="computedHeaders"
										>
										</slot>
									</template>

									<template
										v-for="customHeader in computedCustomHeader"
										v-slot:[`item.${customHeader.value}`]="{ item }"
									>
										<slot :name="[`custom.${customHeader.value}`]" :entity="item"></slot>
										<slot
											name="custom"
											:entity="item"
											:customHeaders="computedCustomHeader"
											:customHeader="customHeader"
										>
										</slot>
									</template>
								</entity-flat-list-header>

								<entity-management-actions
									:entity="itemIt"
									:permission-type="permissionType"
									:non-version-actions="nonVersionActions"
									:show-extended-params="actionsConfig.extendedParameters"
									:no-edit="itemNoEdit"
									:no-delete="itemNoDelete"
									:localization="actionsConfig.localization"
									:permission-print="printPermission"
									:temporal-custom-entity-editing="temporalCustomEntityEditing"
									:temporal-entity-allow-delete-only-first-version="
										temporalEntityAllowDeleteOnlyFirstVersion
									"
									:max-visible-actions="maxVisibleActions"
									:custom-actions="customActions"
									:custom-disable-rules="customDisableRules"
									:delete-permission-key="deletePermissionKey"
									:edit-permission-key="editPermissionKey"
									:edit-scenario-keys="getCurrentScenarioKey(itemIt, editScenarioKey)"
									:delete-scenario-keys="getCurrentScenarioKey(itemIt, deleteScenarioKey)"
									:tab-restriction="tabRestriction"
									:rollback-permission-key="rollbackPermissionKey"
									class="flex-grow-0"
									@rollbackDataTableItem="rollbackDataTableItem"
									@editDataTableItem="editDataTableItem"
									@deleteDataTableItem="deleteDataTableItem"
									@localizeDataTableItem="localizeDataTableItem"
									@openExtendedParams="openExtendedParams"
								>
									<template v-slot:entityManagementActionsPrepend="{ entity }">
										<slot name="entityManagementActionsPrepend" :entity="entity"></slot>
									</template>

									<template v-slot:entityManagementActionsAppend="{ entity }">
										<slot name="entityManagementActionsAppend" :entity="entity"></slot>
									</template>
								</entity-management-actions>
							</slot>
						</slot>
					</v-card>
				</template>
				<template v-else>
					<v-expansion-panels multiple>
						<v-expansion-panel v-for="itemIt of filteredItems" :key="itemIt.id">
							<slot name="customPanel" :entity="itemIt" :headers="computedHeaders">
								<v-expansion-panel-header
									hide-actions
									class="d-flex flex-row align-center justify-space-between"
								>
									<slot name="customPanelHeader" :entity="itemIt" :headers="computedHeaders">
										<entity-flat-list-header
											:entity="itemIt"
											:headers-override="computedHeaders"
											:no-edit="itemNoEdit"
											:no-delete="itemNoDelete"
											:show-extended-params="false"
											disable-actions
											:multiple-value-filters="multipleValueFilters"
											class="mr-3 flex-grow-1"
											@editManagedEntity="editDataTableItem"
											@deleteManagedEntity="deleteDataTableItem"
											@openExtendedParams="openExtendedParams"
										>
											<template v-slot:title>
												<slot
													name="customPanelHeaderTitle"
													:entity="itemIt"
													:headers="computedHeaders"
												></slot>
											</template>

											<template v-slot:detailsAnchor="{ anchorHeaders }">
												<slot
													name="customPanelHeaderDetailsAnchor"
													:entity="itemIt"
													:headers="anchorHeaders"
												></slot>
											</template>

											<template v-slot:details="{ headers }">
												<slot
													name="customPanelHeaderDetails"
													:entity="itemIt"
													:headers="headers"
												></slot>
											</template>

											<template v-slot:additionalDetailsAnchor="{ anchorHeaders }">
												<slot
													name="customPanelHeaderAdditionalDetailsAnchor"
													:entity="itemIt"
													:headers="anchorHeaders"
												></slot>
											</template>

											<template v-slot:additionalDetails="{ headers }">
												<slot
													name="customPanelHeaderAdditionalDetails"
													:entity="itemIt"
													:headers="headers"
												></slot>
											</template>

											<template v-slot:actions>
												<slot
													name="customPanelHeaderActions"
													:entity="itemIt"
													:headers="computedHeaders"
												></slot>
											</template>

											<template
												v-for="customHeader in computedCustomHeader"
												v-slot:[`item.${customHeader.value}`]="{ item }"
											>
												<slot :name="[`custom.${customHeader.value}`]" :entity="item"></slot>
												<slot
													name="custom"
													:entity="item"
													:customHeaders="computedCustomHeader"
													:customHeader="customHeader"
												>
												</slot>
											</template>
										</entity-flat-list-header>

										<entity-management-actions
											:entity="itemIt"
											:permission-type="permissionType"
											:non-version-actions="nonVersionActions"
											:show-extended-params="actionsConfig.extendedParameters"
											:no-edit="itemNoEdit"
											:no-delete="itemNoDelete"
											:localization="actionsConfig.localization"
											:temporal-custom-entity-editing="temporalCustomEntityEditing"
											:tab-restriction="tabRestriction"
											:temporal-entity-allow-delete-only-first-version="
												temporalEntityAllowDeleteOnlyFirstVersion
											"
											:max-visible-actions="maxVisibleActions"
											:custom-actions="customActions"
											:delete-permission-key="deletePermissionKey"
											:edit-permission-key="editPermissionKey"
											:permission-print="printPermission"
											:edit-scenario-keys="getCurrentScenarioKey(itemIt, editScenarioKey)"
											:delete-scenario-keys="getCurrentScenarioKey(itemIt, deleteScenarioKey)"
											:rollback-permission-key="rollbackPermissionKey"
											:custom-disable-rules="customDisableRules"
											class="flex-grow-0"
											@rollbackDataTableItem="rollbackDataTableItem"
											@editDataTableItem="editDataTableItem"
											@deleteDataTableItem="deleteDataTableItem"
											@localizeDataTableItem="localizeDataTableItem"
											@openExtendedParams="openExtendedParams"
										>
											<template v-slot:entityManagementActionsPrepend="{ entity }">
												<slot name="entityManagementActionsPrepend" :entity="entity"></slot>
											</template>

											<template v-slot:entityManagementActionsAppend="{ entity }">
												<slot name="entityManagementActionsAppend" :entity="entity"></slot>
											</template>
										</entity-management-actions>
									</slot>
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<slot
										name="customPanelContent"
										:entity="itemIt"
										:headers="computedHeaders"
									></slot>
								</v-expansion-panel-content>
							</slot>
						</v-expansion-panel>
					</v-expansion-panels>
				</template>
			</template>
			<template v-else>
				<v-card elevation="1" class="d-flex py-3">
					<div class="mx-auto">{{ $t('app.label.NO_DATA') }}</div>
				</v-card>
			</template>
			<div
				v-if="entities && entities.length > 0"
				v-observe-visibility="handleVisibilityChange"
			></div>
			<div v-if="loading" class="d-flex flex-row align-center justify-center py-3">
				<v-progress-circular indeterminate color="primary" />
			</div>
		</template>

		<slot name="entityDataTableAppend"></slot>

		<user-interface-debug hide-props>
			<div>
				{{
					$t('app.label.TABLE_CONFIG_NAME', {
						name: entityHeadersName,
					})
				}}
			</div>
		</user-interface-debug>
		<entity-dialog
			v-if="deleteEntityDialogVisible"
			v-model="deleteEntityDialogVisible"
			width="440"
			:title="$t('app.label.tmo.DELETE_PRICE_RATE')"
			@close="hideDialog"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{ `${$t('app.pricing.tmo.DELETE_MESSAGE')}` }}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="error"
								@click="onDeleteClick"
							>
								{{ $t('app.dynamic.buttonNames.Delete') }}
							</v-btn>
						</div>
						<v-btn
							class="entity-confirmation-dialog__confirm-dialog outline"
							outlined
							@click="hideDialog"
						>
							{{ $t('app.dynamic.buttonNames.Cancel') }}
						</v-btn>
					</div>
				</div>
			</div>
		</entity-dialog>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityIdField from '../commons/EntityIdField';
import EntityDataTableColumnFilteringMenu from './EntityDataTableColumnFilteringMenu';
import icons from '../../utils/mixins/icons/icons-configuration';
import EntityManagementActions from './EntityManagementActions';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import ComputedItem from '../../utils/mixins/ComputedItem';
import Fuse from 'fuse.js';
import cloneDeep from 'lodash-es/cloneDeep';
import set from 'lodash-es/set';
import EntityDataTableInlineEditingField from '@/components/commons/EntityDataTableInlineEditingField';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import EntityDataTableSearch from '@/components/commons/EntityDataTableSearch';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityValueRender from '@/components/commons/EntityValueRender';
import get from 'lodash-es/get';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint';
import {
	EDT_IMMUTABLE_COLS_INJECT,
	EDT_TEMPORAL_COLS_INJECT,
	EVR_VALUE_TYPES,
} from '@/components/commons/_CommonsHelpers';
import { EventBus } from '@/plugins/event-bus';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { MPG_PERIOD_TYPE } from '@/utils/mixins/enums/tmo/mpg';
import { SCENARIO_KEYS_ENUM } from '@/utils/mixins/enums/permissions/scenarioKeysEnum';

export default {
	name: 'EntityDataTable',
	components: {
		EntityDataTableSearchChip,
		EntityDataTableSearch,
		EntityRouterLink,
		EntityFlatListHeader,
		UserInterfaceDebug,
		TooltipButtonWrapper,
		EntityDataTableInlineEditingField,
		EntityValueRender,
		EntityManagementActions,
		EntityDataTableColumnFilteringMenu,
		EntityIdField,
		EntitySecureButton,
		EntityDialog,
		EntityFormFieldHint,
	},
	mixins: [icons, ComputedItem],
	props: {
		entityHeadersName: {
			type: String,
		},
		entities: {
			type: Array,
			required: true,
		},
		search: {
			type: String,
		},
		disableSearch: {
			type: Boolean,
			default: false,
		},
		searchDelay: {
			type: Number,
			default: 0,
		},
		hideModifyActions: {
			type: Boolean,
			default: false,
		},
		hideSearchRow: {
			type: Boolean,
			default: false,
		},
		disableRouterLink: {
			type: Boolean,
		},
		plain: {
			type: Boolean,
			default: false,
		},
		showSelect: {
			type: Boolean,
		},
		singleSelect: {
			type: Boolean,
		},
		showDeletedTable: {
			type: Boolean,
			default: false,
		},
		tabRestriction: {
			type: String,
		},
		dense: {
			type: Boolean,
		},
		nonVersionActions: {
			type: Boolean,
		},
		groupBy: {
			type: String,
		},
		itemNoEdit: {
			type: Boolean,
		},
		itemNoDelete: {
			type: Boolean,
		},
		showExpand: {
			type: Boolean,
		},
		singleExpand: {
			type: Boolean,
			default: false,
		},
		allItemsExpanded: {
			type: Boolean,
		},
		entityTemporal: {
			type: Boolean,
		},
		noPadding: {
			type: Boolean,
		},
		loading: {
			type: Boolean,
		},
		utcTime: {
			type: Boolean,
		},
		sortedBy: {
			type: String,
		},
		sortedDesc: {
			type: Boolean,
		},
		temporalCustomEntityEditing: {
			type: Boolean,
		},
		temporalEntityAllowDeleteOnlyFirstVersion: {
			type: Boolean,
		},
		externalPagination: {
			type: Boolean,
		},
		entityHeadersOverride: {
			type: [Array, Object],
		},
		entityType: {
			type: String,
		},
		autoInjectCommonFields: {
			type: Boolean,
			default: true,
		},
		autoInjectActions: {
			type: Boolean,
			default: true,
		},
		total: {
			type: Number,
		},
		customTable: {
			type: Boolean,
			default: false,
		},
		permissionType: {
			//for non-versionable entities
			type: String,
		},
		serverItemsLength: {
			type: Number,
			default: -1,
		},
		defaultItemsPerPage: {
			type: Number,
			default: null,
		},
		hidePagination: {
			type: Boolean,
		},
		hideColumnFiltering: {
			type: Boolean,
		},
		hideColumnHeaders: {
			type: Boolean,
		},
		hideRefreshButton: {
			type: Boolean,
		},
		maxVisibleActions: {
			type: Number,
		},
		nonLined: {
			type: Boolean,
			default: false,
		},
		nonLinedColored: {
			type: Boolean,
			default: false,
		},
		customActions: {
			type: Array,
		},
		customFuseOptions: {
			type: Object,
		},
		printPermission: {
			type: String,
		},
		selectedItems: {
			type: Array,
		},
		tableConfigKey: {
			type: String,
		},
		fetchReferences: {
			type: Boolean,
		},
		customDisableRules: {
			type: Object,
		},
		renderBoolAsIcon: {
			type: Boolean,
			default: true,
		},
		enableMultiEditing: {
			type: Boolean,
			default: false,
		},
		disableManageabilityCheck: {
			type: Boolean,
			default: false,
		},
		page: {
			type: Number,
		},
		renderAsExpandableList: {
			type: Boolean,
			default: false,
		},
		renderAsExpandableListNoExpand: {
			type: Boolean,
			default: false,
		},
		showPrintAction: {
			type: Boolean,
			default: false,
		},
		customItemFilterFunction: {
			type: Function,
		},
		multipleValueFilters: {
			type: Object,
		},
		showHeader: {
			type: Boolean,
			default: true,
		},
		itemClassFunction: {
			type: Function,
		},
		deletePermissionKey: {
			type: String,
		},
		editPermissionKey: {
			type: String,
		},
		deleteScenarioKey: {
			type: String,
		},
		editScenarioKey: {
			type: String,
		},
		rollbackPermissionKey: {
			type: String,
		},
		rowErrors: {
			type: Array,
		},
		hideDeletePayloadButton: {
			type: Boolean,
			default: true,
		},
		groupValuesHeaderName: {
			type: String,
			default: null,
		},
		dynamicHideHeaderConfiguration: {
			type: Object,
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
		shortFallCharge: {
			type: String,
		},
		showModifyActionForSubItems: {
			type: Boolean,
		},
		disableEdit: {
			type: Boolean,
		},
		isTextTruncate: {
			type: Boolean,
			default: false,
		},
		isMultiline: {
			type: Boolean,
			default: false,
		},
		hideTooltip: {
			type: Boolean,
			default: false,
		},
		disabledHeaderCheckbox: {
			type: Boolean,
			default: false,
		},
		hideIf: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			dataTableOptions: {},
			selected: [],
			rowSelected: [],
			confHeaders: [],
			fuseOptions: {
				shouldSort: true,
				tokenize: true,
				findAllMatches: true,
				threshold: 0.1,
				location: 0,
				distance: 500,
				maxPatternLength: 32,
				minMatchCharLength: 1,
				keys: [],
			},
			expandedItems: [],
			enableInlineEditing: false,
			inlineEditingMode: false,
			inlineEditingFields: {},
			actionsConfig: {},
			pageForPanelView: 1,
			groupItems: [
				this.$t('app.label.categories.NEWLY_ADDED'),
				this.$t('app.label.categories.EXISTING'),
				// eslint-disable-next-line @intlify/vue-i18n/no-missing-keys
				this.$t('app.label.categories.DELETED'),
				// eslint-disable-next-line @intlify/vue-i18n/no-missing-keys
				this.$t('app.label.categories.MODIFIED'),
			],
			deleteEntityDialogVisible: false,
		};
	},
	computed: {
		...mapGetters('catalog', ['getDisplayVersioningGlobally', 'getStoreReferenceValue']),
		...mapGetters('versioning', ['getChangeRequestById']),
		...mapGetters('dictionary', ['getDictionaryListValueText']),
		...mapGetters('applicationState', ['getTextMaxLength']),

		computedHeaderClass() {
			if (this.renderAsExpandableList) {
				return 'px-3 py-2 v-card v-sheet theme--light elevation-1 mb-2';
			}
			return '';
		},
		computedHeaderMainRowClass() {
			let result = 'd-flex flex-row justify-space-between align-center';

			if (!this.noPadding) {
				result += ' mx-2';
			}

			result += this.renderAsExpandableList ? ' py-1' : ' pb-7 pt-1';

			return result;
		},
		computedTableStyle() {
			let style = '';

			if (this.showSumInFooter) {
				style += ' font-weight-bold';
			}

			if (this.plain) {
				style += ' elevation-0 plain-table-header';
			}

			if (this.nonLined) {
				style += ' non-lined';
			}

			if (this.nonLinedColored) {
				style += ' non-lined-colored';
			}

			if (!this.noPadding) {
				style += ' mx-2';
			}

			if (this.layoutFixed) {
				style += ' fixed-table';
			}
			return style;
		},
		computedHeaders() {
			return this.confHeaders
				.map((el) => {
					let text = this.$t(`app.dynamic.fields.${el.text}`);
					if (el.textPrefix) {
						const prefix = this.$t(`app.dynamic.fields.${el.textPrefix}`);
						text = `${prefix} / ${text}`;
					}
					return {
						...el,
						text: text,
						sortable:
							el['sortable'] !== undefined && el['sortable'] != null
								? el['sortable']
								: !['reference', 'storeReference', 'object', 'json'].includes(el.type) ||
								  (el.type === 'object' && !this.externalPagination),
					};
				})
				.filter((el) => {
					if (this.renderAsExpandableList && el.value === '__ACTION__') return false;
					if (this.getDisplayVersioningGlobally && el.value === 'changeRequestId') return true;
					let dynamicHide = get(this.dynamicHideHeaderConfiguration, el.value);
					if (dynamicHide !== null && dynamicHide !== undefined) {
						this.dynamicHideHeaders(dynamicHide);
					}

					return el.display;
				});
		},
		computedFilterHeaders() {
			return this.confHeaders.filter((el) => {
				let dynamicHide = get(this.dynamicHideHeaderConfiguration, el.value);
				if (dynamicHide !== null && dynamicHide !== undefined) {
					this.dynamicHideHeaders(dynamicHide);
				}
				return true;
			});
		},
		indexedItems() {
			return this.entities.map((item, index) => ({
				uniqueId: `${item.id}_${index}`,
				showAllValues: false,
				...item,
			}));
		},
		filteredItems() {
			if (this.externalPagination) {
				if (this.customItemFilterFunction !== null && this.customItemFilterFunction !== undefined) {
					return this.indexedItems.filter((el) => this.customItemFilterFunction(el));
				}

				return this.indexedItems;
			}

			let fuse = new Fuse(this.indexedItems, this.fuseOptions);
			let result = [];

			if (this.search && this.search !== '') {
				let fuseResult = fuse.search(this.search);

				for (const el of fuseResult) {
					result.push(el.item);
				}
			} else {
				result = this.indexedItems;
			}

			if (this.customItemFilterFunction !== null && this.customItemFilterFunction !== undefined) {
				return result.filter((el) => this.customItemFilterFunction(el));
			}

			return result;
		},
		computedCustomHeader() {
			return this.computedHeaders.filter((el) => {
				if (el.custom || el.type === 'custom') {
					return true;
				}
			});
		},
		computedStoreReferenceColumns() {
			return this.computedHeaders.filter((el) => {
				if (el.type != null && el.type === 'storeReference') {
					return true;
				}
				if (
					el.type != null &&
					el.type === 'reference' &&
					el.referenceType &&
					TypeMetaFactory?.getMeta(el.referenceType)?.stored
				) {
					return true;
				}
			});
		},
		computedListValueColumns() {
			return this.computedHeaders.filter((el) => {
				if (el.type && el.type === 'list' && !el.multiple) {
					return true;
				}
			});
		},
		computedBusinessColumns() {
			return this.computedHeaders.filter((el) => {
				return el.type && EVR_VALUE_TYPES.includes(el.type);
			});
		},
		computedVersioningColumns() {
			return this.computedHeaders.filter((el) => {
				if (el.value.includes('changeRequestId')) {
					return true;
				}
			});
		},
		computedInlineEditingFields() {
			return this.inlineEditingFields;
		},
		computedFooterOptions() {
			if (this.serverItemsLength > 500) {
				return {
					itemsPerPageOptions: [5, 10, 15, 50],
				};
			}

			return {
				itemsPerPageOptions: [5, 10, 15, 50, -1],
			};
		},
		hideDeleteButton(entity) {
			return entity?.hideDeleteBtn ?? this.itemNoEdit;
		},
	},
	watch: {
		dataTableOptions: {
			handler() {
				this.$emit('entityDataTableOptionsChange', this.dataTableOptions);
			},
			deep: true,
		},
		page: {
			handler(value) {
				this.dataTableOptions.page = value;
			},
		},
		entities: {
			handler() {
				if (this.entities && this.entities.length > 100) {
					console.error(
						'Search may perform slower due to high number of entities in the table. Recommended to switch to GraphQL.'
					);
				}
				this.addSearchEnrichmentItems();
				this.addSelectEnrichmentItems();
			},
			deep: true,
			immediate: true,
		},
		allItemsExpanded: {
			handler(value) {
				if (value) {
					this.expandedItems = this.indexedItems;
				} else if (this.expandedItems.length === this.indexedItems.length) {
					this.expandedItems = [];
				}
			},
			immediate: true,
		},
		expandedItems: {
			handler() {
				const switcherState = this.expandedItems.length === this.indexedItems.length;
				this.$emit('changeExpandedSwitcher', switcherState);
			},
		},
		entityHeadersName: {
			handler() {
				if (this.entityHeadersOverride) {
					if (Array.isArray(this.entityHeadersOverride)) {
						this.confHeaders = cloneDeep(this.entityHeadersOverride);
					} else {
						if (this.entityHeadersOverride['headers']) {
							this.confHeaders = cloneDeep(this.entityHeadersOverride['headers']);

							this.enableInlineEditing = this.entityHeadersOverride['enableInlineEditing'];

							this.actionsConfig['localization'] = this.entityHeadersOverride['enableLocalization'];
							this.actionsConfig['extendedParameters'] =
								this.entityHeadersOverride['enableExtendedParameters'];
						} else {
							console.error('Corrupted table configuration object');
						}
					}
				} else {
					let confTemp = ConfigurationFactory.get(this.entityHeadersName, 'ui');
					if (confTemp?.hideColumn) {
						confTemp = confTemp?.headers?.filter(
							(item) => item?.hideIf === this.hideIf || !item.hasOwnProperty('hideIf')
						);
					}
					if (Array.isArray(confTemp)) {
						this.confHeaders = cloneDeep(confTemp);
					} else {
						if (confTemp['headers']) {
							this.confHeaders = cloneDeep(confTemp['headers']);

							this.enableInlineEditing = confTemp['enableInlineEditing'];

							this.actionsConfig['localization'] = confTemp['enableLocalization'];
							this.actionsConfig['extendedParameters'] = confTemp['enableExtendedParameters'];
						} else {
							console.error('Corrupted table configuration object');
						}
					}
				}

				this.confHeaders = this.confHeaders.map((el) => {
					return {
						...el,
						cellClass: `${
							el.cellClass ? el.cellClass : ''
						} table-business-cell table-business-cell-${el.value}`,
						class: `${el.class ? el.class : ''} table-business-header table-business-header-${
							el.value
						}`,
					};
				});

				let immutableColsInject = cloneDeep(EDT_IMMUTABLE_COLS_INJECT);

				let immutableIndexesToRemove = [];

				for (const [index, col] of immutableColsInject.entries()) {
					let confOverride = this.confHeaders.find((val) => col.value === val.value);
					if (confOverride) {
						immutableIndexesToRemove.push(index);
					}
				}

				for (const el of immutableIndexesToRemove) {
					immutableColsInject.splice(el, 1);
				}

				let temporalColsInject = cloneDeep(EDT_TEMPORAL_COLS_INJECT);

				let temporalIndexesToRemove = [];

				for (const [index, col] of temporalColsInject.entries()) {
					let confOverride = this.confHeaders.find((val) => col.value === val.value);
					if (confOverride) {
						temporalIndexesToRemove.push(index);
					}
				}

				for (const el of temporalIndexesToRemove) {
					temporalColsInject.splice(el, 1);
				}

				if (this.autoInjectCommonFields) {
					if (this.entityType === 'immutable') {
						this.confHeaders.push(...immutableColsInject);
					} else if (this.entityType === 'temporal') {
						this.confHeaders.push(...temporalColsInject);
					}
				}

				if (this.autoInjectActions) {
					this.confHeaders.push({
						value: '__ACTION__',
						text: 'Actions',
						align: 'right',
						sortable: false,
						display: true,
						cellClass: 'pl-0 pr-1',
						width: '138px',
					});
				}

				this.fillInFuseKeys();
				this.addSearchEnrichmentItems();
			},
			immediate: true,
			deep: true,
		},
		selected: {
			handler(value) {
				this.$emit('entityDataTableRowSelected', value);
			},
			deep: true,
		},
		'$vuetify.breakpoint.name': {
			handler() {
				this.$forceUpdate();
			},
			deep: true,
		},
	},
	created() {
		EventBus.$on('entity-data-table-reset-selection', (event) => {
			if (event) {
				if (this.permissionType) {
					if (this.permissionType === event) {
						this.selected = cloneDeep([]);
					}
				} else {
					this.selected = cloneDeep([]);
				}
			}
			this.selected = cloneDeep([]);
		});
	},
	mounted() {
		if (this.defaultItemsPerPage) this.dataTableOptions.itemsPerPage = this.defaultItemsPerPage;
		if (this.selectedItems?.length) {
			this.updatedSelected(this.selectedItems);
		}
		this.fuseOptions = { ...this.fuseOptions, ...this.customFuseOptions };
	},
	methods: {
		computedTableItemStyle(entity) {
			if (this.rowErrors?.find((error) => error.id === entity.id)) {
				return 'row-error';
			}
			if (this.itemClassFunction) {
				return this.itemClassFunction(entity);
			}
			if (entity.deleted || this.showDeletedTable) return 'deleted-row';
		},
		updatedSelected(newValue) {
			const selectedItemIds = newValue.map((item) => item.id);
			this.selected = cloneDeep([]);

			this.rowSelected = this.indexedItems.filter((item) =>
				selectedItemIds.some((id) => item.id === id)
			);
		},
		addSearchEnrichmentItems() {
			if (this.externalPagination) return; //disable enrichments

			//add all object properties to search options
			if (this.entities[0]) {
				for (const [key] of Object.entries(this.entities[0])) {
					let lKey = key;
					if (this.fuseOptions.keys.indexOf(lKey) === -1) {
						lKey = lKey.replace(/[\[]\d[\]]/gm, '');
						this.fuseOptions.keys.push(lKey);
					}
				}
			}

			if (this.computedStoreReferenceColumns.length === 0 && this.computedListValueColumns === 0)
				return; //no columns to enrich

			for (const row of this.entities) {
				for (const el of this.computedStoreReferenceColumns) {
					if (!row[el.value]) continue;

					if (this.fuseOptions.keys.indexOf(el.value + '_search_storeRef') === -1) {
						this.fuseOptions.keys.push(el.value + '_search_storeRef');
					}
					let storeName = el.storeReferenceName ?? el.referenceType;

					if (!el['multiple']) {
						if (el.value && this.computedItem(row, el.value)) {
							let value = this.getStoreReferenceValue(storeName, this.computedItem(row, el.value));
							row[el.value + '_search_storeRef'] = value ? value.name : '';
						}
					} else {
						row[el.value + '_search_storeRef'] = '';

						for (const elem of this.computedItem(row, el.value)) {
							row[el.value + '_search_storeRef'] +=
								',' + this.getStoreReferenceValue(storeName, elem)['name'];
						}
					}
				}
				for (const el of this.computedListValueColumns) {
					if (!row[el.value]) continue;

					if (this.fuseOptions.keys.indexOf(el.value + '_search_listValue') === -1) {
						this.fuseOptions.keys.push(el.value + '_search_listValue');
					}

					row[el.value + '_search_listValue'] = this.getDictionaryListValueText(
						el.listName,
						this.computedItem(row, el.value)
					);
				}
			}
		},
		addSelectEnrichmentItems() {
			if (this.enableMultiEditing && !this.disableManageabilityCheck) {
				for (let entity of this.entities) {
					let manageable = ManageableEntityChecker.checkEntityManageable(entity, 'update');
					entity['__is_manageable'] = manageable['isManageable'];
				}
			}
		},
		itemExpand(entityExpanded) {
			this.$emit('itemExpand', entityExpanded);
		},
		dynamicHideHeaders(dynamicHide) {
			const dynamicHideResult = !dynamicHide(this.entity);
			return dynamicHideResult;
		},
		customCompare(a, b, isDesc) {
			if (isDesc) {
				if (b > a) return 1;
				if (b < a) return -1;
				return 0;
			}

			if (a > b) return 1;
			if (a < b) return -1;
			return 0;
		},
		customSort(items, index, isDesc) {
			if (this.confHeaders.find((x) => x.value === index[0])?.type === 'object') {
				const order = isDesc[0] ? 1 : -1;
				items.sort((a, b) => {
					const firstArr = a[index[0]]?.flatMap((x) => x.name) ?? [];
					const secondArr = b[index[0]]?.flatMap((y) => y.name) ?? [];
					const minLength = firstArr.length > secondArr.length ? firstArr.length : secondArr.length;
					let flag = 0;
					for (let i = 0; i < minLength; i++) {
						if (
							firstArr[i]?.toLocaleLowerCase() < secondArr[i]?.toLocaleLowerCase() ||
							!firstArr[i]
						) {
							flag = -1 * order;
							break;
						}
						if (
							firstArr[i]?.toLocaleLowerCase() > secondArr[i]?.toLocaleLowerCase() ||
							!secondArr[i]
						) {
							flag = 1 * order;
							break;
						}
					}
					return flag;
				});
			} else {
				items.sort((a, b) => {
					if (a === undefined) return -1; //Fast exit
					let xA = index[0] ? this.computedItem(a, index[0]) : this.computedItem(a, index);
					let xB = index[0] ? this.computedItem(b, index[0]) : this.computedItem(b, index);
					let xDesc = Array.isArray(isDesc) ? isDesc[0] : isDesc;
					if (xA === undefined) return xDesc ? -1 : 1; //Fast exit
					if (xB === undefined) return xDesc ? 1 : -1; //Fast exit
					return this.customCompare(xA, xB, xDesc);
				});
			}
			return items;
		},
		rollbackDataTableItem(entity) {
			this.$emit('initRollbackOfEntity', entity);
		},
		printDataTableItem(entity) {
			this.$emit('printDataTableItem', entity);
		},
		editDataTableItem(entity) {
			this.$emit('initEditingOfEntity', entity);
		},
		deleteDataTableItem(entity) {
			this.$emit('initRemovalOfEntity', entity);
		},
		localizeDataTableItem(entity) {
			this.$emit('initLocalizationOfEntity', entity);
		},
		fillInFuseKeys() {
			this.fuseOptions.keys = [];

			for (const field of this.confHeaders) {
				let value = field.value;
				this.fuseOptions.keys.push(value);
				if (field.type === 'object') {
					this.fuseOptions.keys.push(value + '.name');
				}
				if (value.match(/[\[]\d[\]]/gm)) {
					value = value.replace(/[\[]\d[\]]/gm, '');
					this.fuseOptions.keys.push(value);
				}
			}
		},
		refreshSourceData() {
			this.$emit('refreshDataTableData');
		},
		openExtendedParams(entity) {
			this.$emit('openExtendedParams', entity);
		},
		toggleInlineEditing() {
			this.inlineEditingMode = !this.inlineEditingMode;
		},
		changeInlineEditingField(item, field, value) {
			let resultingValue;
			if (field.type === 'number') {
				resultingValue = Number.parseInt(value);
			}
			set(this.inlineEditingFields, `${item.id}.${field.value}`, resultingValue);
			this.inlineEditingFields = cloneDeep(this.inlineEditingFields);
		},
		flushItemInlineEditChanges(field, event) {
			let payload = {
				id: event.entity.id,
				payload: event.patch,
				item: event.entity,
				parentId: event.parentId,
			};

			this.$emit('flushItemInlineEditChanges', payload);
		},
		toggleBulkEditingSelection() {
			this.$emit('dataTableToggleBulkEditing');
		},
		handleDoubleClick(event, row) {},
		handleVisibilityChange(event) {
			if (event) {
				this.$emit('loadMore', event);
			}
		},
		showDialog() {
			this.deleteEntityDialogVisible = true;
		},
		hideDialog() {
			this.deleteEntityDialogVisible = false;
		},
		onDeleteClick() {
			this.$emit('delete');

			this.hideDialog();
		},
		sumFooterValue() {
			if (this.shortFallCharge === MPG_PERIOD_TYPE.CHARGE_PERIOD) {
				let total = 0;
				this.filteredItems.map((item) => {
					total =
						total +
						item.subItems?.reduce((accumulator, object) => {
							return accumulator + (object[this.sumValue] ?? 0);
						}, 0);
				});
				return total?.toLocaleString('en-US', { minimumFractionDigits: 2 });
			} else {
				return this.filteredItems
					?.reduce((accumulator, object) => {
						return accumulator + (object[this.sumValue] ?? 0);
					}, 0)
					?.toLocaleString('en-US', { minimumFractionDigits: 2 });
			}
		},
		handleInitRemovalOfSubItemsEntity(entity) {
			this.$emit('initRemovalOfSubItemsEntity', entity);
		},
		handleInitEditingOfSubItemsEntity(entity) {
			this.$emit('initEditOfSubItemsEntity', entity);
		},
		getCurrentScenarioKey(entity, key) {
			if (entity && this.groupBy) {
				let response =
					entity[this.groupBy] === 0
						? [SCENARIO_KEYS_ENUM.NEW_ENTITY]
						: [SCENARIO_KEYS_ENUM.MODIFY_ENTITY];
				if (key) {
					response.push(key);
				}
				return response;
			}
			return [];
		},
	},
};
</script>

<style lang="scss">
.fixed-table table {
	table-layout: fixed;
}

.table-header {
	display: flex;
}
</style>
<style scoped>
>>> .deleted-row .table-business-cell .chip-text-color span {
	text-decoration: none !important;
}

>>> .deleted-row .table-business-cell span {
	text-decoration: line-through;
}

>>> .table-business-cell-eventClassCostBand div {
	display: flex;
	align-items: flex-start;
	flex-direction: column;
	margin-top: 5px;
	margin-bottom: 5px;
}

>>> .row-error {
	background-color: #e66c6c !important;
}

>>> .plain-table-header .v-data-table-header {
	background-color: #f5f5f5 !important;
}

>>> .non-lined table tbody tr td {
	border: none !important;
}

>>> .v-data-table .v-data-table__wrapper table tbody tr:hover {
	background-color: #c71a37 !important;
}

>>> .non-lined-colored table tbody tr td {
	border: none !important;
}

>>> .non-lined-colored table thead tr th:first-child {
	border-radius: 5px 0 0 5px !important;
}

>>> .non-lined-colored table thead tr th:last-child {
	border-radius: 0 5px 5px 0 !important;
}

>>> .non-lined-colored table thead tr th {
	border: none !important;
	padding-top: 10px !important;
	padding-bottom: 10px !important;
}

>>> .non-lined-colored table tbody tr:nth-child(even) {
	background-color: #f5f7fa !important;
}

>>> .non-lined-colored table thead tr {
	background-color: #edf1f5 !important;
}

/*Scroll fix*/
>>> .v-data-table__wrapper {
	padding: 1px !important;
}

>>> .subItems {
	padding: 0px !important;
}

>>> .modifySubItems {
	padding: 0px !important;
}

>>> .subItems .v-data-table {
	margin: 0px !important;
}

>>> .modifySubItems .v-data-table {
	margin: 0px !important;
}

>>> .subItems .v-data-table-header {
	display: none;
}

>>> .modifySubItems .v-data-table-header {
	display: none;
}

>>> .subItems .v-data-table table tbody tr td:first-child {
	padding-left: 60px;
}

>>> .modifySubItems .v-data-table table tbody tr td:first-child {
	padding-left: 60px;
}

>>> .subItems .v-data-table table tbody tr td:nth-child(2) {
	padding-left: 40px;
}

>>> .subItems .v-data-table table tbody tr td:nth-child(3) {
	padding-left: 35px;
}

>>> .subItems .v-data-table table tbody tr td:nth-child(4) {
	padding-left: 30px;
}

>>> .subItems .v-data-table table tbody tr td:nth-child(5) {
	padding-left: 25px;
}

>>> .existingSubItems .v-data-table table tbody tr td:nth-child(2) {
	padding-left: 40px !important;
}

>>> .existingSubItems .v-data-table table tbody tr td:nth-child(3) {
	padding-left: 35px !important;
}

>>> .subItems .v-data-table table tbody tr td {
	font-weight: lighter !important;
}

>>> .modifySubItems .v-data-table table tbody tr td {
	font-weight: lighter !important;
}

>>> .subItems .v-data-table table tbody tr:hover {
	background-color: #dddddd !important;
}

>>> .modifySubItems .v-data-table table tbody tr:hover {
	background-color: #dddddd !important;
}

>>> .black--text th:first-child {
	padding-left: 50px !important;
}

>>> .black--text th:last-child {
	padding-left: 10px !important;
}

>>> .v-data-footer {
	font-weight: normal !important;
}
</style>
