<template>
	<div elevation="1" class="d-flex flex-column pa-2 v-card v-sheet theme--light elevation-1">
		<entity-list
			permission-type="BusinessPolicyStatement"
			item-no-edit
			item-no-delete
			:card-wrapper="false"
			disable-router-link
			entity-type="immutable"
		>
			<template v-slot:customCreationHeader>
				<entity-creation-button
					permission-type="BusinessPolicyStatement"
					entity-type-name="BusinessPolicyStatement"
					@create="createNewEntity"
				/>
			</template>

			<template v-slot:customTableCol="{ entity, customHeader }">
				<business-rule-statement-value-render
					v-if="customHeader.value === 'valueFormatted'"
					:entity="entity"
					:definition="customHeader"
				/>

				<template v-else-if="customHeader.value === 'variableRef'">
					<business-rule-statement-variable-render :entity="entity" :definition="customHeader" />
				</template>
			</template>

			<template v-slot:entityManagementActionsPrepend="{ entity }">
				<entity-management-actions
					permission-type="BusinessPolicyStatement"
					:entity="entity"
					@editManagedEntity="initEditingOfEntity(entity)"
					@deleteManagedEntity="initRemovalOfEntity(entity)"
				/>
			</template>
		</entity-list>

		<entity-dialog
			v-model="dialog"
			details-fields-name="formBusinessPolicyStatement"
			action="create"
			action-title-localization-key="app.label.CREATION"
			entity-type="BusinessPolicyRuleStatement"
			@close="discardEntityDetailsDialog"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<business-rule-statement-management-component
					v-if="dialog"
					action-override="create"
					@entityCreated="entityCreated"
					@discard="discardEntityDetailsDialog"
					@update="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="editDialog"
			entity-type="BusinessPolicyRuleStatement"
			action="edit"
			@close="discardEntityEditDetailsDialog"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<business-rule-statement-management-component
					v-if="editDialog"
					action-override="edit"
					:input-entity="tempEntity"
					@entitySaved="entitySaved"
					@discard="discardEntityEditDetailsDialog"
					@update="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			entity-short-name="Statement"
			entity-repository-name="repoBusinessPolicyStatement"
			:card-wrapper="false"
			:show-title="false"
			@disapprove-deletion="discardRemovalOfEntity"
			@entityDeleted="entityDeleted"
		/>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import EntityDelete from '@/components/commons/EntityDelete';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityList from '@/components/commons/EntityList';
import EntityManagementActions from '@/components/commons/EntityManagementActions';
import BusinessRuleStatementManagementComponent from '@/components/business-rule/business-policy-statement/BusinessRuleStatementManagementComponent';
import BusinessRuleStatementValueRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementValueRender';
import BusinessRuleStatementVariableRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementVariableRender';

export default {
	name: 'BusinessRuleStatementListComponent',
	components: {
		BusinessRuleStatementVariableRender,
		BusinessRuleStatementValueRender,
		BusinessRuleStatementManagementComponent,
		EntityManagementActions,
		EntityList,
		EntityDialog,
		EntityCreationButton,
		EntityDelete,
	},
	mixins: [GlobalTabsMixin],
	data: () => ({
		dialog: false,
		editDialog: false,
		search: null,
		loading: false,
		entities: [],
		tempEntity: null,
		subscription: null,
		actionOverride: 'create',
		tempDeleteEntity: null,
		entityDeleteDialog: false,
	}),
	created() {
		this.subscription = this.$store.subscribe((mutation) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.fetch();
			}
		});
	},
	beforeDestroy() {
		this.subscription();
	},
	activated() {
		this.dialog = false;
		this.editDialog = false;
		this.entityDeleteDialog = false;
	},
	mounted() {
		// this.fetch();
	},
	methods: {
		createNewEntity() {
			this.actionOverride = 'create';
			this.dialog = true;
		},
		initEditingOfEntity(entity) {
			this.tempEntity = Object.assign({}, entity);
			this.cleanTempEntity();
			this.actionOverride = 'edit';
			this.editDialog = true;
		},
		initRemovalOfEntity(value) {
			this.tempDeleteEntity = Object.assign({}, value);
			this.entityDeleteDialog = true;
		},
		discardEntityDetailsDialog() {
			this.dialog = false;
		},
		discardEntityEditDetailsDialog() {
			this.tempEntity = Object.assign({}, null);
			this.editDialog = false;
		},
		discardRemovalOfEntity() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
		},
		entitySaved() {
			this.temp = null;
			this.editDialog = false;
			this.fetch();
		},
		entityDeleted() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
			this.fetch();
		},
		entityCreated(entity) {
			if (entity && EntityRouteResolver.hasOwnComponentRoute(entity)) {
				this.handleEntityCreateForGlobalTabs(entity);
			}
			this.dialog = false;
			this.fetch();
		},
		cleanTempEntity() {
			if (this.tempEntity['__typename']) {
				delete this.tempEntity['__typename'];
			}
			if (this.tempEntity.value && this.tempEntity.value['__typename']) {
				delete this.tempEntity.value['__typename'];
			}
		},
		fetch() {
			EventBus.$emit('refreshEntityList', 'BusinessPolicyStatement');
		},
	},
};
</script>

<style scoped></style>
