<template>
	<div>
		<v-card class="mb-4 elevation-1">
			<v-card-title class="d-flex flex-row justify-end align-center">
				<div class="d-flex flex-column col-6 py-0">
					<entity-form-reference-field
						v-if="characteristic.isList"
						v-model="charValue"
						:form-field="{
							value: 'templateId',
							text: 'Char Value',
							type: 'reference',
							referenceRepositoryName: 'repoProductOfferingCharacteristicValue',
							referenceName: 'charValue',
							vee: 'required',
						}"
						:parent-id="characteristic.id"
						:label="$t('app.dynamic.types.full.ProductOfferingCharacteristicValue')"
						@input="refreshTable"
					/>
					<div v-else class="d-flex align-center">
						<v-text-field
							v-model="charValueText"
							:label="$t('app.dynamic.types.full.ProductOfferingCharacteristicValue')"
							class="mr-3"
						>
						</v-text-field>

						<entity-secure-button
							:label="$t('app.label.SEARCH')"
							color="primary"
							class="pl-3"
							@click="refreshTable"
						></entity-secure-button>
					</div>
				</div>
			</v-card-title>
		</v-card>
		<div>
			<entity-list
				v-if="charValue"
				ref="list"
				entity-type="temporal"
				entity-repository-name="repoProductOfferingByCharValue"
				entity-table-config-name="headersProductOfferingSimple"
				hide-title
				permission-type="ProductOfferingCharacteristic"
				:parent-entity-id="characteristic.id"
				:path-append="charValue"
				allow-add-sub-entity-to-active-parent
				fetch-references
				:card-wrapper="true"
				hide-creation-button
				:auto-inject-actions="false"
				:enable-advanced-filters="false"
			/>
			<div v-if="!charValue" class="pa-10 d-flex flex-row justify-center">
				<span class="display-1 niagara--text">
					{{ $t('app.label.SELECT_CHARACTERISTIC_VALUE') }}
				</span>
			</div>
		</div>
	</div>
</template>

<script>
import EntityList from '../../commons/EntityList';
import { mapGetters } from 'vuex';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';

export default {
	name: 'ProductOfferingByCharacteristicValueListComponent',
	components: {
		EntitySecureButton,
		EntityFormReferenceField,
		EntityList,
	},
	props: {
		characteristic: {
			type: Object,
		},
	},
	data() {
		return {
			charValue: null,
			charValueText: null,
			panel: [0, 1],
		};
	},
	computed: {
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
	},
	methods: {
		refreshTable() {
			if (this.charValueText) {
				this.charValue = this.charValueText;
				this.$refs.list?.fetch({
					withAppend: false,
					withResetFetchOptions: true,
					withResetSearch: false,
				});
			}
		},
	},
};
</script>

<style scoped></style>
