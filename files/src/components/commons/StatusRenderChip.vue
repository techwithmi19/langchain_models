<template>
	<v-chip
		v-if="computedResult"
		outlined
		:color="computedResult.color"
		:text-color="computedResult.color"
		:small="small"
	>
		<v-icon :small="small" left :color="computedResult.color">{{ computedResult.icon }}</v-icon>
		{{ computedResult.text }}
	</v-chip>
</template>
<script>
import icons from '@/utils/mixins/icons/icons-configuration';

export default {
	name: 'StatusRenderChip',
	mixins: [icons],
	props: {
		result: {
			type: String,
			required: true,
		},
		small: {
			type: Boolean,
			default: true,
		},
	},
	computed: {
		computedResult() {
			if (this.result === 'success') {
				return {
					icon: this.globalIcons.result.success,
					color: 'green lighten-1',
					text: this.$t('app.label.SYNC_SUCCESS'),
				};
			}
			if (this.result === 'failed') {
				return {
					icon: this.globalIcons.result.failed,
					color: 'red lighten-1',
					text: this.$t('app.label.SYNC_FAILED'),
				};
			}
			if (this.result === 'in_progress') {
				return {
					icon: this.globalIcons.result.none,
					color: 'blue lighten-1',
					text: this.$t('app.label.SYNC_NONE'),
				};
			}
			return {
				icon: this.globalIcons.result.none,
				color: 'blue lighten-1',
				text: this.result,
			};
		},
	},
};
</script>
