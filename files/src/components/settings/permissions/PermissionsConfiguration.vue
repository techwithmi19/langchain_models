<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.PERMISSIONS_CONFIGURATION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					ref="list"
					entity-name="Permission"
					entity-short-name="Permission"
					permission-type="ConfigurationPermissions"
					entity-type-name="ConfigurationPermissions"
					non-version-actions
					actions-no-disable
					:card-wrapper="false"
					:enable-advanced-filters="false"
					@entityCreated="handlePermissionUpdate"
					@entitySaved="handlePermissionUpdate"
					@entityDeleted="handlePermissionUpdate"
					@initCreateNewEntity="initForm"
					@initEditEntity="initForm"
				>
					<template v-slot:entity-form="{ formEntity, action, parentEntityId, parentEntityIdKey }">
						<entity-form
							v-if="!deleteForm"
							ref="form"
							details-fields-name="formConfigurationPermissions"
							entity-repository-name="repoConfigurationPermissions"
							permission-type="ConfigurationPermissions"
							:input-entity="formEntity"
							:parent-entity-id="parentEntityId"
							:parent-entity-id-key="parentEntityIdKey"
							:action-override="action"
							@entityCreated="entityCreated"
							@entitySaved="entitySaved"
							@actionDiscardCreateEditEntity="discard"
						>
							<template
								v-slot:custom.role="{
									entity,
									label,
									errors,
									disabled,
									readonly,
									dense,
									outlined,
									filled,
									rounded,
									backgroundColor,
									setter,
									fieldBlur,
									formField,
								}"
							>
								<v-combobox
									v-model="entity['role']"
									:label="label"
									:items="computedRoles"
									:disabled="disabled"
									:readonly="readonly"
									:error-messages="errors"
									:dense="dense"
									:outlined="outlined"
									:filled="filled"
									:rounded="rounded"
									:return-object="false"
									:background-color="backgroundColor"
									@input="setter(formField, $event)"
									@blur="fieldBlur($event)"
								/>
							</template>
							<template
								v-slot:custom.subject="{
									entity,
									label,
									errors,
									disabled,
									readonly,
									dense,
									outlined,
									filled,
									rounded,
									backgroundColor,
									setter,
									fieldBlur,
									formField,
								}"
							>
								<v-combobox
									v-model="entity['subject']"
									:label="label"
									:items="computedSubjects"
									:disabled="disabled"
									:readonly="readonly"
									:error-messages="errors"
									:dense="dense"
									:outlined="outlined"
									:filled="filled"
									:rounded="rounded"
									:return-object="false"
									:background-color="backgroundColor"
									@input="setter(formField, $event)"
									@blur="fieldBlur($event)"
								/>
							</template>
						</entity-form>
					</template>
				</entity-list>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.PERMISSION_TYPES_CONFIGURATION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-name="Permission Type"
					entity-short-name="Permission Type"
					permission-type="ConfigurationPermissionTypes"
					entity-type-name="ConfigurationPermissionTypes"
					non-version-actions
					actions-no-disable
					:card-wrapper="false"
					:enable-advanced-filters="false"
					@entityCreated="handlePermissionTypeUpdate"
					@entitySaved="handlePermissionTypeUpdate"
					@entityDeleted="handlePermissionTypeUpdate"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import EntityList from '../../commons/EntityList';
import EntityForm from '@/components/commons/EntityForm';
import PermissionsListHelper from '@/utils/mixins/PermissionsListHelper';

export default {
	name: 'PermissionsConfiguration',
	components: { EntityList, EntityForm },
	mixins: [PermissionsListHelper],
	data: () => ({
		panels: [0],
		deleteForm: true,
	}),
	computed: {
		computedSubjects() {
			return this.getPermissionsList();
		},
		computedRoles() {
			const unique = [...new Set(this.$refs.list?.entityCollection.map((item) => item.role))];
			return unique;
		},
	},
	methods: {
		handlePermissionUpdate() {
			this.$store.dispatch('applicationState/refreshPermissions').then((_) => {});
		},
		handlePermissionTypeUpdate() {
			this.$store.dispatch('applicationState/refreshPermissionTypes').then((_) => {});
		},
		initForm() {
			this.deleteForm = false;
			this.actionOverride = 'create';
		},
		entityCreated(entity) {
			this.$refs.list.entityCreated(entity);
			this.discard();
		},
		entitySaved(entity) {
			this.$refs.list.entitySaved(entity);
			this.discard();
		},
		discard() {
			this.deleteForm = true;
			this.$refs.list.discardEntityDetailsDialog();
		},
	},
};
</script>

<style scoped></style>
