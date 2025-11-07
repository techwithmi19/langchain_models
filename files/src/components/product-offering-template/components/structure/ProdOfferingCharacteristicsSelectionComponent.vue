<template>
	<div>
		<div class="px-3">
			<div class="d-flex flex-row align-center justify-space-between py-2">
				<div class="pigeon--text font-weight-bold">
					{{ $t('app.entity.CHARACTERISTICS') }}
				</div>
				<v-spacer />
				<v-btn icon @click="$emit('discard')">
					<v-icon>{{ globalIcons.actions.close }}</v-icon>
				</v-btn>
			</div>
			<v-card class="my-1 pa-2" elevation="1">
				<v-text-field
					v-model="charSearch"
					:label="$t('app.label.SEARCH')"
					filled
					rounded
					hide-details
					dense
					clearable
				/>
			</v-card>
		</div>
		<vue-perfect-scrollbar :style="`height: ${$vuetify.breakpoint.height - 470}px`">
			<template v-for="element of computedCharacteristics">
				<v-card :key="element.id" class="my-1 pa-2 mx-3" elevation="1" @click="select(element)">
					<div class="body-1">{{ element.name }}</div>
					<div class="body-2 blue-grey--text">
						{{ `Type: ${element.valueType} ${element.isList ? ' / LIST' : ''}` }}
					</div>
					<div class="d-flex flex-row align-center justify-end">
						<versioning-change-request-chips
							:change-request-id="element.changeRequestId"
							content-class="pa-0"
						/>
					</div>
				</v-card>
			</template>
		</vue-perfect-scrollbar>
	</div>
</template>

<script>
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import Fuse from 'fuse.js';
import { mapGetters } from 'vuex';

export default {
	name: 'ProdOfferingCharacteristicsSelectionComponent',
	components: {
		VersioningChangeRequestChips,
		VuePerfectScrollbar,
	},
	data() {
		return {
			charSearch: null,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getReferenceWithChangeRequestContext: 'getReferenceWithChangeRequestContext',
		}),
		computedCharacteristics() {
			let fuse = new Fuse(
				this.getReferenceWithChangeRequestContext('ProductOfferingCharacteristic'),
				{
					keys: [
						'id',
						'name',
						'displayName',
						'displayName1',
						'displayName2',
						'description',
						'description1',
						'description2',
					],
				}
			);
			if (this.charSearch && this.charSearch !== '') {
				let fuseResult = fuse.search(this.charSearch);
				let result = [];
				for (const el of fuseResult) {
					result.push(el.item);
				}
				return result;
			} else {
				return this.getReferenceWithChangeRequestContext('ProductOfferingCharacteristic');
			}
		},
	},
	methods: {
		select(event) {
			this.$emit('select', event);
			this.$emit('input', event);
		},
	},
};
</script>

<style scoped></style>
