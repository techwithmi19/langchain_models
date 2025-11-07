<template>
	<div>
		<template v-if="header.value === 'changeRequestId'">
			<versioning-change-request-chips
				:entity="entity"
				:change-request-id="entity.changeRequestId"
				content-class="d-flex flex-wrap"
				display-change-request
				display-branch
			/>
		</template>
		<entity-value-render
			v-else
			fetch-reference
			:entity="entity"
			:definition="header"
			render-null-value
			:multiple-value-filters="multipleValueFilters"
			:style="header.style"
			:class="header.class"
			:render-full-timestamp="renderFullTimestamp"
		/>
	</div>
</template>

<script>
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import EntityValueRender from '@/components/commons/EntityValueRender';

export default {
	name: 'EntityFlatListHeaderFieldValue',
	components: { EntityValueRender, VersioningChangeRequestChips },
	props: {
		header: {
			type: Object,
		},
		entity: {
			type: Object,
		},
		multipleValueFilters: {
			type: Object,
		},
		renderFullTimestamp: {
			type: Boolean,
		},
	},
};
</script>

<style scoped></style>
