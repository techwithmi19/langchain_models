<template>
	<toggle v-model="internalValue" :items="computedLocales" small @change="handleChange" />
</template>

<script>
import Toggle from '@/components/commons/utils/Toggle';
import { mapGetters } from 'vuex';
export default {
	name: 'LocalizationToggle',
	components: { Toggle },
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
	},
	data() {
		return {
			internalValue: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getPrimaryLocale: 'getPrimaryLocale',
			getLocaleConfigurationArray: 'getLocaleConfigurationArray',
		}),
		computedLocales() {
			let result = this.getLocaleConfigurationArray?.map((el) => {
				return {
					value: el,
					text: el,
				};
			});
			return result ? result : [];
		},
	},
	mounted() {
		this.internalValue = this.value ? this.value : this.getPrimaryLocale;
	},
	methods: {
		handleChange(event) {
			this.internalValue = event;
			this.$emit('change', event);
			this.$emit('input', event);
			this.$emit('changeLocale', event);
			this.$emit('selectLocale', event);
		},
	},
};
</script>

<style scoped></style>
