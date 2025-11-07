<template>
	<entity-dialog
		v-model="value"
		:width="800"
		:title="$t('app.entity.BILLING_PROCESSING')"
		content-class="pt-3"
		@close="discardSync"
	>
		<div>
			<div v-if="branchEntity" class="text-h5 pb-2 primary--text">
				{{ `${$t('app.label.BRANCH')}: ${branchEntity.name}` }}
			</div>

			<v-autocomplete
				v-if="operationType === 'Synchronization' || operationType === 'Distribution'"
				v-model="selectedEnvironment"
				:items="computedConfiguration"
				item-value="name"
				item-text="name"
				:label="$t('app.label.ENVIRONMENT')"
				return-object
				clearable
				:dense="getFormGlobalInputsStyleConfig.dense"
				:filled="getFormGlobalInputsStyleConfig.filled"
				:rounded="getFormGlobalInputsStyleConfig.rounded"
				:outlined="getFormGlobalInputsStyleConfig.outlined"
				:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
			/>

			<div class="pt-2 pb-2">
				<div class="mb-2 d-flex flex-row justify-space-between">
					<div>
						<v-btn
							color="primary"
							:disabled="
								!selectedEnvironment &&
								operationType !== 'Transformation' &&
								operationType !== 'Comparison'
							"
							@click="ecaSync()"
						>
							{{ $t('app.label.PROCESS') }}
							<v-progress-circular
								v-if="progressEcaSync"
								indeterminate
								color="white"
								class="ml-2"
								size="15"
								width="1"
							/>
						</v-btn>
					</div>
				</div>
				<div class="mb-4"></div>
				<div v-if="!error">
					{{ `${$t('app.label.SYNC_INITIATION_STATUS')}: ${ecaSyncResult ? ecaSyncResult : ''}` }}
				</div>
				<v-alert v-if="error" color="amaranth" dark dismissible class="body-2">
					<div v-if="error.message">
						<div>{{ error.message }}</div>
						<v-btn small icon @click="callbackErrorDetails = !callbackErrorDetails">
							<v-icon color="white">
								{{
									callbackErrorDetails ? globalIcons.label.menuDown : globalIcons.label.menuRight
								}}
							</v-icon>
						</v-btn>
						<span>{{ $t('app.label.DETAILS') }}</span>
						<v-divider></v-divider>
						<div v-if="callbackErrorDetails" class="mt-2">{{ error }}</div>
					</div>
					<div v-else>
						<div>{{ callbackError }}</div>
					</div>
				</v-alert>
			</div>
		</div>
	</entity-dialog>
</template>
<script>
import { mapGetters } from 'vuex';
import Vue from 'vue';
import EntityDialog from '@/components/commons/EntityDialog';
import { BRCI_API } from '@/plugins/axios';

export default {
	name: 'EcaSyncComponent',
	components: { EntityDialog },
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		branchEntity: {
			type: Object,
		},
		operationType: {
			type: String,
		},
		branchRedirect: {
			type: Boolean,
			default: true,
		},
	},

	data() {
		return {
			availableEnvironments: [],
			selectedEnvironment: null,
			ecaSyncResult: null,
			progressEcaSync: false,
			error: null,
			callbackErrorDetails: false,
			selectedFetchMode: 'branch',
		};
	},

	computed: {
		...mapGetters('config', {
			getEnvironmentConfiguration: 'getEnvironmentConfiguration',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
			getLongAPICallTimeout: 'getLongAPICallTimeout',
		}),
		computedConfiguration() {
			return this.getEnvironmentConfiguration.filter((el) => {
				if (this.operationType === 'Synchronization') {
					return el.type === 'masterECAEnvironment' && el.isActive;
				} else {
					return el.type === 'distributionECAEnvironment' && el.isActive;
				}
			});
		},
	},
	watch: {
		branchEntity: {
			handler() {
				this.initSync();
			},
		},
	},
	mounted() {
		if (this.computedConfiguration.length === 1) {
			this.selectedEnvironment = this.computedConfiguration[0];
		}
	},
	methods: {
		initSync(entity) {
			this.ecaSyncResult = null;
			this.selectedFetchMode = 'branch';
			this.availableEnvironments = this.computedConfiguration;
			this.selectedEnvironment = this.availableEnvironments[0];
		},
		discardSync() {
			this.ecaSyncResult = null;
			this.selectedFetchMode = 'branch';
			this.availableEnvironments = this.computedConfiguration;
			this.selectedEnvironment = this.availableEnvironments[0];
			this.$emit('discard');
		},
		ecaSync() {
			this.progressEcaSync = true;
			let env = this.selectedEnvironment;

			const postfix = `?branchId=${this.branchEntity.id}&asyncMode=true`;
			let url = '';
			if (this.operationType === 'Synchronization') url = `${BRCI_API}/sync`;
			else if (this.operationType === 'Distribution') url = `${BRCI_API}/distribute`;
			else if (this.operationType === 'Transformation') url = `${BRCI_API}/transformCatalog`;
			else if (this.operationType === 'Enrichments') url = `${BRCI_API}/transformEnrichments`;
			else if (this.operationType === 'Comparison') url = `${BRCI_API}/compare`;
			url += postfix;

			let promiseEcaSync =
				this.operationType === 'Synchronization' || this.operationType === 'Distribution'
					? this.axios.put(
							url,
							{
								ecaHost: env.privateGateway,
								tenantName: env.tenantName,
								sslContextEnabled: true,
							},
							{
								timeout: this.getLongAPICallTimeout * 1000,
							}
					  )
					: this.axios.get(url, {
							timeout: this.getLongAPICallTimeout * 1000,
					  });

			promiseEcaSync
				.then((_) => {
					let result = this.$t('app.label.SYNC_INITIATION_SUCCESS');
					this.error = null;
					this.ecaSyncResult = result;
					setTimeout(() => {
						this.$emit('syncInitiated');
						this.discardSync();
					}, 1000);
				})
				.catch((syncError) => {
					this.ecaSyncResult = this.$t('app.label.SYNC_INITIATION_ERROR', {
						error: syncError,
					});
					this.error = syncError;
				})
				.finally(() => {
					this.progressEcaSync = false;
				});
		},
	},
};
</script>
