<template>
	<entity-list
		ref="list"
		entity-type="immutable"
		permission-type="ProductOfferingRelationProperty"
		:parent-entity-id="productOfferingRelation.id"
		:parent-entity-change-request-id="productOfferingRelation.changeRequestId"
		parent-entity-id-key="productOfferingRelationId"
		:card-wrapper="false"
		:disable-router-link="true"
		:enable-advanced-filters="false"
		:allow-add-sub-entity-to-active-parent="true"
		@entityCreated="notifyChange"
		@entitySaved="notifyChange"
		@entityDeleted="notifyChange"
	/>
</template>

<script>
import { mapGetters } from 'vuex';
import { globalFetchMixin } from './../../../utils/repository/GlobalFetchFactory';
import EntityList from '../../commons/EntityList';

export default {
	name: 'ProductOfferingRelationPropertiesListComponent',
	components: {
		EntityList,
	},
	mixins: [globalFetchMixin],
	props: {
		productOfferingRelation: {
			type: Object,
			required: true,
		},
	},
	data() {
		return {
			dialog: false,
			actionOverride: 'create',
			tempEntity: {},
			relationPanels: [0],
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
	},
	watch: {
		productOfferingRelation: {
			handler() {
				this.fetch();
			},
			deep: true,
		},
	},
	methods: {
		fetch() {
			this.$refs.list.fetch();
		},
		notifyChange() {
			this.$emit('entityChanged');
		},
	},
};
</script>

<style scoped></style>
