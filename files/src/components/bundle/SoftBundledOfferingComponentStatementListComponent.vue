<template>
	<v-container fluid class="pa-0 ma-0">
		<v-row>
			<v-col>
				<div class="py-2 my-2 text-h6">
					{{ $t('app.label.BUNDLE_COMPONENT_STATEMENTS') }}
				</div>
				<entity-creation-button
					:label="`${$t('app.label.ADD')} ${entityName}`"
					:parent-entity="parentEntity"
					permission-type="SoftBundledOfferingComponentStatement"
					@create="initAddItem"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<template v-for="itemStatement in entityItems">
					<v-card :key="itemStatement.id" class="ml-2 mb-2 mr-2 inner-card-shadow">
						<entity-flat-list-header
							:entity="itemStatement"
							:headers-override="headers"
							hide-title
							:no-edit="noEdit"
							:no-delete="noDelete"
							class="mb-2"
							@deleteManagedEntity="initRemoveItem(itemStatement)"
						>
							<template v-slot:item.valueFormatted="{ item, header }">
								<business-rule-statement-value-render :entity="item" :definition="header" />
							</template>

							<template v-slot:item.variableRef="{ item, header }">
								<business-rule-statement-variable-render :entity="item" :definition="header" />
							</template>
						</entity-flat-list-header>
					</v-card>
				</template>
			</v-col>
		</v-row>

		<entity-dialog
			v-model="entityDialog"
			:width="400"
			:title="$t('app.label.ADD') + ' ' + $t('app.entity.STATEMENT')"
			@close="discardAddModifyItem"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<business-rule-statement-management-component
					v-if="entityDialog"
					action-override="create"
					entity-type-override="SoftBundledOfferingComponentStatement"
					:parent-entity-id-override="parentEntity.id"
					:variable-default-values="{ variableType: 'PRODUCT_OFFERING_CHARACTERISTIC' }"
					@update="requestClosureConfirmation(true)"
					@entityCreated="handleItemAdded"
					@discard="discardAddModifyItem"
				/>
			</template>
		</entity-dialog>

		<entity-delete
			:entity-delete-dialog="removeEntityDialog"
			:entity-short-name="entityName"
			:entity-repository-name="entityRepositoryName"
			:parent-entity-id="parentEntity.id"
			:entity="tempEntity"
			@disapprove-deletion="discardRemoveItem"
			@entityDeleted="handleItemRemoved"
		/>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityCreationButton from '../commons/EntityCreationButton';
import EntityDelete from '../commons/EntityDelete';
import EntityDialog from '@/components/commons/EntityDialog';
import BusinessRuleStatementManagementComponent from '@/components/business-rule/business-policy-statement/BusinessRuleStatementManagementComponent';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';
import BusinessRuleStatementValueRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementValueRender';
import BusinessRuleStatementVariableRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementVariableRender';

export default {
	name: 'SoftBundledOfferingComponentStatementListComponent',
	components: {
		BusinessRuleStatementManagementComponent,
		EntityDialog,
		EntityDelete,
		EntityCreationButton,
		EntityFlatListHeader,
		BusinessRuleStatementValueRender,
		BusinessRuleStatementVariableRender,
	},
	props: {
		entityRepositoryName: {
			type: String,
		},
		entityFormConfigName: {
			type: String,
		},
		entityName: {
			type: String,
		},
		entityChangeRequestId: {
			type: String,
		},
		parentEntity: {
			type: Object,
		},
		parentEntityIdKey: {
			type: String,
		},
		noEdit: {
			type: Boolean,
			default: false,
		},
		noDelete: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			entityItems: [],
			entityDialog: false,
			removeEntityDialog: false,
			tempEntity: null,
			tempAction: 'create',
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
					linkRouteName: 'rule-statement',
				},
				{
					value: 'variableType',
					text: 'Variable Type',
					align: 'left',
					listName: 'BusinessPolicyRuleStatementVariableType',
					type: 'list',
					display: false,
				},
				{
					value: 'variableRef',
					text: 'Variable Ref',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'operator',
					text: 'Operator',
					align: 'left',
					listName: 'businessPolicyStatementOperator',
					type: 'list',
					display: true,
					additionalDetails: true,
				},
				{
					value: 'valueFormatted',
					text: 'Value',
					align: 'left',
					type: 'custom',
					display: true,
					additionalDetails: true,
				},
				{
					value: 'value',
					text: 'Value Raw',
					type: 'json',
					display: false,
					additionalDetails: true,
				},
				{
					value: 'isIgnoreSubCategories',
					text: 'Ignore Sub Categories',
					type: 'bool',
					align: 'left',
					display: false,
					additionalDetails: true,
				},
			],
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
	},
	watch: {
		entityRepositoryName: {
			handler() {
				this.fetch();
			},
			immediate: true,
		},
		parentEntity: {
			handler() {
				this.fetch();
			},
			immediate: true,
			deep: true,
		},
	},
	methods: {
		fetch() {
			RepositoryFactory.get(this.entityRepositoryName)
				.getMergedByCRId({
					changeRequestId: this.entityChangeRequestId,
					parentId: this.parentEntity.id,
				})
				.then((response) => {
					this.entityItems = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					//
				});
		},
		initAddItem() {
			this.entityDialog = true;
		},
		initModifyItem(item) {
			this.tempEntity = Object.assign({}, item);
			this.entityDialog = true;
		},
		initRemoveItem(item) {
			this.tempEntity = Object.assign({}, item);
			this.removeEntityDialog = true;
		},
		discardAddModifyItem() {
			this.entityDialog = false;
			this.tempEntity = null;
		},
		discardRemoveItem() {
			this.removeEntityDialog = false;
			this.tempEntity = null;
		},
		handleItemAdded() {
			this.entityDialog = false;
			this.tempEntity = null;
			this.fetch();
		},
		handleItemModified() {
			this.entityDialog = false;
			this.tempEntity = null;
			this.fetch();
		},
		handleItemRemoved() {
			this.removeEntityDialog = false;
			this.tempEntity = null;
			this.fetch();
		},
	},
};
</script>

<style scoped></style>
