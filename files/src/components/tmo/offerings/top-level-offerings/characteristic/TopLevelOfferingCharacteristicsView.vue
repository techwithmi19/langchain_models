<template>
	<v-card class="pa-2">
		<entity-data-table
			entity-headers-name="headersTopLevelOfferingCharacteristics"
			:entities="involvements"
			:auto-inject-actions="false"
			hide-refresh-button
			hide-column-filtering
			:search="search"
			@searchInput="handleSearchInput"
			:customFuseOptions="customFuseOptions"
		>
			<template v-slot:custom.name="{ entity }">
				<template v-if="entity.name !== 'Suspend MRC Flag'">
					<v-row>
						{{ entity.name }}
					</v-row>
				</template>
				<template v-else>{{ 'Delayed Billing / Suspend MRC Flag' }}</template>
			</template>
			<template
				v-slot:custom.offeringCharacteristic.characteristicValues="{
					entity: { offeringCharacteristic },
				}"
			>
				<template v-if="offeringCharacteristic && offeringCharacteristic.characteristicValues">
					<span
						v-for="(characteristic, index) of offeringCharacteristic.characteristicValues"
						:key="characteristic.id"
					>
						{{
							`${characteristic.name}${
								offeringCharacteristic.characteristicValues.length - 1 !== index ? ';' : ''
							}`
						}}
					</span>
				</template>
			</template>
		</entity-data-table>
	</v-card>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import { mapGetters } from 'vuex';
export default {
	name: 'TopLevelOfferingCharacteristicsView',
	components: {
		EntityDataTable,
	},
	props: {
		involvements: {
			type: Array,
		},
	},
	data() {
		return {
			search: null,
			customFuseOptions: {
				threshold: 0,
			},
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getUser: 'getUser',
		}),
		roleUserTooltipChange() {
			let roleAvailable = false;
			this.getUser?.roleNames?.forEach((el) => {
				if (['PCW Write/Edit', 'PCW Read Only'].includes(el)) {
					roleAvailable = true;
				}
			});
			return roleAvailable;
		},
	},
	methods: {
		handleSearchInput(searchString) {
			this.search = searchString;
		},
	},
};
</script>

<style scoped></style>
