<template>
	<entity-list
		ref="list"
		:hide-title="hideTitle"
		item-no-delete
		item-no-create
		item-no-edit
		hide-creation-button
		disable-search
		fetch-references
		:auto-inject-actions="false"
		permission-type="VerAuditLog"
		sorted-desc
		sorted-by="createdTimestamp"
	>
	</entity-list>
</template>
<script>
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'VerAuditLogView',
	components: {
		EntityList,
	},
	props: {
		hideTitle: Boolean,
	},
	data: () => ({
		deleteForm: false,
	}),
	methods: {},
};
</script>
