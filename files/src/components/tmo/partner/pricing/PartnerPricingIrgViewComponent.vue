<template>
	<entity-list
		entity-table-config-name="headersIrgPricePlans"
		hide-creation-button
		:auto-inject-actions="false"
		:enable-advanced-filters="false"
		:parent-entity-id="parentEntityId"
		:entities="entities"
		:customLoading="dataLoading"
		:custom-data-table-item-filter-function="customFilter"
		@refreshDataTableData="fetchIrg"
		@searchInput="handleSearchInput"
	>
		<template v-slot:customTableCol="{ entity, customHeader }">
			<template v-if="customHeader.value === 'irg'">
				<span class="d-flex flex-column">
					<span>{{ entity?.[0]?.irg }}</span>
				</span>
			</template>
			<template v-if="customHeader.value === 'eventType'">
				<v-row>
					<div v-for="(item, index) in entity" :key="index">
						<span class="d-flex flex-column mr-2">
							<entity-router-link
								class=""
								v-if="isValidObject(item)"
								:entity="item"
								nameKey="eventType"
							/>
						</span>
					</div>
				</v-row>
			</template>
		</template>
	</entity-list>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import EntityList from '@/components/commons/EntityList.vue';
import EntityValueRender from '@/components/commons/EntityValueRender.vue';
import EntityRouterLink from '@/components/commons/EntityRouterLink.vue';
import { EventBus } from '@/plugins/event-bus';
import isObject from 'lodash-es/isObject';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
@Component({
	components: {
		EntityList,
		EntityValueRender,
		EntityRouterLink,
	},
})
export default class PartnerPricingIrgViewComponent extends Vue {
	@Prop({ type: String })
	public readonly parentEntityId!: any;

	@Prop({ type: Object })
	public readonly partner!: any;

	public dataLoading = false;
	public entities = [];
	public search = '';

	created() {
		this.fetchIrg();
	}

	async fetchIrg() {
		try {
			this.dataLoading = true;
			const { data: irgs } = await RepositoryFactory.get('repoIrgPricing').getIrgRates(
				this.parentEntityId
			);
			this.entities = this.sortEntities(Object.values(irgs));
		} catch (error) {
			EventBus.$emit('global-error', error);
		} finally {
			this.dataLoading = false;
		}
	}

	sortEntities(irgs) {
		return irgs.sort((a, b) => {
			return Number(a?.[0]?.irg.slice(3)) - Number(b?.[0]?.irg?.slice(3));
		});
	}

	handleSearchInput(searchString) {
		this.search = searchString;
	}

	isValidObject(entity) {
		return isObject(entity);
	}

	customFilter(entity) {
		let filterEntity = true;
		let eventType = false;
		if (entity && this.search) {
			Object.values(entity)?.forEach((el: any) => {
				if (this.isValidObject(el)) {
					if (!el?.irg?.includes(this.search?.toUpperCase())) {
						filterEntity = false;
					}

					if (el?.eventType?.includes(this.search?.toUpperCase())) {
						eventType = true;
					}
				}
			});
		}
		return eventType || filterEntity;
	}
}
</script>

<style scoped></style>
