<template>
	<v-card class="pa-2 elevation-0">
		<div class="d-flex flex-row align-center justify-space-between">
			<entity-secure-button
				color="primary"
				label="Test Connection"
				:permission-type="enums.PERMISSIONS.PUBLISH_MASTER_REVISION"
				@click="testConnection"
			>
				<template v-slot:progress>
					<v-progress-circular
						v-if="testConnectionProgress"
						indeterminate
						color="white"
						class="ml-2"
						size="15"
						width="1"
					/>
				</template>
			</entity-secure-button>
			<v-spacer />
		</div>
		<configuration-form
			:configuration-keys="gitLabConfigurationKeys"
			:is-default-configuration="true"
		>
			<template v-slot:custom="{ item, setter, applier, value }">
				<v-text-field
					v-if="item.value === 'gitLabToken'"
					:label="item.text"
					:value="value"
					clearable
					:type="showPassword ? 'text' : 'password'"
					:append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
					name="password"
					filled
					rounded
					hide-details
					@click:append="showPassword = !showPassword"
					@input="setter(item, $event)"
				>
					<template v-slot:append-outer>
						<entity-secure-button
							action="update"
							:permission-type="enums.PERMISSIONS.DEFAULT_CONFIGURATION"
							icon="mdi-check"
							@click="applier(item)"
						/>
					</template>
				</v-text-field>
			</template>
		</configuration-form>
	</v-card>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import EntitySecureButton from '../commons/security/access-control/EntitySecureButton';
import ConfigurationForm from '@/components/commons/ConfigurationForm';

export default {
	name: 'DefaultConfiguration',
	components: { ConfigurationForm, EntitySecureButton },
	data() {
		return {
			defaultConfigurationAlteration: {},
			panels: [],
			testConnectionProgress: false,
			showPassword: false,
		};
	},
	computed: {
		...mapState('config', {
			defaultConfiguration: 'defaultConfiguration',
			gitLabConfigurationKeys: 'gitLabConfigurationKeys',
		}),
		...mapState('catalog', {
			references: 'references',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		...mapGetters('applicationState', {
			getLongAPICallTimeout: 'getLongAPICallTimeout',
		}),
	},
	methods: {
		testConnection() {
			this.testConnectionProgress = true;

			let publishPromise = this.axios.get('/catalog/rt/v1/masterRevision/testConnection', {
				timeout: this.getLongAPICallTimeout * 1000,
			});

			publishPromise
				.then((_) => {
					EventBus.$emit('global-info', 'Test Connection is Successful');
				})
				.catch((publishError) => {
					EventBus.$emit('global-error', publishError.message);
				})
				.finally(() => {
					this.testConnectionProgress = false;
				});
		},
	},
};
</script>

<style scoped></style>
