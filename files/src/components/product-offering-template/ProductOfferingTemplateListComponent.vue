<template>
	<entity-list
		ref="list"
		permission-type="ProductOfferingTemplate"
		entity-type="immutable"
		:hide-title="hideTitle"
		custom-creation-button
		fetch-references
		:custom-actions="computedCopyAction"
		enable-advanced-filters
		custom-draft-tab
		:enable-draft-tabs="false"
		@entityCreated="refreshStore"
		@entitySaved="refreshStore"
		@createInDraftTab="createInDraftTabHandler"
	>
		<template
			v-if="computedIsWizardMode"
			v-slot:entityCreationButton="{ buttonDisabled, allowed, buttonLabel }"
		>
			<v-btn color="primary" :disabled="buttonDisabled || !allowed" @click="handleInitCreate">
				{{ buttonLabel }}
			</v-btn>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-if="computedIsWizardMode"
				v-model="wizardDialog"
				:width="900"
				entity-type="ProductOfferingTemplate"
				action="new"
				content-class="px-0"
				@close="wizardDialog = false"
			>
				<template v-slot:default="{ requestClosureConfirmation }">
					<product-offering-template-wizard-new-component
						v-if="wizardDialog"
						@created="entityCreated"
						@closeWizard="wizardDialog = false"
						@update="requestClosureConfirmation(true)"
					/>
				</template>
			</entity-dialog>

			<entity-dialog
				v-model="copyDialog"
				entity-type="ProductOfferingTemplate"
				action="copy"
				content-class="px-5"
				@close="copyDialogDiscard"
			>
				<entity-copy-form
					v-if="copyDialog && entityToCopy"
					:input-entity="entityToCopy"
					entity-repository-name="repoProductOfferingTemplate"
					entity-copy-form-config-name="formProductOfferingTemplateCopy"
					permission-type="ProductOfferingTemplate"
					@entityCopied="entityCopied"
					@copyDiscard="copyDialogDiscard"
				/>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import EntityCopyForm from '../commons/EntityCopyForm';
import EntityList from '../commons/EntityList';
import ProductOfferingTemplateWizardNewComponent from './ProductOfferingTemplateWizardNewComponent';
import IconsConfiguration from '@/utils/mixins/icons/icons-configuration';

import { mapGetters } from 'vuex';
import EntityDialog from '@/components/commons/EntityDialog';
import { v4 as uuidv4 } from 'uuid';
import cloneDeep from 'lodash-es/cloneDeep';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ProductOfferingTemplateListComponent',
	components: {
		EntityDialog,
		EntityList,
		EntityCopyForm,
		ProductOfferingTemplateWizardNewComponent,
	},
	mixins: [IconsConfiguration],
	props: {
		hideTitle: {
			type: Boolean,
		},
	},
	data: () => ({
		wizardDialog: false,
		copyDialog: false,
		entityToCopy: null,
	}),

	computed: {
		...mapGetters('versioning', {
			getBranchStatus: 'getBranchStatus',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		computedIsWizardMode() {
			return this.getSubModule(this.enums.SUB_MODULES.billing);
		},
		computedDisable() {
			if (!this.getSelectedChangeRequest) {
				return this.$t('app.error.NO_SELECTED_CHANGE_REQUEST');
			}
			return !this.getBranchStatus(this.getSelectedChangeRequest.branch.status)?.['isItemsEditable']
				? this.$t('app.error.ENTITY_NOT_EDITABLE')
				: null;
		},
		computedCopyAction() {
			return [
				{
					type: 'create',
					action: 'create',
					visible: true,
					icon: this.globalIcons.actions.copy,
					disable: true,
					label: this.$t('app.label.COPY_ACTION'),
					disableFunction: () => this.computedDisable,
					actionFunction: (entity) => this.copyEntity(entity),
				},
			];
		},
	},
	activated() {
		this.wizardDialog = false;
		this.copyDialog = false;
	},
	methods: {
		refreshStore() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingTemplate');
		},
		entityCreated(entity) {
			this.refreshStore();
			this.$refs.list.entityCreated(entity);
		},
		entitySaved() {
			this.refreshStore();
		},
		entityCopied(entity) {
			this.$refs.list.entityCreated(entity);
			this.copyDialogDiscard();
		},
		copyEntity(entity) {
			this.entityToCopy = cloneDeep(entity);
			this.copyDialog = true;
		},
		copyDialogDiscard() {
			this.copyDialog = false;
			this.entityToCopy = null;
		},
		createInDraftTabHandler() {
			let key = uuidv4();

			let events = {
				created: 'handleComplete',
				closeWizard: 'handleCancel',
			};

			this.$store
				.dispatch('applicationState/addGlobalSubTab', {
					routeName: 'new-entity',
					entityType: 'ProductOfferingTemplate',
					componentName: 'ProductOfferingTemplateWizardNewComponent',
					componentKey: key,
					action: 'create',
					componentEvents: events,
				})
				.then((_) => {
					this.$router.push({
						name: 'new-entity',
						params: {
							id: key,
						},
					});
				});
		},
		handleInitCreate() {
			let uuid = uuidv4();

			let events = {
				entityCreated: 'handleComplete',
				actionDiscardCreateEditEntity: 'handleCancel',
			};

			let props = {};

			this.$store
				.dispatch('applicationState/addGlobalSubTab', {
					routeName: 'new-entity',
					entityType: 'ProductOfferingTemplate',
					action: 'create',
					actionNameLocalizationKey: 'app.label.CREATION',
					componentName: 'ProductOfferingTemplateWizardNewComponent',
					componentKey: uuid,
					componentEvents: events,
					componentProps: props,
				})
				.then((_) => {
					this.$router.push({
						name: 'new-entity',
						params: {
							id: uuid,
						},
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>

<style scoped></style>
