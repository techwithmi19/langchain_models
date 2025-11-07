<template>
	<v-container fluid class="pa-0">
		<div class="d-flex flex-row align-center">
			<span class="overline pr-2">{{ $t('app.label.DETAILS') }}</span>
			<v-divider />
		</div>
		<v-row>
			<v-col :cols="computedAllowanceValueType ? 7 : 8">
				<product-offering-template-char-involvement-details-form-component
					:input-entity="computedCharacteristicInvolvement"
					:product-offering-template-id="productOfferingTemplate.id"
					:available-values="computedAvailableValues"
					action-override="view"
					@involvementSaved="saveEntity"
					@discard="entityDiscarded"
				/>
			</v-col>
			<v-col
				v-if="computedCharacteristic.isList"
				:cols="computedAllowanceValueType ? 5 : 4"
				class="d-flex flex-row"
			>
				<v-divider vertical class="mr-2" />
				<!--                  AVAILABLE VALUES-->

				<v-list style="width: 100%">
					<v-subheader class="pr-0">
						{{ $t('app.label.AVAILABLE_VALUE') + $t('app.label.PLURAL_IN_PARENTHESES') }}
						<v-spacer />
						<entity-creation-button
							:label="$t('app.label.ADD') + ' ' + $t('app.label.VALUE')"
							:parent-entity="characteristicInvolvement"
							allow-add-sub-entity-to-active-parent
							permission-type="ProdOfferingCharInvolvementAvailableValue"
							@create="initAddAvailableValue"
						/>

						<entity-dialog
							v-model="availableValuesDialog"
							:width="400"
							:title="$t('app.label.ADD') + ' ' + $t('app.label.AVAILABLE_VALUE')"
							card-class="pb-2"
							content-class="pt-2"
							@close="cancelAddAvailableValue"
						>
							<div class="pt-1">
								<entity-reference-field-autocomplete
									v-model="selectedCharacteristicValueToAdd"
									:label="$t('app.entity.CHARACTERISTIC_VALUE')"
									:items="computedAvailableCharacteristicValues"
									item-value="id"
									item-text="name"
									filled
									rounded
									dense
									multiple
									select-all-action
								/>
								<div v-if="addAvailableValueError" class="pa-3 mb-2 amaranth">
									<div>{{ addAvailableValueError }}</div>
									<div v-if="addAvailableValueError.response">
										{{ addAvailableValueError.response.data }}
									</div>
								</div>

								<v-btn color="primary" class="mr-2" @click="addAvailableValue">
									{{ $t('app.label.ADD') }}
								</v-btn>
								<cancel-action-button @cancelAction="cancelAddAvailableValue" />
							</div>
						</entity-dialog>

						<entity-delete
							:entity-delete-dialog="availableValueDeleteDialog"
							:entity="tempEntityDelete"
							:entity-short-name="$t('app.label.AVAILABLE_VALUE')"
							entity-repository-name="repoProdOfferingCharInvolvementAvailableValue"
							:parent-entity-id="tempEntityDeleteParentId"
							@disapprove-deletion="deleteAvailableValueCancel"
							@entityDeleted="deleteAvailableValueDeleted"
						/>
					</v-subheader>
					<v-list-item
						v-for="availableValue in characteristicInvolvementsAvailableValues"
						:key="availableValue.id"
					>
						<v-list-item-content>
							<v-list-item-title>
								{{ availableValue['valueUse']['name'] }}
								<span v-if="availableValue.deletedTimestamp">{{
									$t('app.label.DELETED_AVAILABLE_VALUES_MARK')
								}}</span>
							</v-list-item-title>
							<v-list-item-subtitle>
								{{ getChangeRequestById(availableValue.changeRequestId)['name'] }}
							</v-list-item-subtitle>
						</v-list-item-content>
						<v-list-item-action>
							<entity-management-actions
								no-edit
								:entity="availableValue"
								@deleteManagedEntity="deleteAvailableValue"
							/>
						</v-list-item-action>
					</v-list-item>
				</v-list>

				<v-divider v-if="computedAllowanceValueType" vertical class="ml-5" />

				<external-event-item-list
					v-if="computedAllowanceValueType"
					:characteristic-involvement="computedCharacteristicInvolvement"
				/>
			</v-col>
			<v-col
				v-else-if="computedBillingEnabled"
				:cols="computedAllowanceValueType ? 5 : 4"
				class="d-flex flex-row"
			>
				<v-divider vertical class="mr-2" />
				<external-event-item-list :characteristic-involvement="computedCharacteristicInvolvement" />
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
//TODO: multiple select
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityManagementActions from '../../commons/EntityManagementActions';
import EntityDelete from '../../commons/EntityDelete';
import EntityCreationButton from '../../commons/EntityCreationButton';
import ProductOfferingTemplateCharInvolvementDetailsFormComponent from '../characteristic-involvement/ProductOfferingTemplateCharInvolvementDetailsFormComponent';
import EntityDialog from '@/components/commons/EntityDialog';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import ExternalEventItemList from '@/components/product-offering-template/components/ExternalEventItemList';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';

const availableValuesRepoName = 'repoProdOfferingCharInvolvementAvailableValue';

