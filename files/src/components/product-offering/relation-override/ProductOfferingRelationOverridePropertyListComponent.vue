<template>
	<v-container fluid class="px-1">
		<v-row>
			<v-col class="px-0 py-0">
				<div
					:class="cardWrapper ? 'pa-2 v-card v-sheet theme--light elevation-1' : ''"
					class="d-flex flex-column"
				>
					<entity-data-table
						v-if="entity"
						:entities="computedProperties"
						entity-headers-name="headersProdOfferingRelationOverrideProperty"
						permission-type="ProdOfferingRelationOverride"
						:extended-params="false"
						:loading="loading"
						:no-padding="noPadding"
						disable-search
						sorted-by="effectiveStartDate"
						@initEditingOfEntity="editParameter"
						@initRemovalOfEntity="initRemovalOfEntity"
						@refreshDataTableData="refreshDataTableData"
					>
						<template v-slot:tableHeader>
							<div class="py-2">
								<entity-form-actions
									action="view"
									:entity="entity"
									:edit-button-name="$t('app.label.NEW_RELATION_OVERRIDE_PROPERTY')"
									@actionEditEntity="createParameter"
								/>
							</div>
						</template>
					</entity-data-table>

					<div v-else-if="localRefresh" class="d-flex flex-row justify-center align-center">
						<v-progress-circular indeterminate color="primary" />
					</div>
				</div>
			</v-col>
		</v-row>

		<entity-dialog
			v-model="dialog"
			:width="800"
			content-class="px-5"
			entity-type="RelationOverrideProperty"
			:action="action"
			@close="cancelOrDiscard"
		>
			<entity-form
				v-if="dialog"
				:action-override="action"
				details-fields-name="formProdOfferingRelationOverrideProperty"
				:input-entity="tempEntity"
				:default-values="defaultValues"
				:default-values-locked="false"
				@entityCreationDelegate="entityCreateDelegate"
				@entitySavingDelegate="entitySavingDelegate"
				@actionDiscardCreateEditEntity="cancelOrDiscard"
			>
			</entity-form>
		</entity-dialog>

		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			:custom-message="deleteMessage"
			@disapprove-deletion="cancelOrDiscardDelete"
			@entityDeleteDelegate="entityDeleteDelegate"
		/>
	</v-container>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDelete from '@/components/commons/EntityDelete';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import EntityFormActions from '@/components/commons/EntityFormActions';
import EntityDialog from '@/components/commons/EntityDialog';
import cloneDeep from 'lodash-es/cloneDeep';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import set from 'lodash-es/set';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityForm from '@/components/commons/EntityForm';
import { v4 as uuidv4 } from 'uuid';

