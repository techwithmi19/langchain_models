<template>
	<div v-if="loading" class="d-flex flex-row align-center">
		<slot name="loading" :loading="loading">
			<div>{{ placeholder }}</div>
			<v-progress-circular indeterminate color="primary" size="25" class="mx-2" />
		</slot>
	</div>
	<div v-else>
		<template v-if="!isError">
			<slot name="result" :value="value"></slot>
		</template>
		<template v-else>
			<slot name="error" :error="error"></slot>
		</template>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'PromiseRenderer',
	props: {
		prom: {
			type: Promise,
		},
		placeholder: {
			type: String,
			default: 'Wait loading...',
		},
		reloadTrigger: {
			type: Boolean,
		},
	},
	data() {
		return {
			value: null,
			error: null,
			isError: false,
			loading: false,
		};
	},
	watch: {
		prom(newValue, oldValue) {
			if (newValue !== oldValue) {
				this.resolvePromise();
			}
		},
		reloadTrigger: {
			handler() {
				this.resolvePromise();
			},
		},
	},
	mounted() {
		this.resolvePromise();
	},
	methods: {
		resolvePromise() {
			this.value = null;
			this.error = null;
			this.loading = false;
			this.isError = false;

			if (this.prom) {
				this.loading = true;
				this.prom
					.then((result) => {
						this.value = result;
					})
					.catch((error) => {
						this.error = error;
						this.isError = true;
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.loading = false;
					});
			}
		},
	},
};
</script>

<style scoped></style>
