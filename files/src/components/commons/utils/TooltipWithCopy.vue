<template>
	<v-menu
		content-class="elevation-0"
		offset-y
		nudge-bottom="5"
		max-width="500"
		close-on-click
		open-on-hover
		close-delay="200"
	>
		<template v-slot:activator="{ on }">
			<div v-on="on">
				<slot name="activator"> </slot>
			</div>
		</template>
		<div class="tooltip-with-copy px-3 py-2">
			<slot name="message">
				{{ message }}
			</slot>
			<div class="d-flex justify-end">
				<slot name="copyActionPrepend"></slot>
				<a class="tooltip-with-copy-link" @click.stop="copy">{{ $t('app.label.COPY_ACTION') }}</a>
			</div>
		</div>
	</v-menu>
</template>

<script>
import isObject from 'lodash-es/isObject';

export default {
	name: 'TooltipWithCopy',
	props: {
		message: {
			type: [String, Object],
		},
	},
	methods: {
		copy() {
			let tempMessage;
			if (isObject(this.message)) {
				tempMessage = JSON.stringify(this.message);
			} else {
				tempMessage = `${this.message}`;
			}
			this.$copyText(tempMessage);
		},
	},
};
</script>

<style scoped>
.tooltip-with-copy {
	background-color: rgba(97, 97, 97, 0.9);
	color: white;
}

.tooltip-with-copy-link {
	color: lightblue;
	text-decoration: underline;
}
</style>