export default {
	name: 'ProductOfferingRelationOverridePropertyListComponent',
	components: {
		EntityForm,
		EntityDialog,
		EntityFormActions,
		EntityDataTable,
		EntityDelete,
	},
	props: {
		inputEntity: {
			type: Object,
			required: true,
		},
		defaultValues: {
			type: Object,
		},
		cardWrapper: {
			type: Boolean,
			default: true,
		},
		localRefresh: {
			type: Boolean,
		},
		noPadding: {
			type: Boolean,
		},
		forwardInNewCr: {
			type: Boolean,
			default: true,
		},
	},
	data() {
		return {
			entity: null,
			entityDeleteDialog: false,
			tempDeleteEntity: null,
			deleteMessage: null,
			dialog: false,
			tempEntity: {},
			tempKey: null,
			tempType: 'String',
			tempValue: null,
			action: 'create',
			isDataObjectCorrect: true,
			loading: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
		}),
		computedProperties() {
			let result = [];
			if (this.entity['overrideProperties']) {
				result = this.entity['overrideProperties'];
			}
			return result;
		},

		entityRepositoryName() {
			return TypeMetaFactory.getRepoName('ProdOfferingRelationOverride');
		},

		computedForwardRequired() {
			let crTemp = this.getChangeRequestById(this.entity.changeRequestId);

			return crTemp.branch.isActive;
		},
	},
	watch: {
		inputEntity: {
			handler(value) {
				if (!this.localRefresh) {
					this.entity = cloneDeep(value);
				}
			},
			deep: true,
		},
		'inputEntity.id'(value) {
			if (this.localRefresh) {
				this.refreshEntity(value);
			}
		},
	},
	mounted() {
		if (this.localRefresh) {
			this.refreshEntity(this.inputEntity.id);
		} else {
			this.entity = cloneDeep(this.inputEntity);
		}
	},
	methods: {
		resetChanges() {
			this.tempValue = this.entity['overrideProperties'][this.tempKey][0].slice();
		},

		createParameter() {
			this.action = 'create';
			this.tempEntity = Object.assign({}, null);
			this.dialog = true;
		},
		editParameter(entity) {
			this.action = 'edit';
			this.tempEntity = Object.assign({}, entity);
			this.dialog = true;
		},
		cancelOrDiscard() {
			this.action = 'create';
			this.tempEntity = Object.assign({}, null);
			this.dialog = false;
		},
		cancelOrDiscardDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
			this.deleteMessage = null;
		},
		entityCreateDelegate(entity) {
			let tempProps = this.entity['overrideProperties'] ?? [];
			let uuid = uuidv4();
			tempProps.push(Object.assign(entity, { id: uuid }));

			let payload = {
				overrideProperties: tempProps,
			};
			if (this.entityRepositoryName) {
				RepositoryFactory.get(this.entityRepositoryName)
					.update(this.entity.id, payload, this.parentId)
					.then((response) => {
						let entity = response.data;
						this.$emit('overridePropertyCreated', entity);
						if (this.localRefresh) {
							this.refreshEntity(entity.id);
						}

						if (this.computedForwardRequired && this.forwardInNewCr) {
							EntityRouteResolver.navigateToEntity(response.data);
						} else {
							this.cancelOrDiscard();
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally((_) => {
						this.cancelOrDiscard();
					});
			} else {
				set(this.entity, 'overrideProperties', payload['overrideProperties']);
				this.$emit('overridePropertiesUpdateDelegate', payload);
				this.cancelOrDiscard();
			}
		},
		entitySavingDelegate(entity) {
			let tempProps = this.entity['overrideProperties'];
			let indx = tempProps.findIndex((el) => {
				return el.id === entity.id;
			});

			if (indx === -1) {
				EventBus.$emit('global-error', `Element with id=',${entity?.id},'not found`);
			}
			tempProps[indx] = Object.assign({}, entity);

			let payload = {
				overrideProperties: tempProps,
			};
			if (this.entityRepositoryName) {
				RepositoryFactory.get(this.entityRepositoryName)
					.update(this.entity.id, payload, this.parentId)
					.then((response) => {
						let entity = response.data;
						this.$emit('overridePropertiesUpdated', entity);
						if (this.localRefresh) {
							this.refreshEntity(entity.id);
						}

						if (this.computedForwardRequired && this.forwardInNewCr) {
							EntityRouteResolver.navigateToEntity(response.data);
						} else {
							this.cancelOrDiscard();
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally((_) => {
						this.cancelOrDiscard();
					});
			} else {
				set(this.entity, 'overrideProperties', payload['overrideProperties']);
				this.$emit('overridePropertiesUpdateDelegate', payload);
				this.cancelOrDiscard();
			}
		},
		refreshEntity(id) {
			this.loading = true;
			let promise;
			let repo = RepositoryFactory.get(this.entityRepositoryName);

			promise = repo.getWithOpts({
				id: id,
				fetchMode: 'mergedChangeRequest',
				changeRequestId: this.getSelectedChangeRequestId,
			});

			promise
				.then((response) => {
					this.entity = response.data[0];
					this.loading = false;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		initRemovalOfEntity(entity) {
			this.tempDeleteEntity = Object.assign({}, entity);
			this.deleteMessage = this.$t('app.notification.PERMANENT_DELETION_WITH_ID', {
				id: entity?.effectiveStartDate,
				type: 'Relation Override Property',
			});
			this.entityDeleteDialog = true;
		},
		entityDeleteDelegate(entity) {
			let tempOverrideProp = this.entity['overrideProperties']
				? this.entity['overrideProperties']
				: [];
			tempOverrideProp = tempOverrideProp.filter((el) => {
				return el.id !== entity.id;
			});
			let payload = {
				overrideProperties: tempOverrideProp,
			};
			if (this.entityRepositoryName) {
				RepositoryFactory.get(this.entityRepositoryName)
					.update(this.entity.id, payload)
					.then((response) => {
						let entity = response.data;
						this.$emit('overrideParametersDeleted', entity);
						if (this.localRefresh) {
							this.refreshEntity(entity.id);
						}
						this.cancelOrDiscardDelete();
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				set(this.entity, 'overrideProperties', payload['overrideProperties']);
				this.$emit('overridePropertiesDeleteDelegate', payload);
				this.cancelOrDiscardDelete();
			}
		},
		refreshDataTableData() {
			if (this.localRefresh) {
				this.refreshEntity(this.entity.id);
			}
			this.$emit('refresh');
		},
		hash(val) {
			return JSON.stringify(val);
		},
	},
};
</script>

<style scoped></style>
