<template>
	<div v-if="environment">
		<template v-if="!authorized">
			<v-card class="pa-3" elevation="1">
				<v-text-field
					v-model="login"
					:label="$t('app.label.LOGIN')"
					aria-autocomplete="both"
					name="login"
					filled
					rounded
				/>
				<v-text-field
					v-model="password"
					:label="$t('app.label.PASSWORD')"
					:type="showPassword ? 'text' : 'password'"
					:append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
					name="password"
					filled
					rounded
					@click:append="showPassword = !showPassword"
				/>
				<div class="d-flex flex-row align-center">
					<div class="mr-2">
						<v-btn color="primary" :loading="progressConnection" @click="authorize">
							{{ $t('app.label.AUTHORIZE') }}
						</v-btn>
					</div>
					<div v-if="error" class="red--text">
						{{ `${tokenStatus}: ${error}` }}
					</div>
					<div v-else>
						{{ tokenStatus }}
					</div>
				</div>
			</v-card>
		</template>
		<template v-else>
			<v-chip-group mandatory class="pb-2">
				<v-chip
					small
					label
					:class="page === 'status' ? 'primary--text' : ''"
					@click="page = 'status'"
				>
					{{ $t('app.label.STATUS') }}
				</v-chip>
				<v-chip
					small
					label
					:class="page === 'testing' ? 'primary--text' : ''"
					@click="page = 'testing'"
				>
					{{ $t('app.tab.TESTING') }}
				</v-chip>
				<v-chip small label color="transparent" @click="resetAuthorization">
					{{ $t('app.label.LOGOUT') }}
				</v-chip>
			</v-chip-group>

			<template v-if="loading">
				<div class="d-flex flex-row align-center justify-center">
					<v-progress-circular indeterminate color="primary" />
				</div>
			</template>
			<template v-else>
				<v-card v-show="page === 'status'" elevation="1" class="py-2 px-5">
					<template v-if="catalogReloadStatus">
						<div class="d-flex flex-row align-center justify-space-between">
							<div class="d-flex flex-row align-center">
								<div class="py-2 mr-2 text-h6">
									{{ $t('app.label.STATUS') }}
								</div>
								<div>
									<v-btn icon :loading="loading" @click="getCatalogReloadStatus">
										<v-icon>
											{{ globalIcons.refresh }}
										</v-icon>
									</v-btn>
								</div>
							</div>
							<div>
								<v-btn text @click="resetAuthorization">{{ $t('app.label.LOGOUT') }}</v-btn>
							</div>
						</div>
						<div class="mb-3">
							<entity-flat-list-header
								:entity="catalogReloadStatus"
								no-edit
								no-delete
								hide-title
								render-full-timestamp
								headers-name="headersRuntimeCatalogStatus"
							>
								<template v-slot:item.syncStatus="{ item }">
									<v-chip
										small
										label
										dark
										class="font-weight-bold"
										:color="item['syncStatus'] === 'Active' ? 'green darken-2' : 'orange darken-2'"
									>
										{{ item['syncStatus'] }}
									</v-chip>
								</template>
							</entity-flat-list-header>
						</div>

						<inner-tabs-header v-model="tab" :items="tabs" />

						<div v-show="tab === 'services'" class="pt-3">
							<template v-if="catalogReloadStatus['actualServices']">
								<v-card
									class="my-3 text-h6"
									elevation="0"
									@click="showActualised = !showActualised"
								>
									{{ $t('app.label.ACTUALISED_SERVICES') }}
									<v-icon>
										{{ showActualised ? globalIcons.joystick.up : globalIcons.joystick.down }}
									</v-icon>
								</v-card>
								<div v-show="showActualised">
									<entity-data-table
										:search="searchActualEnvironments"
										:entities="catalogReloadStatus['actualServices']"
										entity-headers-name="headersRuntimeCatalogActualizationStatus"
										item-no-edit
										item-no-delete
										:auto-inject-actions="false"
										hide-refresh-button
										@searchInput="searchActualEnvironments = $event"
									/>
								</div>
							</template>

							<template v-if="catalogReloadStatus['notActualServices']">
								<v-card
									class="my-3 text-h6"
									elevation="0"
									@click="showNonActualised = !showNonActualised"
								>
									{{ $t('app.label.NOT_ACTUALISED_SERVICES') }}
									<v-icon>
										{{ showNonActualised ? globalIcons.joystick.up : globalIcons.joystick.down }}
									</v-icon>
								</v-card>
								<div v-show="showNonActualised">
									<entity-data-table
										:search="searchNotActualEnvironments"
										:entities="catalogReloadStatus['notActualServices']"
										entity-headers-name="headersRuntimeCatalogActualizationStatus"
										item-no-edit
										item-no-delete
										:auto-inject-actions="false"
										hide-refresh-button
										@searchInput="searchNotActualEnvironments = $event"
									/>
								</div>
							</template>
						</div>

						<div v-show="tab === 'errors'" class="pt-3">
							<div v-if="loadingCatalogErrors" class="d-flex flex-row align-center justify-center">
								<v-progress-circular indeterminate color="primary" />
							</div>
							<entity-data-table
								v-else
								:entities="catalogErrors"
								entity-headers-name="headersRuntimeCatalogErrors"
								:search="catalogErrorsSearch"
								item-no-edit
								item-no-delete
								hide-refresh-button
								:auto-inject-actions="false"
								@searchInput="catalogErrorsSearch = $event"
							>
								<template v-slot:custom.id="{ entity }">
									<template v-if="entity.id.includes('.')">
										{{ getCatalogErrorRecordType(entity.id) }}
									</template>
									<template v-else>
										<entity-id-field :entity-id="entity.id" />
									</template>
								</template>

								<template v-slot:custom.type="{ entity }">
									{{ getCatalogErrorRecordType(entity['type']) }}
								</template>

								<template v-slot:custom.recordEntries="{ entity }">
									<template v-for="[idx, entry] of entity['recordEntries'].entries()">
										<div :key="`__${idx}`" class="py-1">
											<v-chip label small>{{ entry.errorCode }}</v-chip>
											<div style="max-width: 500px" class="text-break">
												{{ entry.message }}
											</div>
										</div>
									</template>
								</template>
							</entity-data-table>
						</div>

						<div v-show="tab === 'testing'" class="pt-3"></div>
					</template>
					<template v-else>
						<div class="d-flex flex-row justify-space-between align-center">
							<div>
								<v-alert
									colored-border
									border="left"
									type="error"
									elevation="1"
									class="pa-3 mb-0 body-2"
								>
									{{ $t('app.error.RUNTIME_CATALOG_STATUS_IS_NOT_AVAILABLE') }}
								</v-alert>
							</div>
							<div>
								<v-btn text @click="resetAuthorization">{{ $t('app.label.LOGOUT') }}</v-btn>
							</div>
						</div>
					</template>
				</v-card>

				<div v-show="page === 'testing'" class="py-2">
					<runtime-environment-testing :environment="environment" :token="token" />
				</div>
			</template>
		</template>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import EntityDataTable from '@/components/commons/EntityDataTable';
