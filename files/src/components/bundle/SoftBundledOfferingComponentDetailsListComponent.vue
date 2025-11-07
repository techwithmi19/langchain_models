<template>
	<v-container fluid class="pa-0 layer-top-border">
		<v-row>
			<v-col>
				<div class="pa-1 d-flex flex-row flex-wrap align-center justify-start">
					<versioning-change-request-chips
						:change-request-id="softBundledOfferingComponent.changeRequestId"
						:display-change-request="true"
						:display-baseline="true"
					/>
				</div>
			</v-col>
		</v-row>
		<v-row>
			<v-col cols="12">
				<entity-form
					ref="form"
					details-fields-name="formSoftBundledOfferingComponent"
					entity-repository-name="repoSoftBundledOfferingComponent"
					permission-type="SoftBundledOfferingComponent"
					:input-entity="softBundledOfferingComponent"
					:parent-entity-id="softBundledOffering.id"
					parent-entity-id-key="softBundledOfferingId"
					@entitySaved="entitySaved"
					@actionDiscardCreateEditEntity="entityDiscarded"
				>
				</entity-form>
			</v-col>
			<!--			<v-col cols="4" class="d-flex flex-row">-->
			<!--				<v-divider vertical class="mr-3" />-->
			<!--				<soft-bundled-offering-component-statement-list-component-->
			<!--					entity-repository-name="repoSoftBundledOfferingComponentStatement"-->
			<!--					entity-form-config-name="formSoftBundledOfferingComponentStatement"-->
			<!--					entity-name="Statement"-->
			<!--					no-edit-->
			<!--					:entity-change-request-id="softBundledOfferingComponent.changeRequestId"-->
			<!--					:parent-entity="softBundledOfferingComponent"-->
			<!--					parent-entity-id-key="softBundledOfferingComponentId"-->
			<!--				>-->
			<!--				</soft-bundled-offering-component-statement-list-component>-->
			<!--			</v-col>-->
		</v-row>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import VersioningChangeRequestChips from '../commons/VersioningChangeRequestChips';
// import SoftBundledOfferingComponentStatementListComponent from './SoftBundledOfferingComponentStatementListComponent';
import EntityForm from '../commons/EntityForm';

export default {
	name: 'SoftBundledOfferingComponentDetailsComponent',
	components: {
		// SoftBundledOfferingComponentStatementListComponent,
		VersioningChangeRequestChips,
		EntityForm,
	},
	mixins: [globalFetchMixin],
	props: {
		softBundledOffering: {
			type: Object,
		},
		softBundledOfferingComponent: {
			type: Object,
		},
	},
	data() {
		return {};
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
	methods: {
		fetch() {},
		entitySaved() {
			this.fetch();
			this.$emit('bundleComponentUpdated');
		},
		entityDiscarded() {
			this.$refs.form.injectEntity();
		},
	},
};
</script>

<style scoped></style>
