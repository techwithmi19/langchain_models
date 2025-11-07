<template>
	<v-icon
		class="mx-1"
		size="10"
		:color="getChangeRequestById(changeRequestId)['branch']['isActive'] ? 'green' : 'orange'"
	>
		{{ globalIcons.label.circle }}
	</v-icon>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'EntityStatusIcon',
	props: {
		changeRequestId: {
			type: String,
			required: true,
		},
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
	},
};
</script>

<style scoped></style>
