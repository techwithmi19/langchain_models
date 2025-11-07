<template>
	<div :class="contentClass ? contentClass : 'd-flex flex-row flex-wrap align-center justify-end'">
		<template v-if="changeRequestId && !computedChangeRequest.isMock">
			<v-chip
				v-if="entity && entity.version"
				small
				dark
				:class="entity.version <= 0 ? 'red' : 'blue darken-3'"
			>
				<template v-if="entity.version <= 0">{{ $t('app.label.DELETED') }}</template>
				<template v-else>{{ `V.${entity.version}` }}</template>
			</v-chip>
			<v-chip v-if="displayChangeRequest" color="blue" text-color="white" small>
				<v-icon small color="white" class="mr-1">{{ globalIcons.versioning.cr }}</v-icon>
				{{ computedChangeRequest.name }}
			</v-chip>
			<v-chip v-if="displayBranch" color="orange darken-2" text-color="white" small>
				<v-icon small color="white" class="mr-1">{{ globalIcons.versioning.branch }}</v-icon>
				{{ computedChangeRequest.branch.name }}
			</v-chip>
			<v-chip v-if="displayBaseline" color="blue-grey" text-color="white" small>
				<v-icon small color="white" class="mr-1">{{ globalIcons.versioning.baseline }}</v-icon>
				<span>
					{{ `${$t('app.label.BASELINE_LC')} ${computedChangeRequest.branch.masterRevision}` }}
				</span>
			</v-chip>
			<!--			<v-chip v-if="computedChangeRequest.branch.isActive" color="green" text-color="white" small>-->
			<!--				<v-icon small color="white" class="mr-1">{{ globalIcons.versioning.master }}</v-icon>-->
			<!--				<span>-->
			<!--					{{-->
			<!--						`${$t('app.label.MASTER_LC')} ${computedChangeRequest.branch.activatedMaster.revision}`-->
			<!--					}}-->
			<!--				</span>-->
			<!--			</v-chip>-->
		</template>
		<template v-else-if="computedChangeRequest.isMock">
			<v-chip color="green" text-color="white" small>
				<v-icon small color="white" class="mr-1">{{ globalIcons.versioning.master }}</v-icon>
				<span>{{ $t('app.label.MASTER_LC') }}</span>
			</v-chip>
		</template>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'VersioningChangeRequestChips',
	props: {
		changeRequestId: {
			type: String,
		},
		displayBaseline: {
			type: Boolean,
		},
		displayChangeRequest: {
			type: Boolean,
		},
		displayBranch: {
			type: Boolean,
			default: true,
		},
		xSmall: {
			type: Boolean,
		},
		changeRequest: {
			type: Object,
		},
		contentClass: {
			type: String,
			// default: 'pa-1',
		},
		entity: {
			type: Object,
		},
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		computedChangeRequest() {
			return this.changeRequest
				? this.changeRequest
				: this.getChangeRequestById(this.changeRequestId);
		},
	},
};
</script>

<style scoped>
>>> .v-chip {
	margin: 1px !important;
}
</style>
