<template>
	<v-container v-if="eligibilityCondition" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<entity-details-view-header :entity="eligibilityCondition" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>
						{{ $t('app.label.USED_BY') }}
					</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" max="2">
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formEligibilityCondition"
										entity-repository-name="repoEligibilityCondition"
										permission-type="EligibilityCondition"
										:input-entity="eligibilityCondition"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.STRUCTURE') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<eligibility-condition-structure-component
										condition-type="pure"
										:eligibility-condition="eligibilityCondition"
										@updateEligibilityCondition="handleUpdate"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<eligibility-condition-links-lists-component :eligibility="eligibilityCondition" />
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EligibilityConditionStructureComponent from '@/components/eligibility/conditions/structure/EligibilityConditionStructureComponent';
import IconsConfiguration from '@/utils/mixins/icons/icons-configuration';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EligibilityConditionLinksListsComponent from '@/components/eligibility/conditions/EligibilityConditionLinksListsComponent';

import EntityForm from '../../components/commons/EntityForm';
import { EventBus } from '@/plugins/event-bus';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'EligibilityConditionView',
	components: {
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
		EligibilityConditionStructureComponent,
		EligibilityConditionLinksListsComponent,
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
			eligibilityCondition: null,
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
			value: this.eligibilityCondition,
		});
	},
	methods: {
		entitySaved() {
			this.fetch();
		},
		fetch() {
			let promise = RepositoryFactory.get(TypeMetaFactory.getRepoName('EligibilityCondition')).get(
				this.id,
				this.computedChangeRequestId
			);
			promise
				.then((response) => {
					this.eligibilityCondition = cloneDeep(response.data[0]);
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
