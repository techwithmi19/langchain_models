<template>
	<v-container v-if="computedEnvironment" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="computedEnvironment" />
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-tabs v-model="tab" show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab href="#details">{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab href="#statusAndTesting">{{ $t('app.label.STATUS_AND_TESTING') }}</v-tab>

					<v-tab-item value="details">
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<environment-form-component :input-entity="computedEnvironment" />
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel v-if="computedEnvironment.type === 'catalogRuntime'">
								<v-expansion-panel-header>
									{{ $t('app.tab.BRANCH_DISTRIBUTION_STATUS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<branch-distribution-status-list-component
										:environment-name="computedEnvironment.name"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item value="statusAndTesting">
						<template v-if="computedEnvironment.type === 'catalogRuntime'">
							<runtime-environment-status :environment="computedEnvironment" />
						</template>
						<div v-else class="text-center text-h4 niagara--text">
							{{ $t('app.label.NON_RUNTIME_ENVIRONMENT') }}
						</div>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { mapGetters } from 'vuex';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EnvironmentFormComponent from '@/components/settings/environment/EnvironmentFormComponent';
import BranchDistributionStatusListComponent from '@/components/versioning/BranchDistributionStatusListComponent';
import RuntimeEnvironmentStatus from '@/components/settings/environment/RuntimeEnvironmentStatus';

export default {
	name: 'EnvironmentView',
	components: {
		RuntimeEnvironmentStatus,
		EntityViewLoader,
		EntityDetailsViewHeader,
		EnvironmentFormComponent,
		BranchDistributionStatusListComponent,
	},
	props: {
		name: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		tab: null,
		panels: [0, 1],
	}),
	computed: {
		...mapGetters('config', {
			getEnvironmentConfiguration: 'getEnvironmentConfiguration',
		}),
		computedEnvironment() {
			return this.getEnvironmentConfiguration.find((el) => el.name === this.name);
		},
	},
};
</script>
