<template>
	<div>
		<v-menu
			v-if="computedRelevantAlerts && computedRelevantAlerts.length > 0"
			offset-y
			open-on-hover
			nudge-bottom="5"
		>
			<template v-slot:activator="{ on }">
				<div v-on="on">
					<v-icon color="red" size="20">
						{{ globalIcons.label.alert }}
					</v-icon>
				</div>
			</template>
			<v-card elevation="1" class="pa-2">
				<div v-for="alert of computedRelevantAlerts" :key="alert.id" class="py-1">
					<template v-if="alert.message">
						{{ `${alert.message.code}: ${alert.message.defaultMessage}` }}
					</template>
					<template v-else>
						{{ alert }}
					</template>
				</div>
			</v-card>
		</v-menu>
	</div>
</template>

<script>
export default {
	name: 'QuoteItemAlertRenderer',
	props: {
		entity: {
			type: Object,
		},
		alerts: {
			type: Array,
		},
	},
	computed: {
		computedRelevantAlerts() {
			return this.alerts.filter((el) => {
				return el['refId'] === this.entity.id;
			});
		},
	},
};
</script>

<style scoped></style>
