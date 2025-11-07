<template>
	<div>
		<div class="d-flex flex-row align-center justify-space-between">
			<div>
				<slot name="headerActions"></slot>
			</div>
			<div>
				<entity-data-table-search disable-search @input="$emit('searchInput', $event)">
					<template v-slot:search-chips>
						<tooltip-button-wrapper message="Expand All">
							<entity-data-table-search-chip
								:icon="globalIcons.actions.treeExpandAll"
								@click="expandAll"
							/>
						</tooltip-button-wrapper>

						<tooltip-button-wrapper message="Collapse All">
							<entity-data-table-search-chip
								:icon="globalIcons.actions.treeCollapseAll"
								@click="collapseAll"
							/>
						</tooltip-button-wrapper>

						<tooltip-button-wrapper :message="$t('app.tooltip.table.TABLE_FILTER_COLUMN_ACTION')">
							<entity-data-table-column-filtering-menu :entity-headers="confHeaders" chip />
						</tooltip-button-wrapper>

						<tooltip-button-wrapper :message="$t('app.tooltip.table.REFRESH')">
							<entity-data-table-search-chip
								:icon="globalIcons.refresh"
								@click="$emit('refreshTreeTableData')"
							/>
						</tooltip-button-wrapper>
					</template>
				</entity-data-table-search>
			</div>
		</div>
		<tree-table
			ref="tree"
			:value="entities"
			:expanded-keys="expandedKeys"
			:lazy="lazy"
			@node-expand="$emit('expand-node', $event)"
		>
			<column
				field="name"
				:expander="true"
				:header="$t(`app.dynamic.fields.${nameColumn.text}`)"
				:body-class="`body-2 p-treetable-name ${nameColumn.cellClass ? nameColumn.cellClass : ''}`"
				:header-class="`pigeon--text p-treetable-name-header font-weight-regular word-nowrap ${
					nameColumn.align ? 'text-' + nameColumn.align : ''
				} ${nameColumn.headerClass ? nameColumn.headerClass : ''}`"
			>
				<template v-slot:body="{ node }">
					<slot
						:name="[`item.${nameColumn.value}`]"
						:entity="node.data"
						:level="node.level"
						:header="nameColumn"
						:headers="confHeaders"
					>
						<!--						{{ `item.${nameColumn.value}` }}-->
						<slot name="item.namePrepend" :entity="node.data" :level="node.level"></slot>
						<entity-value-render :definition="nameColumn" :entity="node.data" fetch-reference />
						<!--						<span> {{ node.data.name }} {{ node.data.type }} </span>-->
					</slot>
				</template>
			</column>
			<column
				v-for="(header, index) of computedHeaders"
				:key="
					header.treeEntityType
						? `_${index}_${header.treeEntityType}_${header.value}`
						: `_${index}_${header.value}`
				"
				:field="header.treeEntityType ? `${header.treeEntityType}_${header.value}` : header.value"
				:expander="!!header.expander"
				:header="$t(`app.dynamic.fields.${header.text}`)"
				:body-class="`body-2 p-treetable-cell ${header.cellClass ? header.cellClass : ''} ${
					header.align ? 'text-' + header.align : ''
				}`"
				:header-class="`pigeon--text font-weight-regular word-nowrap ${
					header.align ? 'text-' + header.align : ''
				} ${header.headerClass ? header.headerClass : ''}`"
			>
				<template v-slot:body="{ node }">
					<slot
						name="cell"
						:entity="node.data"
						:level="node.level"
						:header="header"
						:headers="confHeaders"
					>
						<template v-if="header.value === '__ACTION__'">
							<template
								v-if="
									actionsLevel === null || actionsLevel === undefined || actionsLevel === node.level
								"
							>
								<div class="d-flex flex-row align-center justify-end">
									<entity-management-actions
										:entity="node.data"
										:permission-type="node.data.type"
										:show-extended-params="showExtendedParams"
										:localization="showLocalization"
										@editDataTableItem="editDataTableItem"
										@deleteDataTableItem="deleteDataTableItem"
										@localizeDataTableItem="localizeDataTableItem"
										@openExtendedParams="openExtendedParams"
									>
										<template v-slot:actions="{ entityManageableFn, disabledFn }">
											<slot
												name="actions"
												:entity="node.data"
												:entityManageableFn="entityManageableFn"
												:level="node.level"
												:disabledFn="disabledFn"
												:header="header"
												:headers="confHeaders"
												:node="node"
											></slot>
										</template>
									</entity-management-actions>
								</div>
							</template>
						</template>
						<template v-else-if="header.value.includes('changeRequestId')">
							<slot name="item.changeRequestId" :entity="node.data">
								<versioning-change-request-chips
									:entity="node.data"
									:change-request-id="node.data.changeRequestId"
									display-change-request
									display-branch
								/>
							</slot>
						</template>
						<template v-else-if="header.treeEntityType">
							<template v-if="node.data.type === header.treeEntityType">
								<slot
									:name="[`item.${header.treeEntityType}_${header.value}`]"
									:entity="node.data"
									:level="node.level"
									:header="header"
									:headers="confHeaders"
								>
									<!--								{{ `item.${header.treeEntityType}.${header.value}` }}-->
									<entity-value-render :definition="header" :entity="node.data" fetch-reference />
								</slot>
							</template>
							<template v-else></template>
						</template>
						<template v-else>
							<slot
								:name="[`item.${header.value}`]"
								:entity="node.data"
								:level="node.level"
								:header="header"
								:headers="confHeaders"
							>
								<!--							{{`item.${header.value}`}}-->
								<entity-value-render :definition="header" :entity="node.data" fetch-reference />
							</slot>
						</template>
					</slot>
				</template>
			</column>
		</tree-table>
	</div>
</template>

<script>
import TreeTable from 'primevue/treetable';
import Column from 'primevue/column';
import EntityValueRender from '@/components/commons/EntityValueRender';
import EntityDataTableColumnFilteringMenu from '@/components/commons/EntityDataTableColumnFilteringMenu';
import cloneDeep from 'lodash-es/cloneDeep';
import EntityManagementActions from '@/components/commons/EntityManagementActions';
import EntityDataTableSearch from '@/components/commons/EntityDataTableSearch';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';
import {
	EDT_IMMUTABLE_COLS_INJECT,
	EDT_TEMPORAL_COLS_INJECT,
} from '@/components/commons/_CommonsHelpers';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import isArray from 'lodash-es/isArray';

export default {
	name: 'EntityTreeDataTable',
	components: {
		VersioningChangeRequestChips,
		EntityDataTableSearchChip,
		TooltipButtonWrapper,
		EntityDataTableSearch,
		EntityManagementActions,
		EntityDataTableColumnFilteringMenu,
		EntityValueRender,
		TreeTable,
		Column,
	},
	props: {
		headersOverride: {
			type: [Object, Array],
		},
		headersName: {
			type: String,
		},
		entities: {
			type: Array,
		},
		loading: {
			type: Boolean,
		},
		nameColumnKey: {
			type: String,
			default: 'name',
		},
		injectActions: {
			type: Boolean,
			default: true,
		},
		injectVersioning: {
			type: Boolean,
			default: true,
		},
		lazy: {
			type: Boolean,
		},
		entityType: {
			type: String,
			default: 'temporal',
		},
		actionsLevel: {
			type: Number,
		},
		showExtendedParams: {
			type: Boolean,
		},
		showLocalization: {
			type: Boolean,
		},
		injectedFieldsPrefixOverride: {
			type: String,
		},
	},
	data() {
		return {
			confHeaders: [],
			nameColumn: {},
			expandedKeys: {},
			injectedFieldsPrefix: null,
		};
	},
	computed: {
		computedHeaders() {
			return this.confHeaders.filter(
				(el) => el.display && (el.value !== this.nameColumnKey || el.treeEntityType)
			);
		},
	},
	watch: {
		headersOverride: {
			handler(newValue, oldValue) {
				this.init();
			},
			deep: true,
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {
			if (this.headersOverride) {
				this.confHeaders = cloneDeep(this.headersOverride);
			} else {
				let confTemp = ConfigurationFactory.get(this.headersName, 'ui');
				if (isArray(confTemp)) {
					this.confHeaders = cloneDeep(confTemp);
				} else {
					this.confHeaders = cloneDeep(confTemp.headers);
					if (confTemp.injectedFieldsPrefix) {
						this.injectedFieldsPrefix = confTemp.injectedFieldsPrefix;
					}
					if (this.injectedFieldsPrefixOverride) {
						this.injectedFieldsPrefix = this.injectedFieldsPrefixOverride;
					}
				}
			}

			this.nameColumn = this.confHeaders
				? this.confHeaders.find((el) => el.value === this.nameColumnKey && !el.treeEntityType)
				: {};

			this.confHeaders = this.confHeaders.filter((el) => el.value !== 'name');

			if (this.injectVersioning) {
				let fieldsToInject;

				if (this.entityType === 'temporal') {
					fieldsToInject = cloneDeep(EDT_TEMPORAL_COLS_INJECT);
				} else if (this.entityType === 'immutable') {
					fieldsToInject = cloneDeep(EDT_IMMUTABLE_COLS_INJECT);
				}

				if (this.injectedFieldsPrefix) {
					for (let field of fieldsToInject) {
						field.value = `${this.injectedFieldsPrefix}.${field.value}`;
					}
				}

				this.confHeaders.push(...fieldsToInject);
			}

			if (this.injectActions) {
				this.confHeaders.push({
					value: '__ACTION__',
					text: 'Actions',
					align: 'right',
					sortable: false,
					display: true,
					cellClass: 'pl-0 pr-1',
				});
			}
		},
		expandAll() {
			for (let node of this.entities) {
				this.expandNode(node);
			}

			this.expandedKeys = { ...this.expandedKeys };
		},
		collapseAll() {
			this.expandedKeys = {};
		},
		expandNode(node) {
			if (node.children && node.children.length) {
				this.expandedKeys[node.key] = true;

				for (let child of node.children) {
					this.expandNode(child);
				}
			}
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
		openExtendedParams(entity) {
			this.$emit('openExtendedParams', entity);
		},
	},
};
</script>

<style scoped>
@import '~primeicons/primeicons.css';
@import '~primevue/resources/themes/md-light-indigo/theme.css';
@import './entity-tree-data-table.css';
/*@import '~primevue/resources/primevue.min.css';*/

>>> .p-treetable-name {
	min-width: 250px !important;
	display: flex;
	flex-direction: row;
	flex-wrap: nowrap;
	align-items: center !important;
	min-height: 100% !important;
	height: 100% !important;
}

>>> .p-treetable-name-header {
	min-width: 250px !important;
}

>>> .p-treetable-cell {
}

>>> .p-treetable {
	font-family: inherit !important;
}

>>> .p-treetable-tbody > tr {
	border-bottom: 1px solid rgba(98, 109, 130, 0.2) !important;
	border-top: none !important;
	border-left: none !important;
	border-right: none !important;
}

>>> .p-treetable-tbody > tr > td {
	border: none !important;
	padding: 10px 10px !important;
	font-size: 0.875rem !important;
}

>>> .p-treetable-thead > tr {
	border-bottom: 1px solid rgba(98, 109, 130, 0.2) !important;
	border-top: none !important;
	border-left: none !important;
	border-right: none !important;
}

>>> .p-treetable-thead > tr > th {
	border: none !important;
	font-size: 0.75rem !important;
}

>>> .p-treetable-wrapper {
	overflow-x: auto !important;
}

>>> .p-treetable-wrapper > table {
	border: none !important;
	table-layout: auto !important;
}
</style>