export default {
	name: 'ProductOfferingCharacteristicInvolvementDetailsComponent',
	components: {
		ExternalEventItemList,
		CancelActionButton,
		EntityDialog,
		EntityCreationButton,
		EntityManagementActions,
		EntityDelete,
		EntityReferenceFieldAutocomplete,
		ProductOfferingTemplateCharInvolvementDetailsFormComponent,
	},
	mixins: [globalFetchMixin, StoreReferenceList],
	props: {
		productOfferingTemplate: {
			type: Object,
		},
		characteristicInvolvement: {
			type: Object,
		},
	},
	data() {
		return {
			characteristicInvolvementsAvailableValues: [],
			characteristicInvolvementsEventTypes: [],
			availableValuesDialog: false,
			availableValueDeleteDialog: false,
			tempEntityDelete: null,
			tempEntityDeleteParentId: null,
			selectedCharacteristicValueToAdd: [],
			addAvailableValueError: null,
			subscription: null,
			eventTypeAddDialog: false,
			eventTypeRemoveDialog: false,
			eventTypeRemoveEntityTemp: null,
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedCharacteristic() {
			return this.getStoreReferenceValue(
				'ProductOfferingCharacteristic',
				this.characteristicInvolvement?.prodOfferingCharId
			);
		},
		computedBillingEnabled() {
			return this.getSubModule(this.enums.SUB_MODULES.billing);
		},
		computedAllowanceValueType() {
			return (
				this.computedBillingEnabled &&
				this.computedCharacteristic?.businessType === this.enums.BUSINESS_TYPE.ALLOWANCE
			);
		},
		computedCharacteristicValues() {
			if (!this.characteristicInvolvement) {
				return [];
			}
			return this.getStoreReferenceList(
				'productOfferingCharacteristicValues',
				this.getSelectedChangeRequest
			).filter(
				(el) =>
					el.productOfferingCharacteristicId === this.characteristicInvolvement.prodOfferingCharId
			);
		},
		computedCharacteristicInvolvement() {
			let involvement = Object.assign({}, this.characteristicInvolvement);
			if (this.computedCharacteristic) {
				if (this.computedCharacteristic.isList) {
					involvement.defaultValueField = involvement.defaultValueId;
				} else {
					involvement.defaultValueField = involvement.defaultValueText;
				}
			}

			return involvement;
		},
		computedAvailableCharacteristicValues: function () {
			return this.computedCharacteristicValues.filter((el) => {
				for (let item of this.characteristicInvolvementsAvailableValues)
					if (item.charValueId === el.id) return false;
				return true;
			});
		},
		computedAvailableValues() {
			return this.characteristicInvolvementsAvailableValues.map((value) => value.valueUse);
		},
	},
	watch: {
		characteristicInvolvement(value) {
			if (value) {
				this.fetch();
			}
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.fetch();
			}
		});
	},
	beforeDestroy() {
		this.subscription();
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.globalFetch(
				availableValuesRepoName,
				this.getFetchMode,
				this.getFetchModeId,
				this.characteristicInvolvement.id
			)
				.then((resp) => {
					this.characteristicInvolvementsAvailableValues = resp.data;
					this.$forceUpdate();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		saveEntity(value) {
			this.$emit('entityUpdated', value);
		},
		entitySaved() {
			this.fetch();
		},
		entityDiscarded() {
			//this.$refs.form.injectEntity();
		},
		refreshEventTypes() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'ExternalRatingEventType');
		},
		initAddAvailableValue() {
			this.availableValuesDialog = true;
		},
		addAvailableValue() {
			if (this.selectedCharacteristicValueToAdd && this.selectedCharacteristicValueToAdd.length) {
				Promise.all(
					this.selectedCharacteristicValueToAdd.map((value) => {
						return RepositoryFactory.get(availableValuesRepoName).create(
							{ charValueId: value },
							this.characteristicInvolvement.id
						);
					})
				)
					.then((_) => {
						this.availableValuesDialog = false;
						this.fetch();
						this.selectedCharacteristicValueToAdd = [];
						this.addAvailableValueError = null;
						this.notifyChange();
					})
					.catch((error) => {
						this.addAvailableValueError = error;
						EventBus.$emit('global-error', error);
					});
			}
		},
		cancelAddAvailableValue() {
			this.availableValuesDialog = false;
			this.selectedCharacteristicValueToAdd = [];
			this.addAvailableValueError = null;
		},
		deleteAvailableValue(deleteValue) {
			this.availableValueDeleteDialog = true;
			this.tempEntityDelete = Object.assign({}, deleteValue);
			this.tempEntityDelete.name = this.tempEntityDelete.valueUse.name;
			this.tempEntityDeleteParentId = deleteValue.prodOfferingCharInvolvementId;
		},
		deleteAvailableValueCancel() {
			this.tempEntityDelete = null;
			this.tempEntityDeleteParentId = null;
			this.availableValueDeleteDialog = false;
		},
		deleteAvailableValueDeleted() {
			this.tempEntityDelete = null;
			this.tempEntityDeleteParentId = null;
			this.availableValueDeleteDialog = false;
			this.fetch();
			this.notifyChange();
		},
		notifyChange() {
			this.$emit('entityUpdated');
		},
		refreshCharacteristic() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristic');
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristicValue');
		},
		updateAfterChanges() {
			this.refreshCharacteristic();
			this.fetch();
		},
	},
};
</script>
