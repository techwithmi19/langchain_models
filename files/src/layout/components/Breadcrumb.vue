<template>
	<v-breadcrumbs
		v-if="breadcrumbList"
		large
		divider="/"
		class="pl-0 pr-0 pb-0 pt-2"
		:items="breadcrumbList"
	>
		<template v-slot:item="{ item }">
			<v-breadcrumbs-item
				:to="item.to != null ? item.to : ''"
				exact
				:name="$route.params.name ? $route.params.name : computedContext.name"
				:aria-label="$route.params.name ? $route.params.name : computedContext.name"
			>
				<template v-if="item.text === 'entity-name'">
					<entity-truncated-field
						class="overline"
						style="font-size: 11px !important"
						:field-text="$route.params.name ? $route.params.name : computedContext.name"
						hide-tooltip
						hide-copy
					/>
				</template>
				<template v-else>
					<entity-truncated-field
						class="overline"
						style="font-size: 11px !important"
						:field-text="item.text"
						hide-copy
					/>
				</template>
			</v-breadcrumbs-item>
		</template>
	</v-breadcrumbs>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import EntityTruncatedField from '../../components/commons/EntityTruncatedField';

export default {
	name: 'Breadcrumb',
	components: { EntityTruncatedField },
	data() {
		return {
			breadcrumbList: [],
		};
	},
	computed: {
		...mapGetters('catalog', {
			context: 'getContext',
		}),
		computedContext() {
			return this.context;
		},
		computedRoute() {
			return this.$route;
		},
	},
	watch: {
		$route() {
			this.updateBreadcrumbList();
		},
		'$i18n.locale': {
			handler() {
				this.updateBreadcrumbList();
			},
		},
		computedContext() {
			this.updateBreadcrumbList();
		},
	},
	mounted() {
		this.updateBreadcrumbList();
	},
	methods: {
		updateBreadcrumbList() {
			this.breadcrumbList = [];

			// this.breadcrumbList.push({
			// 	text: this.$t('app.tab.HOME'),
			// 	to: '/',
			// });

			if (this.$route.meta?.['breadcrumb']) {
				this.breadcrumbList.push(
					...this.$route.meta['breadcrumb'].map((el) => {
						return {
							...el,
							text: this.$t(el.localizationKey),
						};
					})
				);
			} else {
				for (let matchedRoute of this.$route.matched) {
					this.breadcrumbList.push({
						text: this.$t(matchedRoute?.meta?.['titleLocalizationKey']),
						to: matchedRoute?.path,
					});
				}
			}

			if (this.computedContext?.name) {
				this.breadcrumbList.push({
					text: this.computedContext.name,
				});
				// TODO BE needs to return property name in order to remove this new condition
			} else if (this.computedContext?.promotionName) {
				this.breadcrumbList.push({
					text: this.computedContext.promotionName,
				});
			}
		},
	},
};
</script>

<style scoped></style>
