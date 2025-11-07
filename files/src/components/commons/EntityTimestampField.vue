<template>
	<v-tooltip v-if="field" bottom>
		<template v-slot:activator="{ on }">
			<span :class="displayFullTimezone ? '' : 'text-no-wrap'" v-on="on">
				{{ timestamp }}
			</span>
		</template>
		<div>{{ formattedTimestamp.tz }}</div>
		<div>{{ `UTC: ${formattedTimestamp.utc}` }}</div>
		<div>{{ `Local: ${formattedTimestamp.local}` }}</div>
	</v-tooltip>
	<span v-else>{{ $t('app.label.EMPTY_VALUE') }}</span>
</template>

<script>
import Formatters from '@/utils/Formatters';
import { mapGetters } from 'vuex';

export default {
	name: 'EntityTimestampField',
	props: {
		field: {
			type: [String, Date],
		},
		utc: {
			type: Boolean,
		},
		displayFullTimezone: {
			type: Boolean,
		},
	},
	computed: {
		timestamp() {
			if (
				this.displayFullTimezone ||
				this.getDefaultConfigurationValueByName('displayFullTimestampInDataTables') === 'Enabled'
			) {
				if (this.utc) {
					return this.formattedTimestamp.utc;
				} else {
					return this.formattedTimestamp.tz;
				}
			} else {
				return this.formattedTimestampShort;
			}
		},
		formattedTimestamp() {
			let format = 'DD-MM-YYYY HH:mm:ss Z z';
			let formatUtc = 'DD-MM-YYYY HH:mm:ss Z z';
			let source = this.field ? this.field : null;
			if (source) {
				return {
					tz: this.$moment(source).format(format),
					utc: this.$moment(source).utc().format(formatUtc),
					local: this.$moment(source).local().format(format),
				};
			} else {
				return null;
			}
		},
		formattedTimestampShort() {
			let source = this.field ? this.field : null;
			if (source) {
				return this.$moment(this.field).format(Formatters.DATE_FORMAT_VIEWONLY);
			} else {
				return null;
			}
		},
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
	},
};
</script>

<style scoped></style>
