<template>
	<v-container v-if="branchStatus" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<slot name="header">
					<span class="headline">
						<entity-truncated-field :field-text="branchStatus.displayName" />
					</span>
				</slot>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.label.BRANCHES') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formBranchStatus"
										entity-repository-name="repoBranchStatus"
										permission-type="BranchStatus"
										:input-entity="branchStatus"
										:actions-no-disable="true"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.TRANSITIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<branch-status-view-transitions-component :branch-status="branchStatus" />
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<v-card class="py-2 px-4 elevation-1">
							<branch-list-component :status="branchStatus.name" />
						</v-card>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>
<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';
import BranchListComponent from '@/components/versioning/BranchListComponent';
import BranchStatusViewTransitionsComponent from '@/components/settings/branch-status/BranchStatusViewTransitionsComponent';
import { mapGetters } from 'vuex';

export default {
	name: 'BranchStatusView',
	components: {
		BranchStatusViewTransitionsComponent,
		BranchListComponent,
		EntityForm,
		EntityViewLoader,
		EntityTruncatedField,
	},
	props: {
		name: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		panels: [0, 1],
		branchStatus: null,
	}),
	computed: {
		...mapGetters('versioning', {
			getBranchStatuses: 'getBranchStatuses',
		}),
	},
	watch: {
		name() {
			this.init();
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {
			this.branchStatus = this.getBranchStatuses.find((status) => status.name === this.name);
		},
		entitySaved() {
			this.$store.dispatch('versioning/refreshBranchStatuses');
		},
	},
};
</script>
