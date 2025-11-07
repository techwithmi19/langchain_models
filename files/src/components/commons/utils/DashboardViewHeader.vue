<template>
	<div class="d-flex flex-row align-center">
		<span class="headline">{{ computedTitle }}</span>
		<v-btn
			v-if="guidePage && getHelpEnabled"
			icon
			:to="{
				name: 'guide',
				query: { page: guidePage },
				params: { originalRoute: $route },
			}"
			name="open-guide"
			aria-label="open-guide"
			style="margin-top: -10px; margin-bottom: -10px"
			class="mx-2"
		>
			<v-icon>{{ globalIcons.label.info }}</v-icon>
		</v-btn>
	</div>
</template>

<script>
import router from '@/router/router';
import { mapGetters } from 'vuex';

export default {
	name: 'DashboardViewHeader',
	props: {
		guidePage: {
			type: String,
		},
		titleOverride: {
			type: String,
		},
	},
	computed: {
		...mapGetters('config', {
			getHelpEnabled: 'getHelpEnabled',
		}),
		computedTitle() {
			if (this.titleOverride) {
				return this.titleOverride;
			}

			if (this.$route?.meta?.titleLocalizationKey) {
				return this.$t(this.$route.meta.titleLocalizationKey);
			}

			return this.$route.meta.title;
		},
	},
	methods: {
		clickHelp() {
			router.push({
				name: 'guide',
				hash: this.tabs[this.activeTab].helpHash,
				query: {
					page: this.tabs[this.activeTab].helpPage,
				},
				params: {
					page: this.tabs[this.activeTab].helpPage,
					originalRoute: this.$route,
				},
			});
		},
	},
};
</script>

<style scoped></style>
