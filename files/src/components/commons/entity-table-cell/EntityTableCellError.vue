<template>
	<div class="entity-table-cell-error">
		<v-tooltip :top="top" :right="right">
			<template v-slot:activator="{ on, attrs }">
				<v-icon v-bind="attrs" color="#EB5757" small v-on="on">
					{{ globalIcons.result.alert }}
				</v-icon>
			</template>
			<span>{{ validationErrorMessages[0] }}</span>
		</v-tooltip>
	</div>
</template>

<script>
export default {
	name: 'EntityTableCellError',
	props: {
		validationErrorMessages: {
			type: Array,
		},
		top: {
			type: Boolean,
			default: false,
		},
		right: {
			type: Boolean,
			default: true,
		},
	},
};
</script>

<style lang="scss">
.entity-table-cell-error {
	align-self: center;
}
</style>
