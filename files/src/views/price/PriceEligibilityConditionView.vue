<template>
	<v-container v-if="priceEligibilityCondition" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="priceEligibilityCondition" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-expansion-panels v-model="panels" max="2">
					<v-expansion-panel>
						<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
						<v-expansion-panel-content class="pa-0 ma-0">
							<entity-form
								details-fields-name="formProdOfferingPriceEligibilityCondition"
								entity-repository-name="repoProdOfferingPriceEligibilityCondition"
								:input-entity="priceEligibilityCondition"
								@entitySaved="entitySaved"
							/>
						</v-expansion-panel-content>
					</v-expansion-panel>

					<v-expansion-panel>
						<v-expansion-panel-header>
							{{ $t('app.label.STRUCTURE') }}
						</v-expansion-panel-header>
						<v-expansion-panel-content class="pa-0 ma-0">
							<eligibility-condition-structure-component
								condition-type="price"
								:eligibility-condition="priceEligibilityCondition"
								@updateEligibilityCondition="handleUpdate"
							/>
						</v-expansion-panel-content>
					</v-expansion-panel>
				</v-expansion-panels>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EligibilityConditionStructureComponent from '@/components/eligibility/conditions/structure/EligibilityConditionStructureComponent';
import IconsConfiguration from '../../utils/mixins/icons/icons-configuration';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';

import EntityForm from '../../components/commons/EntityForm';
import { EventBus } from '@/plugins/event-bus';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'PriceEligibilityConditionView',
	components: {
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
		EligibilityConditionStructureComponent,
	},
	mixins: [IconsConfiguration],
	props: {
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			panels: 1,
			priceEligibilityCondition: null,
		};
	},

	computed: {
		computedChangeRequestId() {
			return this.changeRequestId;
		},
	},
	watch: {
		id() {
			this.fetch();
		},
		computedChangeRequestId() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.priceEligibilityCondition,
		});
	},
	methods: {
		entitySaved() {
			this.fetch();
		},
		fetch() {
			let promise = RepositoryFactory.get(
				TypeMetaFactory.getRepoName('ProdOfferingPriceEligibilityCondition')
			).get(this.id, this.computedChangeRequestId);

			promise
				.then((response) => {
					this.priceEligibilityCondition = cloneDeep(response.data[0]);
					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleUpdate(event) {
			if (event) {
				if (event.changeRequestId !== this.changeRequestId) {
					EntityRouteResolver.navigateToEntity(event);
				} else {
					this.fetch();
				}
			} else {
				this.fetch();
			}
		},
	},
};
</script>

<style scoped></style>
