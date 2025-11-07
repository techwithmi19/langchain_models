<template>
	<v-card class="pa-2">
		<entity-data-table
			entity-headers-name="headersSLOCharacteristics"
			:entities="offeringCharacteristics"
			:auto-inject-actions="false"
			hide-refresh-button
			hide-column-filtering
			:search="search"
			@searchInput="handleSearchInput"
		>
			<template v-slot:custom.characteristicValues="{ entity: { characteristicValues } }">
				<span v-for="(characteristic, index) of characteristicValues" :key="characteristic.id">
					{{ `${characteristic.name}${characteristicValues.length - 1 !== index ? ',' : ''}` }}
				</span>
			</template>
			<template
				v-slot:custom.defaultVal="{ entity: { defaultListValue, defaultValue, defaultListValues } }"
			>
				<span v-if="defaultValue"> {{ defaultValue }} </span>
				<span v-else-if="defaultListValue"> {{ defaultListValue.name }} </span>
				<span v-else-if="defaultListValues && defaultListValues.length > 0">
					{{ getItemText(defaultListValues) }}
				</span>
			</template>
		</entity-data-table>
	</v-card>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import { isEmpty } from 'lodash-es';

export default {
	name: 'SecondLevelOfferingCharacteristicsInvolvementComponent',
	components: { EntityDataTable },
	props: {
		offeringCharacteristics: {
			type: Array,
		},
	},
	data() {
		return {
			search: null,
		};
	},
	methods: {
		getItemText(defaultListValues) {
			return this.covertObjectArrayToStringArray(defaultListValues)?.join(',');
		},
		covertObjectArrayToStringArray(defaultListValues) {
			const stringArray = [];
			if (!isEmpty(defaultListValues)) {
				defaultListValues?.forEach((item) => {
					stringArray.push(item.name);
				});
			}

			return stringArray;
		},
		handleSearchInput(searchString) {
			this.search = searchString;
		},
	},
};
</script>

<style scoped></style>
