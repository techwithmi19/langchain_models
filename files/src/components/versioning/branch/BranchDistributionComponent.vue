<template>
	<div class="px-1">
		<v-row v-if="branchEntity" class="text-h5 pb-2 primary--text">
			<v-col>
				{{
					$t('app.label.BRANCH_IS', {
						name: branchEntity.name,
					})
				}}
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-autocomplete
					v-model="selectedEnvironment"
					:items="computedConfiguration"
					item-value="name"
					item-text="name"
					:label="$t('app.label.ENVIRONMENT')"
					return-object
					hide-details
					clearable
					filled
					rounded
				>
					<template v-if="selectedEnvironment" v-slot:append-outer>
						<entity-router-link
							:entity="selectedEnvironment"
							icon
							icon-size="18"
							icon-color="primary"
							no-text
							type-override="ConfigurationEnvironment"
							name-key="name"
						/>
					</template>

					<template v-slot:selection="{ item }">
						{{ `${item.name} [${$t('app.label.TENANT')}: ${item.tenantName}]` }}
					</template>

					<template v-slot:item="{ item }">
						<span class="body-2">
							{{ `${item.name} [${$t('app.label.TENANT')}: ${item.tenantName}]` }}
						</span>
					</template>
				</v-autocomplete>
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-text-field
					v-model="login"
					:label="$t('app.label.LOGIN')"
					aria-autocomplete="both"
					name="login"
					filled
					rounded
					hide-details
				/>
			</v-col>
			<v-col>
				<v-text-field
					v-model="password"
					:label="$t('app.label.PASSWORD')"
					:type="showPassword ? 'text' : 'password'"
					:append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
					name="password"
					filled
					rounded
					hide-details
					@click:append="showPassword = !showPassword"
				/>
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-checkbox
					v-model="distributionStrategy"
					:label="$t('app.label.CORE_FETCH_STRATEGY')"
					value="CORE"
					dense
					hide-details
				/>
			</v-col>
			<v-col v-if="computedIsMarketingEnabled">
				<v-checkbox
					v-model="distributionStrategy"
					:label="$t('app.label.MARKETING_FETCH_STRATEGY')"
					value="MARKETING"
					dense
					hide-details
				/>
			</v-col>
			<v-col>
				<v-checkbox
					v-model="distributionStrategy"
					:label="$t('app.label.TESTING_FETCH_STRATEGY')"
					value="TESTING"
					dense
					hide-details
				/>
			</v-col>
		</v-row>

		<v-row>
			<v-col class="d-flex flex-row align-center">
				<v-btn color="primary" :disabled="!selectedEnvironment" @click="authorize">
					{{ $t('app.label.AUTHORIZE') }}
					<v-progress-circular
						v-if="progressConnection"
						indeterminate
						color="white"
						class="ml-2"
						size="15"
						width="1"
					/>
				</v-btn>
				<v-spacer />

				<entity-secure-button
					:permission-type="enums.PERMISSIONS.BRANCH_DISTRIBUTION"
					:label="$t('app.label.DISTRIBUTE')"
					:disabled="!token || !distributionStrategy.length"
					:disabled-message="computedMessage"
					color="primary"
					@click="reloadCatalog()"
				>
					<template v-slot:progress>
						<v-progress-circular
							v-if="progressCatalogReload"
							indeterminate
							color="white"
							class="ml-2"
							size="15"
							width="1"
						/>
					</template>
				</entity-secure-button>
			</v-col>
		</v-row>

		<v-row v-if="!error">
			<v-col class="body-1">
				<div>
					{{ $t('app.label.AUTH_STATUS') }}
					<span
						:class="isTokenError ? 'red--text' : 'green--text text--darken-2'"
						class="font-weight-bold"
					>
						{{ `${tokenStatus ? tokenStatus : ''}` }}
					</span>
				</div>

				<div class="mt-4">
					<div>
						{{
							`${$t('app.label.CATALOG_RELOAD_INITIATION_STATUS')} ${
								catalogReloadResult ? catalogReloadResult : ''
							}`
						}}
					</div>
					<span>
						{{ $t('app.label.CATALOG_RELOAD_STATUS') }}
						<span v-if="tempStatusEntity">
							<v-tooltip bottom top>
								<template v-slot:activator="{ on }">
									<span v-on="on">
										<status-render-chip :result="resolveStatus(tempStatusEntity)" small />
									</span>
								</template>
								<span v-if="resolveStatus(tempStatusEntity) === 'failed'">
									{{ tempStatusEntity.message }}
								</span>
							</v-tooltip>
						</span>
						<span v-else>
							<v-progress-circular
								v-if="catalogReloadResult"
								indeterminate
								color="primary"
								class="ml-2"
								size="15"
								width="1"
							/>
						</span>
					</span>
				</div>
			</v-col>
		</v-row>

		<v-row v-else>
			<v-col>
				<v-alert color="amaranth" dark dismissible class="body-2">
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
			</v-col>
		</v-row>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import Vue from 'vue';
