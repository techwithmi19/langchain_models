<template>
	<div v-frag>
		<entity-list
			ref="list"
			permission-type="ProdOfferingCharInvolvement"
			render-as-expandable-list
			render-as-expandable-list-show-toggle
			show-expand
			:card-wrapper="false"
			:pre-filter-query="computedPreFilter"
			entity-type="immutable"
			allow-add-sub-entity-to-active-parent
			:parent-entity="productOfferingTemplate"
			:parent-entity-id="productOfferingTemplate.id"
			delegate-creation
			delegate-modification
			delegate-removal
			item-no-edit
			sorted-by="defaultDisplayOrder"
			@initRemoveEntityDelegate="deleteCharInvolvement"
		>
			<template v-slot:customCreationHeader>
				<entity-creation-button
					button-name="Add"
					:parent-entity="productOfferingTemplate"
					permission-type="ProdOfferingCharInvolvement"
					allow-add-sub-entity-to-active-parent
					@create="onInit"
				/>
			</template>

			<template v-slot:entityListHeaderBottomAppend="{ entitiesTotalCount }">
				<!--				Todo: fix to entitiesTotalCount-->
				<div class="d-flex flex-row justify-end px-3 pb-3">
					<span class="grey--text text--darken-2">
						{{ $t('app.label.TOTAL_CHAR_INVOLVEMENTS') }}
					</span>
					<span class="font-weight-bold px-1">
						{{ entitiesTotalCount }}
					</span>
				</div>
			</template>

			<template v-slot:customPanelHeaderTitle="{ entity }">
				<div>
					<div class="text-h6 font-weight-regular d-flex flex-row align-center">
						<entity-truncated-field :field-text="entity.name" />
						<entity-id-field :entity-id="entity.id" hide-full-id class="mx-2" />
					</div>

					<versioning-change-request-chips
						:entity="entity"
						:change-request-id="entity.changeRequestId"
						display-change-request
						content-class="d-flex align-start flex-wrap"
					/>
				</div>
			</template>

			<template v-slot:customPanelContent="{ entity }">
				<product-offering-characteristic-involvement-details-component
					ref="involvementDetails"
					:product-offering-template="productOfferingTemplate"
					:characteristic-involvement="entity"
					@entityUpdated="entityUpdated"
				/>
			</template>
		</entity-list>

		<entity-delete
			:entity-delete-dialog="charInvolvementDeleteDialog"
			:entity="tempEntityDelete"
			entity-short-name="Characteristic Involvement"
			entity-repository-name="repoProdOfferingCharInvolvement"
			:parent-entity-id="tempEntityDeleteParentId"
			@disapprove-deletion="deleteCharInvolvementCancel"
			@entityDeleted="deleteCharInvolvementDeleted"
		/>

		<entity-dialog
			v-model="dialog"
			:width="700"
			entity-type="ProdOfferingCharInvolvement"
			action="add"
			action-title-localization-key="app.label.ADD"
			@close="onClose"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<product-offering-template-char-involvement-form-component
					v-if="dialog"
					ref="childForm"
					:product-offering-template-id="productOfferingTemplate.id"
					@poCharInvolvementDiscarded="onClose"
					@poCharInvolvementCreated="entityCreated"
					@update="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="extendedParamsDialog"
			:title="$t('app.label.EXTENDED_PARAMS')"
			:width="900"
			@close="closeExtendedParamsDialog"
		>
			<entity-extensions-management
				v-if="extendedParamsEntity"
				:input-entity="extendedParamsEntity"
				entity-repository-name="repoProdOfferingCharInvolvement"
				:card-wrapper="false"
				local-refresh
				:parent-id="productOfferingTemplate.id"
			/>
		</entity-dialog>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import ProductOfferingCharacteristicInvolvementDetailsComponent from './ProductOfferingTemplateCharInvolvementDetailsComponent';
