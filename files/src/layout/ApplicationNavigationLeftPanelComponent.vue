<template>
	<div class="py-3 pl-3 pr-1">
		<div class="d-flex flex-row justify-space-between align-center px-1">
			<span class="overline">
				{{ $t('app.label.QUICK_ACCESS') }}
			</span>
			<v-spacer />
			<v-btn
				icon
				name="quick-access-panel-close"
				aria-label="quick-access-panel-close"
				@click="close"
			>
				<v-icon>{{ globalIcons.actions.close }}</v-icon>
			</v-btn>
		</div>

		<div class="pr-3 py-2 pl-1">
			<v-autocomplete
				v-model="repositoryName"
				:items="allRepos"
				:label="$t('app.label.SELECT_TYPE')"
				hide-details
				filled
				rounded
			/>
		</div>

		<div class="pr-3 pb-2 pl-1">
			<v-text-field
				v-model="search"
				:label="$t('app.label.SEARCH')"
				:hint="`${$t('app.label.TOTAL_ITEMS')} ${totalCount}`"
				persistent-hint
				clearable
				:append-icon="globalIcons.actions.magnify"
				:disabled="!repositoryName"
				filled
				rounded
			/>
		</div>

		<div v-if="repositoryName">
			<vue-perfect-scrollbar
				:style="`max-height: ${$vuetify.breakpoint.height - 300}px; padding-right: 12px; `"
				class="pb-3 pl-1"
			>
				<template v-for="entity of entities">
					<v-card :key="entity.id" class="inner-card-shadow">
						<entity-router-link
							class="my-2"
							:entity="entity"
							card
							card-class="elevation-0 pa-2 body-2"
						>
							<template v-slot:card>
								{{ entity.name }}
							</template>
						</entity-router-link>
					</v-card>
				</template>
			</vue-perfect-scrollbar>
			<div class="d-flex flex-row justify-center align-center pt-2 pr-3 pl-1">
				<v-btn
					text
					color="primary"
					style="width: 100%"
					:disabled="!showLoadMore"
					name="quick-access-panel-load-more"
					aria-label="quick-access-panel-load-more"
					@click="loadMore"
				>
					{{ $t('app.label.LOAD_MODE') }}
				</v-btn>
			</div>
		</div>
	</div>
</template>

<script>
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { repositories, RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import startCase from 'lodash-es/startCase';
import { EventBus } from '@/plugins/event-bus';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'ApplicationNavigationLeftPanelComponent',
	components: { EntityRouterLink, VuePerfectScrollbar },
	mixins: {
		globalFetchMixin,
	},
	data() {
		return {
			entities: [],
			offset: 0,
			limit: 10,
			totalCount: 0,
			search: null,
			repositoryName: null,
		};
	},
	computed: {
		showLoadMore() {
			return this.offset + 10 <= this.totalCount;
		},
		allRepos() {
			return Object.keys(TypeMetaFactory.getAllTypes())
				.filter((el) => {
					return TypeMetaFactory.hasOwnComponent(el);
				})
				.sort((a, b) => (a < b ? -1 : 1))
				.map((el) => {
					return {
						text: startCase(el),
						value: TypeMetaFactory.getRepoName(el),
					};
				});
		},
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
	},
	watch: {
		repositoryName(newValue, oldValue) {
			if (newValue && newValue !== oldValue) {
				this.entities = [];
				this.offset = 0;
				this.fetch();
			} else {
				this.entities = [];
				this.offset = 0;
			}
		},
		search(newValue) {
			if (newValue && newValue.length >= 3) {
				this.entities = [];
				this.offset = 0;
				this.fetch();
			} else if (newValue === null || newValue === undefined || newValue === '') {
				this.entities = [];
				this.offset = 0;
				this.fetch();
			}
		},
		$route(newValue, oldValue) {
			if (!this.repositoryName) {
				EventBus.$emit('close-left-panel');
			}
		},
	},
	methods: {
		fetch() {
			if (this.repositoryName) {
				let filter;
				if (this.search && this.search.length >= 3) {
					filter = `name==*${this.search}*,displayName==*${this.search}*,displayName1==*${this.search}*,displayName2==*${this.search}*`;
				}

				RepositoryFactory.get(this.repositoryName)
					.list({
						fetchMode: this.getFetchMode,
						changeRequestId: this.getFetchModeId,
						branchId: this.getFetchModeId,
						limit: this.limit,
						offset: this.offset,
						filter: filter,
						short: true,
					})
					.then((response) => {
						this.totalCount = Number.parseInt(response.headers['x-total-count']);
						this.entities.push(...response.data);
					});
			}
		},
		loadMore() {
			this.offset = this.offset + this.limit;
			this.fetch();
		},
		close() {
			EventBus.$emit('closeLeftPanel');
		},
	},
};
</script>

<style scoped></style>