import StatusRenderChip from '@/components/commons/StatusRenderChip';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';

import isObject from 'lodash-es/isObject';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'BranchDistributionComponent',
	components: { EntityRouterLink, StatusRenderChip, EntitySecureButton },
	props: {
		branchEntity: {
			type: Object,
		},
		isMasterDistribution: {
			type: Boolean,
		},
		preSelectDefaultTestingEnvironment: {
			type: Boolean,
		},
	},

	data() {
		return {
			login: null,
			password: null,
			selectedEnvironment: null,
			tokenStatus: null,
			token: null,
			isTokenError: false,
			catalogReloadResult: null,
			showPassword: false,
			progressConnection: false,
			progressCatalogReload: false,
			error: null,
			tempStatusEntity: null,
			timer: null,
			callbackErrorDetails: false,
			distributionStrategy: [],
		};
	},

	computed: {
		...mapGetters('config', {
			getEnvironmentConfiguration: 'getEnvironmentConfiguration',
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
			getLongAPICallTimeout: 'getLongAPICallTimeout',
			getSubModule: 'getSubModule',
		}),
		computedConfiguration() {
			return this.getEnvironmentConfiguration.filter(
				(el) => el.type === 'catalogRuntime' && el.isActive
			);
		},
		computedMessage() {
			let message = '';
			if (!this.token) {
				message = this.$t('app.error.AUTHORIZATION_REQUIRED');
			}
			if (!this.distributionStrategy.length) {
				message = this.$t('app.error.FETCH_STRATEGY_REQUIRED');
			}
			return message;
		},
		computedIsMarketingEnabled() {
			return !!this.getSubModule(this.enums.SUB_MODULES.marketing);
		},
		computedDistributionStrategyDefault() {
			if (this.computedIsMarketingEnabled) {
				return ['CORE', 'MARKETING', 'TESTING'];
			} else {
				return ['CORE', 'TESTING'];
			}
		},
	},
	watch: {
		selectedEnvironment: {
			handler() {
				this.token = null;
				this.tokenStatus = null;
			},
		},
		branchEntity: {
			handler() {
				this.initDistribution();
			},
		},
	},
	beforeDestroy() {
		clearInterval(this.timer);
	},
	mounted() {
		if (this.preSelectDefaultTestingEnvironment) {
			this.selectedEnvironment =
				this.computedConfiguration.find(
					(el) =>
						el.name ===
						this.getDefaultConfigurationValueByName('defaultFastTrackRuntimeEnvironment')
				) || null;

			if (!this.selectedEnvironment) {
				EventBus.$emit('global-warning', 'Default Test Runtime Environment is not configured');
			}
		}

		this.distributionStrategy = cloneDeep(this.computedDistributionStrategyDefault);
	},
	methods: {
		initDistribution() {
			this.tokenStatus = null;
			this.token = null;
			this.catalogReloadResult = null;
		},
		discardDistribution() {
			this.tokenStatus = null;
			this.token = null;
			this.catalogReloadResult = null;
			this.selectedEnvironment = null;
			clearInterval(this.timer);
			this.$emit('discard');
		},
		authorize() {
			this.progressConnection = true;
			this.isTokenError = false;
			let env = this.selectedEnvironment;

			this.error = null;

			const formDataAdminToken = new URLSearchParams();
			formDataAdminToken.append('grant_type', 'password');
			formDataAdminToken.append('client_id', 'frontend');
			formDataAdminToken.append('username', this.login);
			formDataAdminToken.append('password', this.password);

			let promiseToken = this.axios.post(
				`${env.publicGateway}/api/v1/identity-provider/auth/realms/${env.tenantName}/protocol/openid-connect/token`,
				formDataAdminToken,
				{
					headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
					transformRequest: [],
				}
			);

			promiseToken
				.then((responseAuth) => {
					if (responseAuth.data.access_token) {
						this.tokenStatus = this.$t('app.label.RECEIVED');
						this.token = responseAuth.data.access_token;
					}
				})
				.catch((errorAuth) => {
					this.isTokenError = true;
					if (errorAuth.response && errorAuth.response.status === 401) {
						this.tokenStatus = this.$t('app.label.INVALID_CREDENTIALS');
					} else {
						this.tokenStatus = `${
							isObject(errorAuth)
								? errorAuth?.message?.message
									? errorAuth.message.message
									: JSON.stringify(errorAuth)
								: errorAuth
						}`;
					}
				})
				.finally((_) => {
					this.progressConnection = false;
				});
		},
		resolveStatus(entity) {
			if (entity.status === 'COMPLETED') {
				return 'success';
			}
			if (entity.status === 'IN_PROGRESS') {
				return 'in_progress';
			}
			if (entity.status === 'ERROR') {
				return 'failed';
			}
			return entity.status;
		},
		reloadCatalog() {
			this.progressCatalogReload = true;
			let env = this.selectedEnvironment;
			let delegatedToken = null;

			if (window['authRequired'] || window['testAuth']) {
				if (Vue.prototype.$keycloak && Vue.prototype.$keycloak.token) {
					delegatedToken = Vue.prototype.$keycloak.token;
				}
			}
			let promiseCatalogReload;
			let distributionStrategyToString = this.distributionStrategy.join(',');

			if (!this.isMasterDistribution) {
				promiseCatalogReload = this.axios.post(
					`/catalog/rt/v1/branch/${this.branchEntity.id}/distribute?fetchStrategy=${distributionStrategyToString}`,
					{
						userToken: delegatedToken,
						distributionToken: this.token,
						branchId: this.branchEntity.id,
						environment: env.name,
					},
					{
						timeout: this.getLongAPICallTimeout * 1000,
					}
				);
			} else {
				promiseCatalogReload = this.axios.post(
					`/catalog/rt/v1/distribute?fetchStrategy=${distributionStrategyToString}`,
					{
						userToken: delegatedToken,
						distributionToken: this.token,
						environment: env.name,
					},
					{
						timeout: this.getLongAPICallTimeout * 1000,
					}
				);
			}

			promiseCatalogReload
				.then((response) => {
					let result = response.data;
					if (result['distributionStatusId']) {
						this.tempStatusEntity = null;
						this.timer = setInterval(
							() => this.fetchTempStatusEntity(result['distributionStatusId']),
							5000
						);
						this.error = null;
						this.catalogReloadResult = `Reload initiated [id=${result['distributionStatusId']}]`;
					} else {
						this.error = result;
						this.catalogReloadResult = result;
					}
				})
				.catch((reloadError) => {
					this.catalogReloadResult = this.$t('app.label.SYNC_INITIATION_ERROR', {
						error: reloadError,
					});
					this.error = reloadError;
				})
				.finally(() => {
					this.progressCatalogReload = false;
				});
		},
		fetchTempStatusEntity(id) {
			RepositoryFactory.get('repoDistributionStatus')
				.get({ id: id })
				.then((response) => {
					this.tempStatusEntity = response.data;
					if (
						this.tempStatusEntity?.status === 'COMPLETED' ||
						this.tempStatusEntity?.status === 'ERROR'
					) {
						clearInterval(this.timer);
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>
