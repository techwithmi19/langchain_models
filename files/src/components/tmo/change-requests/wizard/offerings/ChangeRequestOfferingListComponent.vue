<template>
	<div class="change-request-offering-list-component">
		<entity-data-table
			entity-headers-name="headersChangeRequestOfferingList"
			:entities="loading ? [] : entityList"
			:search="search"
			:loading="loading"
			:group-by="groupBy"
			:delete-permission-key="TLO_MODIFY"
			:edit-permission-key="TLO_MODIFY"
			:rollback-permission-key="TLO_MODIFY"
			:row-errors="rowErrors"
			:hideModifyActions="isDisableActions"
			@searchInput="handleSearchInput"
			:tab-restriction="TAB_RESTRICTION_OFFERING"
			@initRemovalOfEntity="showDeleteTLODialog"
			@initEditingOfEntity="navigate($event.id, $event.sourceObjectId)"
			@initRollbackOfEntity="showEntityRevertDialog"
			@refreshDataTableData="fetch"
		>
			<template v-slot:custom.name="{ entity }">
				<span
					:class="`${!isEditLocked ? 'tmo-hyperlink' : ''}`"
					@click="navigate(entity.id, entity.sourceObjectId)"
					>{{ entity.name }}</span
				>
			</template>
			<template v-slot:tableHeader>
				<entity-secure-button
					icon-embedded="mdi-plus"
					color="primary"
					permission-type="ChangeRequest"
					:disabled="isDisableActions"
					:permission-key="TLO_CREATE"
					:tab-restriction="TAB_RESTRICTION_OFFERING"
					:label="$t('app.buttonNames.tmo.CREATE_TLO_OFFERING')"
					@click="navigate"
				/>
			</template>
			<template v-slot:entityManagementActionsAppend="{ entity }">
				<entity-secure-button
					v-if="!isDisableActions"
					:iconTooltipText="$t('app.buttonNames.Copy')"
					:disabled="isDisableActions"
					:permission-key="TLO_COPY"
					:tab-restriction="TAB_RESTRICTION_OFFERING"
					:icon="globalIcons.actions.copy"
					icon-size="16"
					@click="copyEntity(entity)"
				/>
			</template>
		</entity-data-table>

		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			:custom-title="
				$t('app.dynamic.titles.Delete', { entityType: $t('app.dynamic.types.full.TLOffering') })
			"
			:custom-message="$t('app.notification.DISCARD_TLO', { name: deletedItemName })"
			@disapprove-deletion="cancelDelete"
			@entityDeleteDelegate="deleteTLO"
		/>
		<entity-delete
			:entity-delete-dialog="entityRevertDialog"
			:entity="discardedItem"
			:custom-title="$t('app.label.DISCARD_CHANGES')"
			:custom-message="$t('app.notification.DISCARD_TLO', { name: discardedItemName })"
			:custom-delete-button-label="$t('app.label.DISCARD')"
			@disapprove-deletion="closeEntityRevertDialog"
			@entityDeleteDelegate="rollbackChanges"
		/>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDelete from '@/components/commons/EntityDelete';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { cloneDeep, isEmpty, isEqual, omit } from 'lodash-es';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'ChangeRequestOfferingListComponent',
	components: { EntityDataTable, EntityDelete, EntitySecureButton },
	props: {
		rowErrors: {
			type: Array,
		},
		step: {
			type: Number,
		},
	},
	data() {
		return {
			unchangedOffering: null,
			entityToCopy: null,
			search: null,
			entityDeleteDialog: false,
			entityRevertDialog: false,
			discardedItem: null,
			tempDeleteEntity: null,
			TAB_RESTRICTION_OFFERING: TAB_RESTRICTION_KEYS.TLO_OFFERINGS,
			loading: false,
			TLO_CREATE: PERMISSION_KEYS_ENUM.TLO_CREATE,
			TLO_MODIFY: PERMISSION_KEYS_ENUM.TLO_MODIFY,
			TLO_COPY: PERMISSION_KEYS_ENUM.TLO_COPY,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getActionsByName',
			'getChangeRequest',
			'getChangeSetByActionAndParam',
			'isDecommissionPartner',
			'isImsiRealTime',
			'getCurrentPartner',
		]),
		...mapGetters('offerings', ['getOfferings']),
		...mapGetters('permission', ['isEditLocked']),
		groupBy() {
			return this.getCurrentPartner ? 'category' : undefined;
		},
		entityDefaultValue() {
			return this.entityList?.find((el) => !!el.defaultOffering) || null;
		},
		isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		entityList() {
			let updatedParentTLOList = cloneDeep(this.getOfferings);
			let changeSetTLOS = cloneDeep(this.getActionsByName(WIZARD_ACTIONS.UPSERT_TLO));
			let exceptChangeSetIds = [];
			changeSetTLOS.forEach((action) => {
				action.category = 0;
				updatedParentTLOList = updatedParentTLOList.map((partnerTLO) => {
					partnerTLO.category = 1;
					partnerTLO.hideDeleteBtn = true;
					if (action.id === partnerTLO.id) {
						partnerTLO.edited = true;
						exceptChangeSetIds.push(action.id);
						return { ...partnerTLO, ...action, category: 1 };
					}
					return partnerTLO;
				});
			});
			changeSetTLOS = changeSetTLOS?.filter((tlo) => !exceptChangeSetIds.includes(tlo.id));
			updatedParentTLOList.forEach((partnerTLO) => {
				if (
					this.getChangeSetByActionAndParam(WIZARD_ACTIONS.UPSERT_CHAR, {
						name: 'parentId',
						value: partnerTLO.id,
					}).length ||
					this.getChangeSetByActionAndParam(WIZARD_ACTIONS.UPSERT_SLO, {
						name: 'parentProductOfferingId',
						value: partnerTLO.id,
					}).length ||
					this.getChangeSetByActionAndParam(WIZARD_ACTIONS.UPSERT_SLO, {
						name: 'updatedPartnerSlo',
						value: partnerTLO.id,
					}).length ||
					this.getChangeSetByActionAndParam(WIZARD_ACTIONS.DELETE_SLO, {
						name: 'parentProductOfferingId',
						value: partnerTLO.id,
					}).length
				) {
					partnerTLO.edited = true;
				}

				partnerTLO.hideDeleteBtn = true;
			});

			const allOfferings = [...changeSetTLOS, ...updatedParentTLOList];
			const getDefaultOfferings = allOfferings?.filter((el) => el?.defaultOffering);
			const tloDefault = this.getActionsByName(WIZARD_ACTIONS.UPSERT_TLO).find(
				({ defaultOffering }) => defaultOffering
			);
			if (getDefaultOfferings?.length > 1 && tloDefault) {
				const payload = {
					...tloDefault,
					defaultOffering: false,
				};
				const action = {
					action: WIZARD_ACTIONS.UPSERT_TLO,
					payload: payload,
				};
				this.$store.dispatch('changeRequest/updateChangeSetAction', action);
				this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: this.getChangeRequest,
				});
			}
			return allOfferings;
		},
		hideDeleteBtn() {
			return isEmpty(this.getActionsByName(WIZARD_ACTIONS.UPSERT_TLO));
		},
		discardedItemName() {
			return this.discardedItem ? this.discardedItem.name : '';
		},
		deletedItemName() {
			return this.tempDeleteEntity ? this.tempDeleteEntity.name : '';
		},
	},
	watch: {
		step(nextStep, prevStep) {
			if (
				prevStep === 4 &&
				this.getChangeRequest.changeSet &&
				!isEqual(this.unchangedOffering, this.getChangeRequest.changeSet)
			) {
				this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: this.getChangeRequest,
				});
			}
			this.unchangedOffering = this.getChangeRequest?.changeSet;
		},
	},
	mounted() {
		this.unchangedOffering = this.getChangeRequest?.changeSet;
	},
	methods: {
		handleSearchInput(searchString) {
			this.search = searchString;
		},
		async fetch() {
			this.loading = true;
			if (this.getCurrentPartner) {
				await this.$store.dispatch('offerings/fetchOfferings', this.getCurrentPartner.id);
			}
			this.loading = false;
		},
		deleteTLO(entity) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_TLO,
				id: entity.id,
			});
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).forEach((action) => {
				if (entity.id === action.parentId) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_CHAR,
						id: action.id,
					});
				}
			});
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_SLO).forEach((action) => {
				if (entity.id === action.parentProductOfferingId) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_SLO,
						id: action.id,
					});
				}
			});
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_BUSINESS_RULES).forEach((action) => {
				if (entity.id === action.parentId) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BUSINESS_RULES,
						id: action.id,
					});
				}
			});
			this.removeTLOreferencesFromPricePlans(entity);
			this.cancelDelete();
		},
		removeTLOreferencesFromPricePlans(tloEntity) {
			const pricePlansFromChangeSet = this.getActionsByName(WIZARD_ACTIONS.UPSERT_PRICE_PLAN);
			pricePlansFromChangeSet.forEach((pricePlan) => {
				const updatedPricePlan = {
					...pricePlan,
					pricePlanDefaultedToTLOs: pricePlan?.pricePlanDefaultedToTLOs?.filter(
						(tlo) => tlo.id !== tloEntity?.id
					),
					tloNames: pricePlan?.tloNames?.filter((tlo) => tlo.id !== tloEntity?.id),
					invoiceLineItems: pricePlan.invoiceLineItems?.filter(
						(invoiceLine) => invoiceLine.split('- ')[0]?.trim() !== tloEntity?.name
					),
				};
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
					payload: updatedPricePlan,
				});
			});

			const tloFromChangeSet = this.getActionsByName(WIZARD_ACTIONS.UPSERT_TLO);
			tloFromChangeSet.forEach((offering) => {
				const updatedOffering = {
					...offering,
					restrictedUpgradedTo: offering?.restrictedUpgradedTo?.filter(
						(tlo) => tlo.id !== tloEntity?.id
					),
				};
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_TLO,
					payload: updatedOffering,
				});
			});
		},

		async copyEntity(entity) {
			this.entityToCopy = cloneDeep(entity);
			generateUniqueId().then(async (tloId) => {
				let tlo = {
					...this.entityToCopy,
					name: `${this.entityToCopy.name} COPY`,
					defaultOffering: false,
					id: tloId,
				};
				if (!tlo.templateId && !tlo.sourceObjectId) {
					tlo.sourceObjectId = entity.id;
				}
				delete tlo.uniqueId;
				delete tlo.hideDeleteBtn;
				delete tlo.edited;
				delete tlo.offerId;
				tlo.restrictedUpgradedTo = [{ id: tlo.id, name: tlo.name, type: 'TLOffering' }];
				const action = {
					action: WIZARD_ACTIONS.UPSERT_TLO,
					payload: tlo,
				};
				this.$store.dispatch('changeRequest/addToChangeSet', action);
				const actionCharacteristicFromChangeSet = this.getActionsByName(
					WIZARD_ACTIONS.UPSERT_CHAR
				)?.filter((action) => {
					return this.entityToCopy.id === action.parentId;
				});
				actionCharacteristicFromChangeSet.forEach((action) => {
					generateUniqueId().then((uniqueId) => {
						this.$store.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.UPSERT_CHAR,
							payload: {
								...cloneDeep(action),
								id: uniqueId,
								parentId: tloId,
							},
						});
					});
				});

				const actionSloFromChangeSet = [
					...this.getActionsByName(WIZARD_ACTIONS.UPSERT_SLO)?.filter((action) => {
						return [action.parentProductOfferingId, action.updatedPartnerSlo].includes(
							this.entityToCopy.id
						);
					}),
				];

				const existingSlo = this.entityToCopy.partnerFacing
					? await this.fetchSloConfigurationData(this.entityToCopy.id)
					: [];

				const allSlosToCopy = [
					...actionSloFromChangeSet,
					...existingSlo?.filter(
						(slo) => !actionSloFromChangeSet.find((changeSet) => changeSet.id === slo.id)
					),
				];

				allSlosToCopy.forEach((action) => {
					generateUniqueId().then((uniqueId) => {
						this.$store.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.UPSERT_SLO,
							payload: {
								...omit(action, [
									'updatedPartnerSlo',
									'parentId',
									'objectTypeId',
									'objectClassId',
									'projectId',
									'name',
									'version',
									'attributeSchemaId',
									'childMin',
									'childMax',
									'overridingType',
								]),
								id: uniqueId,
								parentProductOfferingId: tloId,
							},
						});
					});
				});

				const tloCharacteristic = await this.fetchTloChar(entity.id);
				const characteristicList = tloCharacteristic.involvements;
				for (const characteristic of characteristicList) {
					if (characteristic?.defaultListValue) {
						const uniqueId = await generateUniqueId();
						const charAction = {
							action: WIZARD_ACTIONS.UPSERT_CHAR,
							payload: {
								id: uniqueId,
								templateId: characteristic.id,
								parentId: tloId,
								offeringCharacteristic: {
									id: characteristic.offeringCharacteristic.id,
									name: characteristic.offeringCharacteristic.name,
								},
							},
						};
						charAction.payload.defaultListValue = characteristic.defaultListValue;
						await this.$store.dispatch('changeRequest/addToChangeSet', charAction);
					}
					if (characteristic?.textDefaultValue) {
						const uniqueId = await generateUniqueId();
						const charAction = {
							action: WIZARD_ACTIONS.UPSERT_CHAR,
							payload: {
								id: uniqueId,
								templateId: characteristic.id,
								parentId: tloId,
								offeringCharacteristic: {
									id: characteristic.offeringCharacteristic.id,
									name: characteristic.offeringCharacteristic.name,
								},
							},
						};
						charAction.payload.defaultTextValue = characteristic.textDefaultValue;
						await this.$store.dispatch('changeRequest/addToChangeSet', charAction);
					}
				}
			});
		},
		async fetchTloChar(id) {
			let offering;
			await this.$store.dispatch('changeRequest/fetchOffering', { id }).then((offer) => {
				offering = this.filterOfferingCharacteristicWithModifyPermission(offer);
			});
			return offering;
		},
		filterOfferingCharacteristicWithModifyPermission(offer) {
			const modifiedOnlyInvolvements = offer?.involvements?.filter((involvements) => {
				return involvements.displayOnWizardModify ? involvements.displayOnWizardModify : false;
			});
			return { ...offer, involvements: modifiedOnlyInvolvements };
		},
		async fetchSloConfigurationData(tloId) {
			const { data } = await RepositoryFactory.get('repoSLOConfiguration').list({
				parentId: tloId,
			});
			return data;
		},
		navigate(offeringId, tloCopyId) {
			if (!this.isEditLocked) {
				this.$emit('openOfferingWizard', offeringId, tloCopyId, this.entityDefaultValue);
			}
		},
		rollbackChanges(entity) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_TLO,
				id: entity.id,
			});
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).forEach((action) => {
				if (entity.id === action.parentId) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_CHAR,
						id: action.id,
					});
				}
			});
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_SLO).forEach((action) => {
				if (
					entity.id === action.parentProductOfferingId ||
					entity.id === action.updatedPartnerSlo
				) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_SLO,
						id: action.id,
					});
				}
			});
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_BUSINESS_RULES).forEach((action) => {
				if (entity.id === action.parentId) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BUSINESS_RULES,
						id: action.id,
					});
				}
			});
			this.getActionsByName(WIZARD_ACTIONS.DELETE_SLO).forEach((action) => {
				if (entity.id === action.parentProductOfferingId) {
					this.$store.dispatch('changeRequest/deleteChangeSetSloAction', {
						action: WIZARD_ACTIONS.DELETE_SLO,
						payload: action,
					});
				}
			});
			this.closeEntityRevertDialog();
		},
		showEntityRevertDialog(entity) {
			this.discardedItem = entity;
			this.entityRevertDialog = true;
		},
		showDeleteTLODialog(entity) {
			this.tempDeleteEntity = entity;
			this.entityDeleteDialog = true;
		},
		closeEntityRevertDialog() {
			this.entityRevertDialog = false;
			this.discardedItem = null;
		},
		cancelDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
		},
	},
};
</script>

<style scoped></style>
