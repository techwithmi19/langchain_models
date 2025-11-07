<template>
	<div class="change-request-slo-configuration-list-component">
		<entity-banner
			v-if="existingSlo.length"
			class="mb-2"
			banner-width="100%"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			:banner-text="
				$t('app.notification.CHANGE_SLO_MANDATORY', { sloName: existingSlo.join(', ') })
			"
		/>
		<entity-banner
			v-if="newSlo.length"
			class="mb-2"
			banner-width="100%"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			:banner-text="$t('app.notification.ADD_SLO_MANDATORY', { sloName: newSlo.join(', ') })"
		/>
		<entity-data-table
			entity-headers-name="headersChangeRequestSLOConfigurationList"
			:group-by="groupBy"
			:entities="entityList"
			:delete-permission-key="SLO_RELATION_MODIFY"
			:tab-restriction="TAB_RESTRICTION_SLO_CONFIGURATION"
			item-no-edit
			hide-search-row
			@initRemovalOfEntity="deleteSLO"
			@initRollbackOfEntity="rollbackSLO"
		>
			<template v-slot:tableHeader>
				<entity-creation-button
					permission-type="ChangeRequest"
					:permission-key="SLO_RELATION_MODIFY"
					:label="$t('app.buttonNames.tmo.ADD_SLO')"
					:tab-restriction="TAB_RESTRICTION_SLO_CONFIGURATION"
					icon-name="mdi-plus"
					text
					@click="showPanel = true"
				/>
			</template>
			<template v-slot:custom.mandatory="{ entity }">
				<v-switch
					:input-value="entity.mandatory"
					:ripple="false"
					:disabled="entity.nonEditableInWizard || entity.deleted || isViewonly"
					inset
					@change="toggleSwitcher($event, entity, 'mandatory')"
				></v-switch>
			</template>
			<template v-slot:custom.defaultBehavior="{ entity }">
				<v-switch
					:input-value="entity.defaultBehavior"
					:ripple="false"
					:disabled="entity.nonEditableInWizard || entity.disabled || isViewonly"
					inset
					@change="toggleSwitcher($event, entity, 'defaultBehavior')"
				></v-switch>
			</template>
		</entity-data-table>
		<change-request-slo-configuration-right-panel-component
			:show-panel="showPanel"
			:parent-id="parentId"
			:selected-template="selectedTemplate"
			:selected-entities="entityList"
			@closePanel="onEntityCreated"
		/>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import ChangeRequestSloConfigurationRightPanelComponent from '@/components/tmo/change-requests/wizard/change-request-tlo/ChangeRequestSloConfigurationRightPanelComponent.vue';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import cloneDeep from 'lodash-es/cloneDeep';
import { generateUniqueIdArray } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { EventBus } from '@/plugins/event-bus';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { isEmpty } from 'lodash-es';
import EntityBanner from '@/components/commons/EntityBanner';

