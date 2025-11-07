<template>
	<div v-if="getSlowNetworkUI || ignoreGlobalConfig">
		<div class="flex-grow-1 d-flex flex-row justify-center pt-10 pb-4">
			<span class="display-1 grey--text">{{ $t('app.label.LOADING') }}</span>
		</div>
		<div class="d-flex flex-row justify-center">
			<div class="d-flex flex-col col-2">
				<v-progress-linear color="primary" indeterminate rounded height="6" />
			</div>
		</div>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'EntityViewLoader',
	props: {
		ignoreGlobalConfig: {
			type: Boolean,
		},
	},
	computed: {
		...mapGetters('config', {
			getSlowNetworkUI: 'getSlowNetworkUI',
		}),
	},
};
</script>
