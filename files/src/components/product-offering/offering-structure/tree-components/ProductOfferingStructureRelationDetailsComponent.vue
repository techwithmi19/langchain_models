<template>
	<div class="d-flex flex-row flex-wrap" style="max-width: 250px !important">
		<template v-if="entity.type === 'ProductOffering'">
			<!--			<v-chip
				v-if="computedOverrideDetailsText"
				small
				color="red darken-1"
				dark
				class="font-weight-bold chip-with-margin"
			>
				{{ computedOverrideDetailsText }}
			</v-chip>-->
			<product-offering-structure-relation-override-props-render
				v-if="computedOverrideDetails"
				:relation-override="computedOverrideDetails"
				:override-text="computedOverrideDetailsText"
			/>
			<v-chip
				v-if="computedOverrideDetails && computedOverrideDetails['isRetainChildOffers']"
				small
				color="red darken-1"
				dark
				class="font-weight-bold chip-with-margin"
			>
				{{ $t('app.label.RETAIN_CHILD_OFFERS') }}
			</v-chip>
		</template>

		<template v-else-if="entity.type === 'ProductOfferingHierarchicalCategory'">
			<!--			<v-chip
				v-if="computedOverrideDetailsText"
				small
				color="red darken-1"
				dark
				class="font-weight-bold chip-with-margin"
			>
				{{ computedOverrideDetailsText }}
			</v-chip>-->
			<product-offering-structure-relation-override-props-render
				v-if="computedOverrideDetails"
				:relation-override="computedOverrideDetails"
				:override-text="computedOverrideDetailsText"
			/>
			<v-chip
				v-if="computedOverrideDetails && computedOverrideDetails['isRetainChildOffers']"
				small
				color="red darken-1"
				dark
				class="font-weight-bold chip-with-margin"
			>
				{{ $t('app.label.RETAIN_CHILD_OFFERS') }}
			</v-chip>

			<v-chip
				v-if="
					computedHierarchicalCategoryOverrideDetails &&
					computedHierarchicalCategoryOverrideDetailsText
				"
				small
				color="red darken-1"
				dark
				class="font-weight-bold chip-with-margin"
			>
				{{ computedHierarchicalCategoryOverrideDetailsText }}
			</v-chip>

			<v-chip v-else-if="computedHierarchicalCategoryDetailsText" small class="chip-with-margin">
				{{ computedHierarchicalCategoryDetailsText }}
			</v-chip>
		</template>

		<template v-else-if="entity.type === 'ProductOfferingRelation'">
			<v-chip v-if="computedRelationDetailsText" small class="chip-with-margin">
				{{ computedRelationDetailsText }}
			</v-chip>
			<v-chip v-if="entity['originalEntity']['isRetainChildOffers']" small class="chip-with-margin">
				{{ $t('app.label.RETAIN_CHILD_OFFERS') }}
			</v-chip>
		</template>
	</div>
</template>

<script>
import ProductOfferingStructureRelationOverridePropsRender from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureRelationOverridePropsRender';
export default {
	name: 'ProductOfferingStructureRelationDetailsComponent',
	components: { ProductOfferingStructureRelationOverridePropsRender },
	props: {
		entity: {
			type: Object,
		},
		relationOverrides: {
			type: Array,
		},
		hCategoryOverrides: {
			type: Array,
		},
	},
	computed: {
		computedOverrideDetails() {
			if (this.entity?.type === 'ProductOffering') {
				return this.relationOverrides.find((el) => {
					return el?.originalEntity?.childProductOfferingId === this.entity?.id;
				})?.originalEntity;
			} else if (this.entity?.type === 'ProductOfferingHierarchicalCategory') {
				return this.relationOverrides.find((el) => {
					return el?.originalEntity?.childProductOfferingHierarchicalCategoryId === this.entity?.id;
				})?.originalEntity;
			} else if (this.entity?.type === 'ProductOfferingRelation') {
				if (this.entity?.originalEntity?.productOfferingRelationType === 'O2O') {
				} else if (this.entity?.originalEntity?.productOfferingRelationType === 'O2C') {
					return this.relationOverrides.find((el) => {
						return (
							el?.originalEntity?.childProductOfferingHierarchicalCategoryId ===
							this.entity?.originalEntity?.hierarchicalCategoryId
						);
					})?.originalEntity;
				}
				return null;
			} else {
				return null;
			}
		},
		computedOverrideDetailsText() {
			return this.computedOverrideDetails
				? this.$t('app.label.RELATION_CARDINALITY_OVERRIDE', {
						min: this.computedOverrideDetails['currentCardinalityMin'],
						max: this.computedOverrideDetails['currentCardinalityMax'],
						default: this.computedOverrideDetails['currentCardinalityDefault'],
				  })
				: null;
		},
		computedRelationDetailsText() {
			if (
				this.entity?.type === 'ProductOfferingRelation' &&
				this.entity?.originalEntity?.productOfferingRelationType !== 'C2O'
			) {
				return this.$t('app.label.RELATION_CARDINALITY', {
					min: this.entity?.originalEntity?.['cardinalityMin'],
					max: this.entity?.originalEntity?.['cardinalityMax'],
					default: this.entity?.originalEntity?.['cardinalityDefault'],
				});
			} else {
				return null;
			}
		},

		computedHierarchicalCategoryOverrideDetails() {
			if (this.entity?.type === 'ProductOfferingHierarchicalCategory') {
				return this.hCategoryOverrides.find((el) => {
					return el?.originalEntity?.hierarchicalCategoryId === this.entity?.id;
				})?.originalEntity;
			} else return null;
		},
		computedHierarchicalCategoryDetailsText() {
			if (this.entity?.type === 'ProductOfferingHierarchicalCategory') {
				return this.$t('app.label.HIERARCHICAL_CATEGORY_CONSTRAINT', {
					newMin: this.entity?.originalEntity?.['offeringsMinNew'],
					newMax: this.entity?.originalEntity?.['offeringsMaxNew'],
					retainMin: this.entity?.originalEntity?.['offeringsMinRetain'],
					retainMax: this.entity?.originalEntity?.['offeringsMaxRetain'],
				});
			} else {
				return null;
			}
		},
		computedHierarchicalCategoryOverrideDetailsText() {
			if (this.entity?.type !== 'ProductOfferingHierarchicalCategory') return null;
			if (this.computedHierarchicalCategoryOverrideDetails) {
				return this.$t('app.label.HIERARCHICAL_CATEGORY_CONSTRAINT', {
					newMin: this.computedHierarchicalCategoryOverrideDetails['offeringsMinNew'],
					newMax: this.computedHierarchicalCategoryOverrideDetails['offeringsMaxNew'],
					retainMin: this.computedHierarchicalCategoryOverrideDetails['offeringsMinRetain'],
					retainMax: this.computedHierarchicalCategoryOverrideDetails['offeringsMaxRetain'],
				});
			} else {
				return null;
			}
		},
	},
};
</script>

<style scoped></style>
