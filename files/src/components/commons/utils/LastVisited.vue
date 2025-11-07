<template>
	<div v-frag>
		<template v-for="(lastVisited, idx) in computedLastVisitedItems">
			<template v-if="lastVisited.path">
				<entity-router-link
					v-if="lastVisited.id && lastVisited.type"
					:key="idx"
					card
					:entity="lastVisited"
					card-class="smoke elevation-0 last-visited-card my-1"
				>
					<template v-slot:card="{ entity }">
						<v-card-title class="body-2">
							<span class="d-flex flex-column flex-grow-1 last-visited-card-text">
								{{ entity.name }}
							</span>
						</v-card-title>
						<v-card-subtitle>{{ $t(`app.dynamic.types.full.${entity.type}`) }}</v-card-subtitle>
						<v-card-actions class="d-flex flex-row justify-end px-3">
							<v-icon size="20" color="primary">{{ globalIcons.label.eye }}</v-icon>
							<span class="px-1 last-visited-card-actions primary--text">
								{{ $t('app.label.VIEW') }}
							</span>
						</v-card-actions>
					</template>
				</entity-router-link>
				<v-card
					v-else-if="!lastVisited.id && !lastVisited.type"
					:key="idx"
					class="last-visited-card my-1"
					color="smoke"
					:to="lastVisited.path"
					elevation="0"
				>
					<v-card-title class="body-2">
						<span class="d-flex flex-column flex-grow-1 last-visited-card-text">
							{{
								lastVisited.titleLocalizationKey
									? $t(lastVisited.titleLocalizationKey)
									: lastVisited.title
							}}
						</span>
					</v-card-title>
					<v-card-subtitle>{{ lastVisited.subTitle }}</v-card-subtitle>
					<v-card-actions class="d-flex flex-row justify-end px-3">
						<v-icon size="20" color="primary">{{ globalIcons.label.eye }}</v-icon>
						<span class="px-1 last-visited-card-actions primary--text">
							{{ $t('app.label.VIEW') }}
						</span>
					</v-card-actions>
				</v-card>
			</template>
		</template>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import EntityRouterLink from '@/components/commons/EntityRouterLink';

export default {
	name: 'LastVisited',
	components: { EntityRouterLink },
	props: {
		displayOnlyIdItems: {
			type: Boolean,
			default: false,
		},
	},
	computed: {
		computedLastVisitedItems() {
			let result;
			if (this.displayOnlyIdItems) {
				result = this.getLastVisited.filter((el) => el.id);
			} else {
				result = this.getLastVisited;
			}
			return result.filter((el) => {
				return (el.id && el.type) || (!el.id && !el.type);
			});
		},
		...mapGetters('history', {
			getLastVisited: 'getLastVisited',
		}),
	},
	watch: {
		$route(to) {
			this.registerLastVisited(to);
		},
	},
	created() {
		EventBus.$on('last-visited', (route) => {
			this.registerLastVisited(route);
		});
	},
	methods: {
		registerLastVisited(to) {
			this.$store.dispatch('history/recordLastVisited', {
				path: to.fullPath,
				name: to?.params?.name,
				title: to.params && to.params.id ? to.params.name : to.meta.title,
				titleLocalizationKey: to?.meta?.titleLocalizationKey,
				subTitle: to.name,
				action: 'view',
				id: to?.params?.id,
				type: to?.params?.type,
				changeRequestId: to?.params?.changeRequestId,
			});
		},
	},
};
</script>

<style scoped>
>>> .last-visited-card-text {
	font-size: 0.925rem !important;
}

>>> .last-visited-card-actions {
	font-size: 0.875rem !important;
	font-weight: bold !important;
}
</style>
