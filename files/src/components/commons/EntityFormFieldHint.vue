<template>
	<div v-if="formField && (formField.info || formField['tooltipMessageCode'])" class="pl-1">
		<v-tooltip
			bottom
			:disabled="!formField['tooltipMessageCode']"
			content-class="ma-0 pa-0"
			max-width="650px"
		>
			<template v-slot:activator="{ on }">
				<v-btn
					v-if="formField.info && getHelpEnabled"
					icon
					:disabled="!formField.info"
					:to="{
						name: 'guide',
						query: { page: formField.info },
						params: { originalRoute: $route },
					}"
					v-on="on"
				>
					<v-icon size="20">{{ globalIcons.label.info }}</v-icon>
				</v-btn>
				<v-icon v-else size="18" v-on="on">{{ globalIcons.label.info }}</v-icon>
			</template>
			<span v-if="formField['tooltipMessageCode']">
				<v-alert
					border="left"
					colored-border
					color="primary"
					class="text-justify body-2 ma-0 elevation-2"
				>
					<p
						style="white-space: pre-line"
						v-html="$t('app.tooltip.' + formField['tooltipMessageCode'])"
					></p>
				</v-alert>
			</span>
		</v-tooltip>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'EntityFormFieldHint',
	props: {
		formField: {
			type: Object,
		},
	},
	computed: {
		...mapGetters('config', {
			getHelpEnabled: 'getHelpEnabled',
		}),
	},
};
</script>

<style scoped></style>
