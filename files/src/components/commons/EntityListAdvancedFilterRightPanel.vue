<template>
	<div>
		<v-navigation-drawer v-model="panel" fixed right floating temporary clipped width="400">
			<div
				style="height: 55px"
				class="text-h6 d-flex flex-row align-center justify-space-between pl-5 pr-3"
			>
				<div>
					<div>{{ $t('app.label.FILTERS') }}</div>
					<div v-if="entityType" class="body-2 pigeon--text">
						{{ $t(`app.dynamic.types.full.${entityType}`) }}
					</div>
				</div>
				<v-btn icon>
					<v-icon @click="closeAdvancedFilter">{{ globalIcons.actions.close }}</v-icon>
				</v-btn>
			</div>
			<v-divider />
			<div class="pl-5 pr-3 mt-2">
				<entity-list-advanced-filter
					v-if="panel && headers && headers.length > 0"
					:entity-headers="headers"
					:cols-override="12"
					show
					:max-height="$vuetify.breakpoint.height - 200"
					:input-filters="filters"
					:entity-type="entityType"
					@queryAdvancedFilterWithFilters="queryAdvancedFilter"
					@clearAdvancedFilter="clearAdvancedFilter"
					@closeAdvancedFilter="closeAdvancedFilter"
					@updateAvailableAdvancedFilters="updateAvailableAdvancedFilters"
				/>
			</div>
		</v-navigation-drawer>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import EntityListAdvancedFilter from '@/components/commons/EntityListAdvancedFilter';
import { mapGetters } from 'vuex';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'EntityListAdvancedFilterRightPanel',
	components: {
		EntityListAdvancedFilter,
	},
	data() {
		return {
			panel: false,
			headers: null,
			tid: null,
			filters: null,
			entityType: null,
		};
	},
	computed: {
		...mapGetters('advancedFilters', {
			getFilter: 'getFilter',
		}),
	},
	created() {
		EventBus.$on('toggleAdvancedFilterPanel', (event) => {
			this.headers = event?.['headers'];
			this.entityType = event?.['entityType'];
			this.tid = event?.['tid'];
			this.filters = cloneDeep(this.getFilter(event?.['tid']));
			this.panel = true;
		});
	},
	methods: {
		queryAdvancedFilter(event) {
			this.$store
				.dispatch('advancedFilters/addFilter', {
					id: this.tid,
					filters: event?.filters,
				})
				.then(() => {
					EventBus.$emit('advancedFilterPanelQuery', {
						queryDetails: event,
						tid: this.tid,
					});
				});
		},
		clearAdvancedFilter() {
			this.$store.dispatch('advancedFilters/removeFilter', this.tid).then(() => {
				EventBus.$emit('advancedFilterPanelClear', {
					tid: this.tid,
				});
			});
		},
		closeAdvancedFilter() {
			this.panel = false;
			EventBus.$emit('advancedFilterPanelClose', {
				tid: this.tid,
			});
		},
		updateAvailableAdvancedFilters(event) {},
	},
};
</script>

<style scoped></style>
