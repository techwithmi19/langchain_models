<template>
	<v-card class="pa-2" elevation="1">
		<entity-list
			ref="list"
			permission-type="ProdOfferingPricePolicyCondition"
			delegate-creation
			delegate-modification
			:card-wrapper="false"
			:enable-draft-tabs="false"
			entity-type="immutable"
			@initCreateEntityDelegate="initCreate"
			@initModifyEntityDelegate="initEditingOfEntity"
		>
		</entity-list>

		<entity-dialog
			v-model="creationDialog"
			width="60vw"
			entity-type="ProdOfferingPricePolicyCondition"
			:action="actionOverride"
			@close="actionDiscardCreateEditEntity"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<template v-if="creationDialog">
					<price-policy-condition-creation-form-component
						@update="requestClosureConfirmation(true)"
						@discard="actionDiscardCreateEditEntity"
					/>
				</template>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="dialog"
			width="50vw"
			entity-type="ProdOfferingPricePolicyCondition"
			:action="actionOverride"
			@close="actionDiscardCreateEditEntity"
		>
			<div v-if="dialog">
				<price-policy-condition-editing-form-component
					:action-override="actionOverride"
					:edit-item="tempEntity"
					@entitySaved="entitySaved"
					@discard="actionDiscardCreateEditEntity"
				/>
			</div>
		</entity-dialog>
	</v-card>
</template>

<script>
import { mapState, mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import PricePolicyConditionCreationFormComponent from '@/components/product-offering-price-supplementary/price-policy-condition/component/PricePolicyConditionCreationFormComponent';
import PricePolicyConditionEditingFormComponent from './component/PricePolicyConditionEditingFormComponent';
import StoreReferenceList from '../../../utils/mixins/StoreReferenceList';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'ProdOfferingPricePolicyConditionListComponent',
	components: {
		PricePolicyConditionCreationFormComponent,
		EntityList,
		EntityDialog,
		PricePolicyConditionEditingFormComponent,
	},
	mixins: [globalFetchMixin, StoreReferenceList],
	props: {
		hideTitle: Boolean,
	},
	data() {
		return {
			dialog: false,
			creationDialog: false,
			priceImpactingCharacteristics: [],
			popPolicyConditionTemplate: {
				name: null,
				displayName: null,
				productOfferingTemplateId: null,
				prodOfferingPricePolicyStatementIds: [],
			},
			tempEntity: null,
			actionOverride: 'create',
		};
	},
	computed: {
		...mapState('catalog', ['fetchMode', 'fetchModeId']),
		...mapState('dictionary', ['lists']),
		...mapGetters('versioning', ['getSelectedChangeRequest']),
		computedTemplates() {
			return this.getStoreReferenceList('productOfferingTemplates', this.getSelectedChangeRequest);
		},
	},
	deactivated() {
		this.dialog = false;
		this.creationDialog = false;
	},
	mounted() {},
	methods: {
		initCreate() {
			this.actionOverride = 'create';
			this.creationDialog = true;
			// ProductOfferingPriceSupplementaryManagementUtils.initCreatePricePolicyCondition({
			// 	event: '',
			// });
		},
		entityCreated(entity) {
			this.creationDialog = false;
			this.$refs.list.entityCreated(entity);
		},
		entitySaved() {
			this.dialog = false;
			this.tempEntity = null;
			this.$refs.list.fetch();
		},
		initEditingOfEntity(value) {
			this.actionOverride = 'edit';
			this.tempEntity = Object.assign({}, value);
			if (!this.tempEntity['prodOfferingPricePolicyStatementIds'])
				this.tempEntity['prodOfferingPricePolicyStatementIds'] = [];
			this.dialog = true;
		},
		actionDiscardCreateEditEntity() {
			this.tempEntity = Object.assign({}, null);
			this.dialog = false;
			this.creationDialog = false;
		},
	},
};
</script>

<style scoped></style>