import InnerTabsHeader from '@/components/commons/utils/InnerTabsHeader';
import split from 'lodash-es/split';
import last from 'lodash-es/last';
import EntityIdField from '@/components/commons/EntityIdField';
import RuntimeEnvironmentTesting from '@/components/settings/environment/RuntimeEnvironmentTesting';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';

export default {
	name: 'RuntimeEnvironmentStatus',
	components: {
		EntityFlatListHeader,
		RuntimeEnvironmentTesting,
		EntityIdField,
		InnerTabsHeader,
		EntityDataTable,
	},
	props: {
		environment: {
			type: Object,
		},
	},
	data() {
		return {
			tabs: [
				{ value: 'services', text: 'Services' },
				{ value: 'errors', text: 'Errors' },
			],
			page: 'status',
			tab: 'services',
			login: null,
			password: null,
			showPassword: false,
			loading: false,
			progressConnection: false,
			token: null,
			tokenStatus: null,
			error: null,
			authorized: false,
			catalogReloadStatus: null,
			searchActualEnvironments: null,
			searchNotActualEnvironments: null,
			showActualised: true,
			showNonActualised: false,
			loadingCatalogErrors: false,
			catalogErrors: null,
			catalogErrorsSearch: null,
		};
	},
	mounted() {
		this.resetAuthorization();
	},
	methods: {
		authorize() {
			this.progressConnection = true;
			this.isTokenError = false;
			let env = this.environment;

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
					if (responseAuth.data?.['access_token']) {
						this.tokenStatus = this.$t('app.label.RECEIVED');
						this.token = responseAuth.data['access_token'];
						this.authorized = true;
						this.getCatalogReloadStatus();
						this.getCatalogErrors();
					}
				})
				.catch((errorAuth) => {
					EventBus.$emit('global-error', errorAuth);
					this.isTokenError = true;
					if (errorAuth.response && errorAuth.response.status === 401) {
						this.tokenStatus = this.$t('app.label.INVALID_CREDENTIALS');
					} else {
						this.tokenStatus = this.$t('app.error.TOKEN_RETRIEVAL_ISSUE');
					}
				})
				.finally((_) => {
					this.progressConnection = false;
				});
		},
		resetAuthorization() {
			this.authorized = false;
			this.token = null;
			this.tokenStatus = null;
			this.catalogReloadStatus = null;
			this.catalogErrors = null;
		},
		getCatalogReloadStatus() {
			this.loading = true;
			this.axios
				.get(
					`${this.environment['privateGateway']}${this.environment.runtimeCatalogEndpoint}/info`,
					{
						headers: {
							Authorization: `Bearer ${this.token}`,
						},
					}
				)
				.then((response) => {
					this.catalogReloadStatus = response.data;
				})
				.catch((error) => {
					if (error.response && error.response.status === 401) {
						this.resetAuthorization();
					}
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
		getCatalogErrors() {
			this.loadingCatalogErrors = true;
			this.axios
				.get(`${this.environment['privateGateway']}/catalog-service/errors`, {
					headers: {
						Authorization: `Bearer ${this.token}`,
					},
				})
				.then((response) => {
					this.catalogErrors = response.data;
				})
				.catch((error) => {
					if (error.response && error.response.status === 401) {
						this.resetAuthorization();
					}
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loadingCatalogErrors = false;
				});
		},
		getCatalogErrorRecordType(value) {
			return last(split(value, '.'));
		},
	},
};
</script>

<style scoped></style>
