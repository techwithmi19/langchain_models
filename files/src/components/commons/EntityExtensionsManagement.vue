<template>
	<v-container fluid>
		<v-row>
			<v-col class="px-0 py-0">
				<div
					:class="cardWrapper ? 'pa-2 v-card v-sheet theme--light elevation-1' : ''"
					class="d-flex flex-column"
				>
					<entity-data-table
						v-if="internalEntity"
						:entities="computedExtendedParameters"
						entity-headers-name="headersExtendedParameters"
						:permission-type="internalEntity.type"
						:extended-params="false"
						:loading="loading"
						:no-padding="noPadding"
						:search="search"
						:custom-disable-rules="computedDisableTableActionRules"
						@initEditingOfEntity="editParameter"
						@initRemovalOfEntity="initRemovalOfEntity"
						@refreshDataTableData="refreshDataTableData"
						@searchInput="handleSearchInput"
					>
						<template v-slot:tableHeader>
							<div class="py-2">
								<entity-form-actions
									action="view"
									:entity="internalEntity"
									:edit-button-name="$t('app.label.NEW_EXTENDED_PARAMETER')"
									@actionEditEntity="createParameter"
								/>
							</div>
						</template>

						<template v-slot:custom.value="{ entity }">
							<div v-for="val in entity.value" :key="hash(val)">
								{{ val }}
							</div>
						</template>

						<template v-slot:tableHeaderActionsAppend>
							<slot name="actionsAppend"></slot>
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
			:title="
				action === 'create'
					? `${$t('app.label.NEW_ACTION')} ${$t('app.label.EXTENDED_PARAM')}`
					: `${$t('app.label.EDIT_ACTION')} ${$t('app.label.EXTENDED_PARAM')}`
			"
			:width="800"
			@close="cancelOrDiscard"
		>
			<validation-observer ref="observer" v-slot="{}">
				<v-form v-if="dialog" class="py-1 pl-1 pr-3">
					<v-row>
						<v-col>
							<!--							<v-text-field :label="entity.type" disabled readonly filled rounded />-->
							<div class="body-1 py-1">
								{{ $t(`app.dynamic.types.full.${internalEntity.type}`) }}
							</div>
							<div class="black--text body-1 pb-1">
								<!--								{{ entity.name ? entity.name : entity.id }}-->
								<entity-router-link :entity="internalEntity" />
							</div>
						</v-col>
						<v-col>
							<!--							<v-text-field-->
							<!--								:label="entity.name ? entity.name : entity.id"-->
							<!--								disabled-->
							<!--								readonly-->
							<!--								filled-->
							<!--								rounded-->
							<!--							/>-->
						</v-col>
					</v-row>
					<v-row>
						<v-col>
							<validation-provider v-slot="{ errors }" name="Key" rules="required">
								<v-text-field
									v-model="tempKey"
									:label="`${$t('app.label.KEY')}*`"
									:disabled="action !== 'create'"
									:error-messages="errors"
									filled
									rounded
								/>
							</validation-provider>
						</v-col>
					</v-row>
					<v-row>
						<v-col>
							<v-radio-group v-model="tempType" label="Type" row>
								<v-radio value="String" label="String" />
								<v-radio value="Number" label="Number" />
								<v-radio value="Boolean" label="Boolean" />
								<!--												<v-radio value="DataObject" label="Data Object" />-->
							</v-radio-group>
						</v-col>
					</v-row>
					<v-row v-if="tempType === 'String'">
						<v-col>
							<v-text-field v-model="tempValue" :label="$t('app.label.VALUE')" filled rounded />
						</v-col>
					</v-row>
					<v-row v-else-if="tempType === 'Number'">
						<v-col>
							<v-text-field
								v-model="tempValue"
								type="number"
								:label="$t('app.label.VALUE')"
								filled
								rounded
							/>
						</v-col>
					</v-row>
					<v-row v-else-if="tempType === 'Boolean'">
						<v-col>
							<v-switch v-model="tempValue" inset class="" :label="$t('app.label.VALUE')" />
						</v-col>
					</v-row>
					<!--				<v-row v-else-if="tempType === 'DataObject'">-->
					<!--					<v-col>-->
					<!--						<configuration-json-editor-->
					<!--							:value="tempValue"-->
					<!--							@json-change="dataObjectChange"-->
					<!--							@has-error="dataObjectIncorrect"-->
					<!--						/>-->
					<!--					</v-col>-->
					<!--				</v-row>-->
					<v-row justify="space-between" align="center">
						<v-col class="d-flex flex-row justify-start">
							<entity-secure-button
								color="primary"
								:permission-type="inputEntity.type"
								content-class="mr-2"
								:disabled="action === 'edit' && isNoChanges"
								:disabled-message="$t('app.error.NOT_CHANGES_TO_BE_SAVED')"
								:label="
									action === 'create' ? $t('app.label.CREATE_ACTION') : $t('app.label.SAVE_ACTION')
								"
								@click="saveParameter"
							/>
							<cancel-action-button @cancelAction="cancelOrDiscard" />
						</v-col>
						<v-col v-show="action === 'edit'" cols="auto">
							<v-btn color="green" dark text @click="resetChanges">
								{{ $t('app.label.RESET_CHANGES') }}
							</v-btn>
						</v-col>
					</v-row>
				</v-form>
			</validation-observer>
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
import EntityDataTable from './EntityDataTable';
import EntityDelete from './EntityDelete';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import EntityFormActions from './EntityFormActions';
import { ValidationObserver, ValidationProvider } from 'vee-validate';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import EntityDialog from '@/components/commons/EntityDialog';
import cloneDeep from 'lodash-es/cloneDeep';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';
import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import set from 'lodash-es/set';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import { v4 as uuidv4 } from 'uuid';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';