export default {
	name: 'ChangeRequestSloConfigurationComponent',
	components: {
		EntityDataTable,
		EntityCreationButton,
		EntityBanner,
		ChangeRequestSloConfigurationRightPanelComponent,
	},
	props: {
		selectedTemplate: {
			type: Object,
		},
		parentId: {
			type: String,
		},
		partnerSloConfigurationList: {
			type: Array,
			default: () => [],
		},
	},
	data() {
		return {
			showPanel: false,
			entityList: [],
			fetchedEntityList: [],
			SLO_RELATION_MODIFY: PERMISSION_KEYS_ENUM.SLO_RELATION_MODIFY,
			TAB_RESTRICTION_SLO_CONFIGURATION: TAB_RESTRICTION_KEYS.TLO_OFFERINGS_SLO_CONFIGURATION,
			existingSlo: [],
			newSlo: [],
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getActionsByName',
			'getChangeRequest',
			'getChangeSetByActionAndParam',
			'getCurrentPartner',
			'getChangeSetPayloadsByAction',
		]),
		...mapGetters('permission', ['isUserAllowedToClickButton']),
		...mapGetters('offerings', ['getOfferingById', 'getOfferings']),
		isModifyMode() {
			// we have 2 offering modes: 1) create - you create new offering 2) modify - you modify existing partner offering
			return !!(this.parentId && this.getOfferingById(this.parentId));
		},
		groupBy() {
			return this.getCurrentPartner ? 'category' : undefined;
		},
		isViewonly() {
			return !this.isUserAllowedToClickButton(
				this.SLO_RELATION_MODIFY,
				null,
				this.TAB_RESTRICTION_SLO_CONFIGURATION
			);
		},
	},
	watch: {
		selectedTemplate: {
			handler(newValue) {
				if (!this.isModifyMode) {
					this.fetchDefaultPredefinedSloList(newValue.id);
				}
			},
		},
	},
	mounted() {
		if (this.parentId && this.partnerSloConfigurationList) {
			this.loadEntityList();
			this.checkSloMandatoryList();
		}
	},
	methods: {
		loadEntityList() {
			let updatedParentSLOList = this.partnerSloConfigurationList.length
				? this.partnerSloConfigurationList
				: this.fetchedEntityList;
			let changeSetSLOs = this.getActionsByName(WIZARD_ACTIONS.UPSERT_SLO).filter((action) => {
				return (
					action.parentProductOfferingId === this.parentId ||
					action.updatedPartnerSlo === this.parentId
				);
			});
			let allSloChangeSet = [];
			if (changeSetSLOs?.length) {
				allSloChangeSet = changeSetSLOs?.map((slo) => slo.id);
			}
			const deletedSLOIdList = this.getActionsByName(WIZARD_ACTIONS.DELETE_SLO)
				.filter((action) => {
					return action.parentProductOfferingId === this.parentId;
				})
				.map((action) => action.id);
			let exceptChangeSetIds = [];
			changeSetSLOs.forEach((action) => {
				action.category = 0;
				updatedParentSLOList = updatedParentSLOList.map((partnerSLO) => {
					partnerSLO.category = 1;
					if (
						action.id === partnerSLO.id &&
						(action.parentProductOfferingId === this.parentId ||
							action.updatedPartnerSlo === this.parentId)
					) {
						exceptChangeSetIds.push(action.id);
						return { ...partnerSLO, ...action, category: 1, edited: this.isModifyMode };
					}
					return partnerSLO;
				});
			});

			changeSetSLOs = changeSetSLOs.filter((slo) => !exceptChangeSetIds.includes(slo.id));

			updatedParentSLOList.forEach((slo) => {
				slo.deleted = deletedSLOIdList.includes(slo.id);
			});

			let entityListCombined = cloneDeep([...changeSetSLOs, ...updatedParentSLOList]);
			entityListCombined.map((item) => {
				item.disabled = item.mandatory;
			});
			this.entityList =
				this.getCurrentPartner && this.isModifyMode
					? entityListCombined
					: entityListCombined.filter((slo) => allSloChangeSet.includes(slo.id));
			this.$emit('sloList', this.entityList);
		},
		deleteSLO(entity) {
			if (entity.nonEditableInWizard) {
				return;
			}
			let updatedParentSLODeleteList = this.partnerSloConfigurationList.length
				? this.partnerSloConfigurationList
				: this.fetchedEntityList;
			if (updatedParentSLODeleteList.length) {
				if (this.getCurrentPartner) {
					updatedParentSLODeleteList.forEach((slo) => {
						if (slo.id === entity.id) {
							slo.deleted = true;
							if (this.isModifyMode) {
								this.$store.dispatch('changeRequest/addToChangeSet', {
									action: WIZARD_ACTIONS.DELETE_SLO,
									payload: { id: entity.id, ...slo, parentProductOfferingId: this.parentId },
								});
							}
						}
						return slo;
					});
				}
				const deletedSLO = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.DELETE_SLO);
				const updatedTLO = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_TLO);
				if (!isEmpty(deletedSLO) && isEmpty(updatedTLO)) {
					const currentTlo = this.getOfferings.filter((x) => x.id === this.parentId);
					const action = {
						action: WIZARD_ACTIONS.UPSERT_TLO,
						payload: {
							id: currentTlo[0].id,
							name: currentTlo[0].name,
						},
					};
					this.$store.dispatch('changeRequest/addToChangeSet', action);
				}
			}
			this.$store.dispatch('changeRequest/deleteChangeSetSloAction', {
				action: WIZARD_ACTIONS.UPSERT_SLO,
				payload: entity,
			});
			this.loadEntityList();
			this.deleteSloFromList(entity);
		},
		async fetchDefaultPredefinedSloList(id) {
			let changeSetSLOsData = this.getActionsByName(WIZARD_ACTIONS.UPSERT_SLO).filter((action) => {
				return (
					action.parentProductOfferingId === this.parentId ||
					action.updatedPartnerSlo === this.parentId
				);
			});
			if (changeSetSLOsData == 0) {
				RepositoryFactory.get('repoDefaultPredefinedSloList')
					.getPredefinedSloList(id)
					.then(({ data: defaultRangeList }) => {
						generateUniqueIdArray(defaultRangeList.length).then((ids) => {
							this.fetchedEntityList = defaultRangeList.map((el, index) => ({
								parentProductOfferingId: this.parentId,
								id: ids[index],
								nonEditableInWizard: el.nonEditableInWizard,
								slo: el.slo,
								name: el.name,
								offeringId: el.offeringId,
								description: el.description,
								mandatory: el.mandatory,
								defaultBehavior: el.defaultBehavior,
								childProductOfferingId: el.childProductOfferingId,
								billable: el.billable,
							}));
							if (this.fetchedEntityList.length) {
								this.fetchedEntityList.map((id) => {
									this.$store.dispatch('changeRequest/addToChangeSet', {
										action: WIZARD_ACTIONS.UPSERT_SLO,
										name: id.name,
										payload: { ...id },
									});
								});
								this.loadEntityList();
							}
						});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		onEntityCreated() {
			this.showPanel = false;
			this.loadEntityList();
		},
		toggleSwitcher(event, entity, payloadKey) {
			let updatedAction = {
				action: WIZARD_ACTIONS.UPSERT_SLO,
				payload: {
					id: entity.id,
					childProductOfferingId: entity.childProductOfferingId,
					description: entity.description,
					offeringId: entity.offeringId,
					slo: entity.slo,
					name: entity.name,
				},
			};
			updatedAction.payload[payloadKey] = event;
			let changedEntity =
				this.partnerSloConfigurationList[
					this.partnerSloConfigurationList.findIndex((item) => item.id === entity.id)
				];
			if (payloadKey === 'mandatory') {
				updatedAction.payload.defaultBehavior = true;
				if (changedEntity) {
					changedEntity.disabled = event;
				}
				entity.disabled = event;
			}
			if (changedEntity) {
				updatedAction.payload.updatedPartnerSlo = this.parentId;
			}
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_SLO).find((action) => action.id === entity.id)
				? this.$store.dispatch('changeRequest/updateChangeSetAction', updatedAction)
				: this.$store.dispatch('changeRequest/addToChangeSet', updatedAction);
			this.loadEntityList();
			this.addSloInList(event, entity, payloadKey);
		},
		rollbackSLO(entity) {
			this.$store.dispatch('changeRequest/deleteChangeSetSloAction', {
				action: entity.deleted ? WIZARD_ACTIONS.DELETE_SLO : WIZARD_ACTIONS.UPSERT_SLO,
				payload: entity,
			});
			this.loadEntityList();
		},
		checkSloMandatoryList() {
			if (this.isModifyMode) {
				const existingSloList = this.entityList.filter((x) => x.version);
				const newSloList = this.entityList.filter((x) => !x.version);
				if (newSloList.length) {
					newSloList.map((slo) => {
						if (slo.mandatory) this.newSlo.push(slo.slo);
					});
				}
				if (existingSloList.length) {
					existingSloList.map((eSlo) => {
						if (
							eSlo?.mandatory &&
							this.partnerSloConfigurationList.filter((pSlo) => pSlo.slo === eSlo.slo)[0]
								.mandatory !== eSlo.mandatory
						)
							this.existingSlo.push(eSlo.slo);
					});
				}
			}
		},
		deleteSloFromList(entity) {
			if (this.isModifyMode) {
				if (entity.version) {
					this.existingSlo = this.existingSlo.filter((slo) => slo !== entity.slo);
				} else {
					this.newSlo = this.newSlo.filter((slo) => slo !== entity.slo);
				}
			}
		},
		addSloInList(event, entity, payloadKey) {
			if (this.isModifyMode && payloadKey === 'mandatory') {
				if (entity.version) {
					const slo = this.partnerSloConfigurationList.filter((x) => x.slo === entity.slo);
					if (slo?.length && !slo[0]?.mandatory && event) this.existingSlo.push(entity.slo);
					if (!event && this.existingSlo.includes(entity.slo))
						this.existingSlo = this.existingSlo.filter((slo) => slo !== entity.slo);
				} else {
					if (event) this.newSlo.push(entity.slo);
					if (!event && this.newSlo.includes(entity.slo))
						this.newSlo = this.newSlo.filter((slo) => slo !== entity.slo);
				}
			}
		},
	},
};
</script>

<style scoped></style>
