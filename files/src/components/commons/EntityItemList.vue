<template>
	<div>
		<v-list style="width: 100%">
			<v-subheader class="pr-0">
				<div>{{ `${entityName}${$t('app.label.PLURAL_IN_PARENTHESES')}` }}</div>
				<v-spacer />
				<div>
					<entity-creation-button
						:parent-entity="parentEntity"
						:label="`${$t('app.label.ADD')} ${entityName}`"
						:permission-type="permissionType"
						:allow-add-sub-entity-to-active-parent="allowAddSubEntityToActiveParent"
						@create="initAddItem"
					/>
				</div>
			</v-subheader>
			<v-list-item v-for="item in entityItems" :key="item.id">
				<v-list-item-content>
					<v-list-item-title>
						<slot name="itemTitle" :item="item">
							{{ item.name }}
						</slot>
					</v-list-item-title>
					<v-list-item-subtitle>
						<slot name="itemSubtitle" :item="item">
							{{ getChangeRequestById(item.changeRequestId).name }}
						</slot>
					</v-list-item-subtitle>
				</v-list-item-content>
				<v-list-item-action>
					<entity-management-actions
						:entity="item"
						:no-edit="noEdit"
						:no-delete="noDelete"
						@deleteManagedEntity="initRemoveItem(item)"
					/>
				</v-list-item-action>
			</v-list-item>
		</v-list>

		<entity-dialog
			v-model="entityDialog"
			:width="600"
			:title="`${$t('app.label.ADD')} ${entityName}`"
			@close="discardAddModifyItem"
		>
			<slot
				name="entity-form"
				:action="tempAction"
				:permissionType="permissionType"
				:parentEntityId="parentEntity.id"
				:parentEntityIdKey="parentEntityIdKey"
			>
				<entity-form
					:details-fields-name="entityFormConfigName"
					:entity-repository-name="entityRepositoryName"
					:parent-entity-id-key="parentEntityIdKey"
					:parent-entity-id="parentEntity.id"
					:action-override="tempAction"
					:permission-type="permissionType"
					@actionDiscardCreateEditEntity="discardAddModifyItem"
					@entityCreated="handleItemAdded"
				/>
			</slot>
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
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntityManagementActions from './EntityManagementActions';
import EntityCreationButton from './EntityCreationButton';
import EntityForm from './EntityForm';
import EntityDelete from './EntityDelete';
import EntityDialog from '@/components/commons/EntityDialog';

export default {
	name: 'EntityItemList',
	components: {
		EntityDialog,
		EntityDelete,
		EntityForm,
		EntityCreationButton,
		EntityManagementActions,
	},
	mixins: [globalFetchMixin],
	props: {
		entityRepositoryName: {
			type: String,
		},
		entityName: {
			type: String,
		},
		entityChangeRequestId: {
			type: String,
		},
		entityFormConfigName: {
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
		permissionType: {
			type: String,
		},
		allowAddSubEntityToActiveParent: {
			type: Boolean,
			default: true,
		},
	},
	data() {
		return {
			entityItems: [],
			entityDialog: false,
			removeEntityDialog: false,
			tempEntity: null,
			tempAction: 'create',
			selectionFetchMode: null,
			selectionFetchModeId: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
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
		calculateFetchMode() {
			if (this.getChangeRequestById(this.entityChangeRequestId).branch.isActive) {
				if (this.allowAddSubEntityToActiveParent) {
					this.selectionFetchMode = this.getFetchMode;
					this.selectionFetchModeId = this.getFetchModeId;
				} else this.selectionFetchMode = 'master';
			} else {
				this.selectionFetchMode = 'mergedChangeRequest';
				this.selectionFetchModeId = this.entityChangeRequestId;
			}
		},
		fetch() {
			this.calculateFetchMode();
			this.globalFetch(
				this.entityRepositoryName,
				this.selectionFetchMode,
				this.selectionFetchModeId,
				this.parentEntity.id
			)
				.then((response) => {
					this.entityItems = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {});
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