import EntityCreationButton from '../../commons/EntityCreationButton';
import ProductOfferingTemplateCharInvolvementFormComponent from '../characteristic-involvement/ProductOfferingTemplateCharInvolvementFormComponent';
import EntityDelete from '../../commons/EntityDelete';
import EntitySelectionFetchMode from '../../../utils/mixins/EntitySelectionFetchMode';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityExtensionsManagement from '@/components/commons/EntityExtensionsManagement';
import EntityList from '@/components/commons/EntityList';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import EntityIdField from '@/components/commons/EntityIdField';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';

export default {
	name: 'ProductOfferingCharacteristicInvolvementListComponent',
	components: {
		EntityTruncatedField,
		EntityIdField,
		VersioningChangeRequestChips,
		EntityList,
		EntityDialog,
		EntityCreationButton,
		ProductOfferingCharacteristicInvolvementDetailsComponent,
		ProductOfferingTemplateCharInvolvementFormComponent,
		EntityExtensionsManagement,
		EntityDelete,
	},
	mixins: [globalFetchMixin, EntitySelectionFetchMode],
	props: {
		productOfferingTemplate: { type: Object },
		selectionFetchMode: { type: String },
		selectionFetchModeId: { type: String },
	},
	data() {
		return {
			characteristicInvolvements: [],
			selectedCharInvolvement: {},
			selectedCharInvolvementAction: 'view',
			dialog: false,
			actionOverride: 'create',
			charInvolvementDeleteDialog: false,
			tempEntityDelete: null,
			tempEntityDeleteParentId: null,
			openedPanel: -1,
			extendedParamsDialog: false,
			extendedParamsEntity: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedSelectionFetchMode() {
			return this.calculateNestedEntitySelectionFetchMode(this.productOfferingTemplate)
				.selectionFetchMode;
		},
		computedSelectionFetchModeId() {
			return this.calculateNestedEntitySelectionFetchMode(this.productOfferingTemplate)
				.selectionFetchModeId;
		},
		computedPreFilter() {
			return `productOfferingTemplateId==${this.productOfferingTemplate.id}`;
		},
	},
	deactivated() {
		this.dialog = false;
	},
	methods: {
		refresh() {
			this.$refs?.list?.fetch({ withResetFetchOptions: true });
		},
		actionDiscardCreateEditEntity() {
			this.dialog = false;
		},
		entityCreated(entity) {
			this.$refs.childForm.reset(false);
			this.dialog = false;
			this.refresh();
			this.notifyChange();
		},
		entityUpdated(entity) {
			this.refresh();
			this.notifyChange();
		},
		onInit() {
			if (this.$refs.childForm) {
				this.$refs.childForm.reset(true);
			}
			this.dialog = true;
		},
		onClose() {
			this.$refs.childForm.reset(false);
			this.dialog = false;
		},
		deleteCharInvolvementCancel() {
			this.tempEntityDelete = null;
			this.tempEntityDeleteParentId = null;
			this.charInvolvementDeleteDialog = false;
		},
		deleteCharInvolvementDeleted() {
			this.notifyChange(
				Object.assign({}, { id: this.tempEntityDelete.id, type: this.tempEntityDelete.type })
			);
			this.tempEntityDelete = null;
			this.tempEntityDeleteParentId = null;
			this.charInvolvementDeleteDialog = false;
			this.refresh();
		},
		deleteCharInvolvement(entity) {
			this.tempEntityDelete = Object.assign({}, entity);
			this.tempEntityDeleteParentId = entity.prodOfferingCharInvolvementId;
			this.charInvolvementDeleteDialog = true;
		},
		showDeleteButton(data) {
			return this.openedPanel === data;
		},
		notifyChange() {
			this.$emit('entityChanged');
		},
		updateAfterChanges() {
			this.refresh();
			if (this.$refs.involvementDetails && this.$refs.involvementDetails.length) {
				this.$refs.involvementDetails.forEach((involvementRef) => {
					involvementRef.updateAfterChanges();
				});
			}
		},
		doNothing() {},
		openExtendedParams(entity) {
			this.extendedParamsEntity = entity;
			this.extendedParamsDialog = true;
		},
		closeExtendedParamsDialog() {
			this.extendedParamsEntity = null;
			this.extendedParamsDialog = false;
		},
	},
};
</script>

<style scoped></style>
