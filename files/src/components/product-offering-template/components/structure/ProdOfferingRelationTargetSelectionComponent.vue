<template>
	<div>
		<div class="px-3">
			<div class="d-flex flex-row align-center justify-space-between py-2">
				<div class="pigeon--text font-weight-bold">
					<template v-if="relationTargetTypeToggle === 'product'">
						{{ $t('app.entity.PRODUCT_OFFERING_TEMPLATES') }}
					</template>
					<template v-else>
						{{ $t('app.entity.HIERARCHICAL_CATEGORIES') }}
					</template>
				</div>
				<v-spacer />
				<v-btn icon @click="$emit('discard')">
					<v-icon>{{ globalIcons.actions.close }}</v-icon>
				</v-btn>
			</div>
			<v-card class="my-1 pa-2" elevation="1">
				<v-text-field
					v-model="relationSearch"
					:label="$t('app.label.SEARCH')"
					filled
					rounded
					hide-details
					dense
					clearable
					class="mb-3"
				/>
				<toggle v-model="relationTargetTypeToggle" :items="relationToggleItems" mandatory block />
			</v-card>
		</div>
		<vue-perfect-scrollbar :style="`height: ${$vuetify.breakpoint.height - 470}px`">
			<template v-for="element of computedRelations">
				<v-card :key="element.id" class="my-1 mx-3 pa-2" elevation="1" @click="select(element)">
					<div class="body-1">{{ element.name }}</div>
					<!--										<div class="body-2 blue-grey&#45;&#45;text">-->
					<!--											{{ `Type: ${element.valueType} ${element.isList ? ' / LIST' : ''}` }}-->
					<!--										</div>-->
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
import Toggle from '@/components/commons/utils/Toggle';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import Fuse from 'fuse.js';
import { mapGetters } from 'vuex';

export default {
	name: 'ProdOfferingRelationTargetSelectionComponent',
	components: {
		VersioningChangeRequestChips,
		Toggle,
		VuePerfectScrollbar,
	},
	props: {
		sourceTemplate: {
			type: Object,
		},
	},
	data() {
		return {
			relationSearch: null,
			relationToggleItems: [
				{
					value: 'product',
					text: 'Template',
				},
				{
					value: 'category',
					text: 'Hierarchical Category',
				},
			],
			relationTargetTypeToggle: 'product',
		};
	},
	computed: {
		...mapGetters('catalog', {
			getReferenceWithChangeRequestContext: 'getReferenceWithChangeRequestContext',
		}),
		computedRelations() {
			let resultRef = [];
			if (this.relationTargetTypeToggle === 'product') {
				if (this.sourceTemplate?.['isOneTimeOffering']) {
					resultRef = this.computedTemplates.filter((el) => el['isOneTimeOffering']);
				} else {
					resultRef = this.computedTemplates;
				}
			} else if (this.relationTargetTypeToggle === 'category') {
				resultRef = this.computedCategories;
			} else {
				resultRef = [];
			}

			if (resultRef?.length > 0) {
				let fuse = new Fuse(resultRef, {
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
				});
				if (this.relationSearch && this.relationSearch !== '') {
					let fuseResult = fuse.search(this.relationSearch);
					let result = [];
					for (const el of fuseResult) {
						result.push(el.item);
					}
					return result;
				} else {
					return resultRef;
				}
			} else {
				return [];
			}
		},
		computedTemplates() {
			return this.getReferenceWithChangeRequestContext('ProductOfferingTemplate');
		},
		computedCategories() {
			return this.getReferenceWithChangeRequestContext('ProductOfferingHierarchicalCategory');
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
