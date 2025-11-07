<template>
	<div>
		<template v-if="tree && tree.length > 0">
			<v-switch v-model="showMandatory" inset dense :label="$t('app.label.SHOW_MANDATORY')" />
			<div v-for="item of computedTree" :key="item.id" class="py-2">
				<div class="d-flex flex-row align-center">
					<div class="mr-2 caption">
						<span>{{ item['originalEntity']['productOfferingRelationType'] }}</span>
						<span>
							{{
								$t('app.label.RELATION_CARDINALITY', {
									min: item['originalEntity']['cardinalityMin'],
									max: item['originalEntity']['cardinalityMax'],
									default: item['originalEntity']['cardinalityDefault'],
								})
							}}
						</span>
					</div>
					<v-divider />
				</div>
				<template v-if="item['originalEntity']['productOfferingRelationType'] === 'O2C'">
					<template v-if="item['children'] && item['children'].length === 1">
						<div class="font-weight-bold body-1 py-2">
							<expand-collapse-toggle v-model="expanders[item['children'][0]['id']]">
								<span class="pigeon--text">
									{{
										`${item['children'][0].name} [${$t('app.label.CHILD_HIERARCHICAL_CATEGORY')}]`
									}}
								</span>
							</expand-collapse-toggle>
						</div>
						<div v-show="!!expanders[item['children'][0]['id']]">
							<!--						O2C 0/1..1-->
							<template
								v-if="
									[0, 1].includes(item['children'][0]['originalEntity']['offeringsMinNew']) &&
									item['children'][0]['originalEntity']['offeringsMaxNew'] === 1
								"
							>
								<quote-item-config-child-relations-radio
									:item="item"
									:product-offering-id="productOfferingId"
									:quote-item="quoteItem"
									:quote="quote"
									@addQuoteItem="$emit('addQuoteItem', $event)"
									@removeQuoteItem="$emit('removeQuoteItem', $event)"
								/>
							</template>
							<!--						O2C 0..N-->
							<template
								v-else-if="
									item['children'][0]['originalEntity']['offeringsMinNew'] === 0 &&
									item['children'][0]['originalEntity']['offeringsMaxNew'] > 1
								"
							>
								<template v-for="c2o of item['children'][0]['children']">
									<div v-for="offering of c2o['children']" :key="offering.id">
										<div class="d-flex flex-row align-center py-1">
											<v-btn icon class="mr-2" @click="$emit('addQuoteItem', offering)">
												<v-icon>{{ globalIcons.actions.add }}</v-icon>
											</v-btn>
											<entity-router-link
												:entity="offering['originalEntity']"
												icon
												icon-size="18"
												icon-label
												no-text
												request-navigation-confirmation
											/>
										</div>
										<div v-if="getExistingQuoteItems(offering.id)">
											<div
												v-for="quoteItem of getExistingQuoteItems(offering.id)"
												:key="quoteItem.id"
												class="pl-4"
											>
												<div class="d-flex flex-row align-center">
													<v-btn icon @click="$emit('removeQuoteItem', quoteItem.id)">
														<v-icon>{{ globalIcons.actions.remove }}</v-icon>
													</v-btn>
													<div>{{ quoteItem.id ? quoteItem.id : $t('app.label.NEW') }}</div>
												</div>
											</div>
										</div>
									</div>
								</template>
							</template>
							<!--						O2C Other/Error-->
							<template v-else>
								<span>
									{{
										$t('app.label.HIERARCHICAL_CATEGORY_CONSTRAINT', {
											newMin: item['children'][0]['originalEntity']['offeringsMinNew'],
											newMax: item['children'][0]['originalEntity']['offeringsMaxNew'],
											retainMin: item['children'][0]['originalEntity']['offeringsMinRetain'],
											retainMax: item['children'][0]['originalEntity']['offeringsMaxRetain'],
										})
									}}
								</span>
							</template>
						</div>
					</template>
					<template v-else>
						{{ $t('app.quote.NO_CHILD_RELATIONS') }}
					</template>
				</template>
				<template v-if="item['originalEntity']['productOfferingRelationType'] === 'O2O'">
					<!--					O2O 1..1 MANDATORY-->
					<template
						v-if="
							item['originalEntity']['cardinalityMin'] === 1 &&
							item['originalEntity']['cardinalityMax'] === 1
						"
					>
						<div v-for="offering of item['children']" :key="offering.id" class="d-flex flex-column">
							<div class="d-flex flex-row align-center">
								<entity-router-link
									:entity="offering['originalEntity']"
									icon
									icon-size="18"
									icon-label
									no-text
									request-navigation-confirmation
								/>
								<span class="px-1">{{ `[${$t('app.label.MANDATORY')}]` }}</span>
							</div>
							<div v-if="getExistingSingleQuoteItem(offering.id)">
								{{ getExistingSingleQuoteItem(offering.id).id }}
							</div>
						</div>
					</template>
					<!--					O2O 0..1-->
					<template
						v-else-if="
							item['originalEntity']['cardinalityMin'] === 0 &&
							item['originalEntity']['cardinalityMax'] === 1
						"
					>
						<v-checkbox
							v-for="offering of item['children']"
							:key="offering.id"
							dense
							:input-value="!!getExistingSingleQuoteItem(offering.id)"
							@change="handleToggleQuoteItem($event, offering.id)"
						>
							<template v-slot:label>
								<div>
									<div class="d-flex flex-row align-center">
										<entity-router-link
											:entity="offering['originalEntity']"
											icon
											icon-size="18"
											icon-label
											no-text
											request-navigation-confirmation
										/>
										<span class="px-1">{{ `[${$t('app.label.OPTIONAL')}]` }}</span>
									</div>
									<div v-if="!!getExistingSingleQuoteItem(offering.id)">
										{{ getExistingSingleQuoteItem(offering.id).id }}
									</div>
								</div>
							</template>
						</v-checkbox>
					</template>
					<!--					O2O 0/1..N-->
					<template v-if="item['originalEntity']['cardinalityMax'] > 1">
						<div v-for="offering of item['children']" :key="offering.id">
							<div class="d-flex flex-row align-center">
								<v-btn icon @click="$emit('addQuoteItem', offering)">
									<v-icon>{{ globalIcons.actions.add }}</v-icon>
								</v-btn>
								<entity-router-link
									:entity="offering['originalEntity']"
									icon
									icon-size="18"
									icon-label
									no-text
									request-navigation-confirmation
								/>
							</div>
							<div v-if="getExistingQuoteItems(offering.id)">
								<div
									v-for="quoteItem of getExistingQuoteItems(offering.id)"
									:key="quoteItem.id"
									class="pl-4"
								>
									<div class="d-flex flex-row align-center">
										<v-btn icon @click="$emit('removeQuoteItem', quoteItem.id)">
											<v-icon>{{ globalIcons.actions.remove }}</v-icon>
										</v-btn>
										<div>{{ quoteItem.id ? quoteItem.id : $t('app.label.NEW') }}</div>
									</div>
								</div>
							</div>
						</div>
					</template>
				</template>
			</div>
		</template>
		<template v-else>
			<div v-if="loading">
				<v-progress-circular indeterminate />
			</div>
			<div v-else>
				{{ $t('app.quote.NO_CHILD_RELATIONS') }}
			</div>
		</template>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import { EventBus } from '@/plugins/event-bus';
