<template>
	<div v-if="getUiDebugMode" class="pa-4 my-1 yellow--text black">
		<div class="font-weight-bold">{{ `[DEBUG] ${computedParentComponentName}` }}</div>
		<div>
			<slot></slot>
		</div>
		<div v-if="!hideProps">
			<div>{{ `Props:` }}</div>
			<vue-perfect-scrollbar style="max-height: 200px">
				<code>{{ $options.parent.$props }}</code>
			</vue-perfect-scrollbar>
		</div>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';

export default {
	name: 'UserInterfaceDebug',
	components: {
		VuePerfectScrollbar,
	},
	props: {
		hideProps: {
			type: Boolean,
			default: false,
		},
	},
	computed: {
		...mapGetters('config', {
			getUiDebugMode: 'getUiDebugMode',
		}),
		computedParentComponentName() {
			return this.$options.parent.$options.name;
		},
	},
};
</script>

<style scoped></style>
