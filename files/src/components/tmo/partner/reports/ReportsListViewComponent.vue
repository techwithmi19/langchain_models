<template>
	<v-card class="tmo-reports-list">
		<v-card-title class="tmo-reports-list__title tmo-typography-15px-medium">
			{{ $t('app.label.tmo.ENABLED_REPORTS') }}
		</v-card-title>
		<v-list class="tmo-reports-list__list">
			<v-list-item v-for="item in entityItems" :key="item.id" class="tmo-reports-list__list-item">
				<v-list-item-icon class="tmo-reports-list__icon">
					<v-icon small color="grey">
						{{ globalIcons.actions.confirm }}
					</v-icon>
				</v-list-item-icon>
				<v-list-item-content class="tmo-reports-list__list-item-content">
					<v-list-item-title class="tmo-reports-list tmo-typography-13px-regular">{{
						item.name
					}}</v-list-item-title>
				</v-list-item-content>
			</v-list-item>
		</v-list>
	</v-card>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ReportListViewComponent',
	props: {
		parentEntityId: {
			type: String,
		},
	},
	data() {
		return {
			entityItems: [],
		};
	},
	created() {
		this.fetch();
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoPartnerReports')
				.list({ parentId: this.parentEntityId })
				.then((response) => {
					this.entityItems = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-reports-list {
	&__title {
		padding: 24px 0 6px 32px;
	}

	&__list {
		padding: 0 0 18px 32px;
	}

	&__list-item {
		padding: 0;
		min-height: 20px;
		margin: 8px 0;
	}

	&__icon {
		margin: 3px 17px 0 4px !important;
		min-width: 15px;
	}

	&__list-item-content {
		padding: 0;
	}
}
</style>
