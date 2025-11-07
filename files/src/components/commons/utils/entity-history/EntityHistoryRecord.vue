<template>
	<div>
		<div v-if="header.value === 'version'" class="d-flex align-center justify-end">
			<v-icon v-if="historyItem['version'] === entity['version']" color="sonic" class="mr-1">
				{{ globalIcons.label.circleMedium }}
			</v-icon>
			<v-icon v-if="historyItemNavigateable !== 0" class="mr-2" size="16">
				{{ globalIcons.actions.archive }}
			</v-icon>
			<template v-if="historyItemNavigateable === 0">
				<entity-router-link :entity="historyItem" :title="`V.${historyItem[header.value]}`" />
			</template>
			<template v-else>{{ `V.${historyItem[header.value]}` }}</template>
		</div>
		<template v-else-if="header.value === 'changeRequestId'">
			<versioning-change-request-chips
				:change-request-id="historyItem.changeRequestId"
				display-change-request
			/>
		</template>
		<template v-else>
			<template v-if="header.type === 'dateTime'">
				<entity-timestamp-field :field="historyItem[header.value]" />
			</template>
			<template v-else>
				{{ historyItem[header.value] }}
			</template>
		</template>
	</div>
</template>

<script>
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import EntityTimestampField from '@/components/commons/EntityTimestampField';

export default {
	name: 'EntityHistoryRecord',
	components: { EntityTimestampField, VersioningChangeRequestChips, EntityRouterLink },
	props: {
		historyItem: {
			type: Object,
		},
		historyItemNavigateable: {
			type: Number,
		},
		header: {
			type: Object,
		},
		entity: {
			type: Object,
		},
	},
};
</script>

<style scoped></style>