export default {
	name: 'EntityExtensionsManagement',
	components: {
		EntityRouterLink,
		EntitySecureButton,
		EntityDialog,
		CancelActionButton,
		EntityFormActions,
		EntityDataTable,
		ValidationProvider,
		ValidationObserver,
		EntityDelete,
	},
	props: {
		inputEntity: {
			type: Object,
			required: true,
		},
		entityRepositoryName: {
			type: String,
		},
		cardWrapper: {
			type: Boolean,
			default: true,
		},
		localRefresh: {
			type: Boolean,
		},
		parentId: {
			type: String,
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
			internalEntity: null,
			entityDeleteDialog: false,
			tempDeleteEntity: null,
			deleteMessage: null,
			dialog: false,
			tempKey: null,
			tempType: 'String',
			tempValue: null,
			action: 'create',
			isDataObjectCorrect: true,
			loading: false,
			search: '',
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
		computedExtendedParameters() {
			let result = [];
			if (this.internalEntity['extendedParameters']) {
				for (const el of Object.entries(this.internalEntity['extendedParameters'])) {
					result.push({
						key: el[0],
						value: el[1],
					});
				}
			}
			return result;
		},
		isNoChanges() {
			return this.tempKey
				? this.tempValue === this.internalEntity['extendedParameters'][this.tempKey][0]
				: true;
		},
		computedForwardRequired() {
			let crTemp = this.getChangeRequestById(this.internalEntity.changeRequestId);

			return crTemp.branch.isActive;
		},
		computedDisableTableActionRules() {
			let { message, isManageable } = ManageableEntityChecker.checkEntityManageable(
				this.internalEntity,
				'view'
			);
			return {
				edit: [
					(_) => {
						return !isManageable ? message : null;
					},
				],
				delete: [
					(_) => {
						return !isManageable ? message : null;
					},
				],
			};
		},
	},
	watch: {
		inputEntity: {
			handler(value) {
				if (!this.localRefresh) {
					this.internalEntity = cloneDeep(value);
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
			//this.internalEntity = Object.assign({}, this.inputEntity);
			this.internalEntity = cloneDeep(this.inputEntity);
		}
	},
	deactivated() {
		this.dialog = false;
	},
	methods: {
		handleSearchInput(event) {
			this.search = event;
		},
		resetChanges() {
			this.tempValue = this.internalEntity['extendedParameters'][this.tempKey][0];
			if (this.tempValue && typeof this.tempValue === 'string') {
				this.tempType = 'String';
			} else if (this.tempValue && typeof this.tempValue === 'number') {
				this.tempType = 'Number';
			} else if (this.tempValue && typeof this.tempValue === 'boolean') {
				this.tempType = 'Boolean';
			} else {
				this.tempType = 'String';
			}
		},
		// dataObjectChange(value) {
		// 	this.tempValue = value;
		// 	this.isDataObjectCorrect = true;
		// },
		// dataObjectIncorrect(message) {
		// 	this.isDataObjectCorrect = false;
		// },
		createParameter() {
			this.action = 'create';
			this.tempKey = null;
			this.tempValue = null;
			this.tempType = 'String';
			this.dialog = true;
		},
		editParameter(entity) {
			this.action = 'edit';
			this.tempKey = entity['key'];
			if (entity['value'] && entity['value'].length > 0) {
				if (entity['value'].length === 1 && typeof entity['value'][0] === 'string') {
					this.tempType = 'String';
					this.tempValue = entity['value'][0];
				} else if (entity['value'].length === 1 && typeof entity['value'][0] === 'number') {
					this.tempType = 'Number';
					this.tempValue = entity['value'][0];
				} else if (entity['value'].length === 1 && typeof entity['value'][0] === 'boolean') {
					this.tempType = 'Boolean';
					this.tempValue = entity['value'][0];
				} else {
					//this.tempType = 'DataObject';  Temporary support only String type
					this.tempType = 'String';
					this.tempValue = entity['value'][0];
				}
			} else {
				this.tempType = 'String';
			}
			this.dialog = true;
		},
		cancelOrDiscard() {
			this.action = 'create';
			this.dialog = false;
			this.tempKey = null;
			this.tempValue = null;
			this.tempType = 'String';
		},
		cancelOrDiscardDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
			this.deleteMessage = null;
		},
		saveParameter() {
			this.$refs?.observer?.reset();
			this.$refs?.observer?.validate().then((validationResult) => {
				if (!this.isDataObjectCorrect && this.tempType === 'DataObject') {
					EventBus.$emit('global-error', this.$t('app.error.DATA_OBJECT_INCORRECT'));
					return;
				}
				if (validationResult) {
					if (this.tempKey) {
						let tempExtendedParameters = this.internalEntity['extendedParameters']
							? Object.assign({}, this.internalEntity['extendedParameters'])
							: {};
						if (this.tempType === 'Number') {
							tempExtendedParameters[this.tempKey] = [Number(this.tempValue)];
						} else if (this.tempType === 'Boolean') {
							tempExtendedParameters[this.tempKey] = [!!this.tempValue];
						} else {
							tempExtendedParameters[this.tempKey] = [this.tempValue];
						}
						let payload = {
							extendedParameters: tempExtendedParameters,
						};
						if (this.entityRepositoryName) {
							RepositoryFactory.get(this.entityRepositoryName)
								.update(this.internalEntity.id, payload, this.parentId)
								.then((response) => {
									let entity = response.data;
									this.$emit('extendedParametersUpdated', entity);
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
								.finally((_) => {});
						} else {
							set(this.internalEntity, 'extendedParameters', payload['extendedParameters']);
							this.$emit('extendedParametersUpdateDelegate', payload);
							this.cancelOrDiscard();
						}
					} else {
						EventBus.$emit('global-error', this.$t('app.error.KEY_VALUE_ARE_MANDATORY'));
					}
				}
			});
		},
		refreshEntity(id) {
			this.loading = true;
			let promise;
			let repo = RepositoryFactory.get(this.entityRepositoryName);
			let isDynamic =
				DynamicRootEntityRepository.prototype.isPrototypeOf(repo) ||
				DynamicNestedEntityRepository.prototype.isPrototypeOf(repo);

			if (isDynamic) {
				promise = repo.getWithOpts({
					id: id,
					fetchMode: 'mergedChangeRequest',
					changeRequestId: this.getSelectedChangeRequestId,
					parentId: this.parentId,
					useCreateEditPath: true,
				});
			} else {
				if (this.parentId) {
					promise = repo.get(id, this.getSelectedChangeRequestId, this.parentId, true, null, true);
				} else {
					promise = repo.get(id, this.getSelectedChangeRequestId, true, null, true);
				}
			}
			promise
				.then((response) => {
					this.internalEntity = response.data[0];
					this.loading = false;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		initRemovalOfEntity(entity) {
			this.tempDeleteEntity = Object.assign({}, entity);
			this.deleteMessage = this.$t('app.notification.PERMANENT_DELETION_EXTENSION', {
				key: entity.key,
				value: entity.value,
			});
			this.entityDeleteDialog = true;
		},
		entityDeleteDelegate(entity) {
			let tempExtendedParameters = this.internalEntity['extendedParameters']
				? Object.assign({}, this.internalEntity['extendedParameters'])
				: {};
			delete tempExtendedParameters[entity.key];
			let payload = {
				extendedParameters: tempExtendedParameters,
			};
			if (this.entityRepositoryName) {
				RepositoryFactory.get(this.entityRepositoryName)
					.update(this.internalEntity.id, payload, this.parentId)
					.then((response) => {
						let entity = response.data;
						this.$emit('extendedParametersDeleted', entity);
						if (this.localRefresh) {
							this.refreshEntity(entity.id);
						}
						this.cancelOrDiscardDelete();
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				set(this.internalEntity, 'extendedParameters', payload['extendedParameters']);
				this.$emit('extendedParametersDeleteDelegate', payload);
				this.cancelOrDiscardDelete();
			}
		},
		refreshDataTableData() {
			if (this.localRefresh) {
				this.refreshEntity(this.internalEntity.id);
			}
			this.$emit('refresh');
		},
		hash() {
			return uuidv4();
		},
	},
};
</script>

<style scoped></style>