import QuoteItemConfigChildRelationsRadio from '@/components/settings/environment/quote/QuoteItemConfigChildRelationsRadio';
import ExpandCollapseToggle from '@/components/commons/utils/ExpandCollapseToggle';

export default {
	name: 'QuoteItemConfigChildRelations',
	components: { ExpandCollapseToggle, QuoteItemConfigChildRelationsRadio, EntityRouterLink },
	props: {
		productOfferingId: {
			type: String,
		},
		quoteItem: {
			type: Object,
		},
		quote: {
			type: Object,
		},
	},
	data() {
		return {
			loading: false,
			tree: null,
			showMandatory: false,
			expanders: {},
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedChildQuoteItems() {
			return this.quote?.['quoteItem']?.filter((el) => el.parentQuoteItemId === this.quoteItem.id);
		},
		computedTree() {
			return this.tree.filter((el) => {
				if (!this.showMandatory) {
					return !(
						el['originalEntity']['cardinalityMin'] === 1 &&
						el['originalEntity']['cardinalityMax'] === 1
					);
				}
				return true;
			});
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			if (this.getSelectedChangeRequestId) {
				this.loading = true;
				RepositoryFactory.get('repoTree')
					.getTreeElement(
						this.productOfferingId,
						'ProductOffering',
						null,
						'mergedChangeRequest',
						this.getSelectedChangeRequestId,
						'offering'
					)
					.then((response) => {
						let tempTree = response.data;
						this.filterTree(tempTree);
						this.tree = [...tempTree.children];
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.loading = false;
					});
			} else {
				EventBus.$emit('global-error', this.$t('app.error.NO_SELECTED_CHANGE_REQUEST'));
			}
		},
		filterTree(tree) {
			function filterTreeIteration(node) {
				if (node.children) {
					node.children = node.children.filter((el) => {
						if (
							[
								'ProdOfferingCharInvolvement',
								'EligibilityCondition',
								'ProductOfferingContextKey',
								'ProdOfferingRelationOverride',
								'ProdCatProdOffer',
							].includes(el.type)
						) {
							return false;
						}

						return true;
					});

					for (let subNode of node.children) {
						filterTreeIteration(subNode);
					}
				}
			}

			filterTreeIteration(tree);
		},
		getExistingQuoteItems(offeringId) {
			return this.computedChildQuoteItems?.filter((el) => el.productOffering.id === offeringId);
		},
		getExistingSingleQuoteItem(offeringId) {
			let items = this.computedChildQuoteItems?.filter(
				(el) => el.productOffering.id === offeringId
			);
			if (items?.length > 1) {
			} else {
				return items[0] ?? null;
			}
		},
		handleToggleQuoteItem(event, offeringId) {
			if (event) {
				this.$emit('addQuoteItem', { id: offeringId });
			} else {
				this.$emit('removeQuoteItem', this.getExistingSingleQuoteItem(offeringId)?.id);
			}
		},
	},
};
</script>

<style scoped></style>
