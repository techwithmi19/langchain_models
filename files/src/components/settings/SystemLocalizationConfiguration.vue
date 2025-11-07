<template>
	<div v-frag>
		<v-expansion-panels v-model="panels" multiple>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{
						$t('app.label.DATA_LOCALIZATION', {
							standard: getDefaultLangStandard,
						})
					}}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<v-row>
						<v-col>
							<v-alert colored-border border="left" type="warning" elevation="1">
								{{ $t('app.notification.SWITCH_LANG_CODES_STANDARD') }}
							</v-alert>
						</v-col>
					</v-row>
					<v-row>
						<v-col>
							<span class="overline">
								{{ $t('app.label.CURRENT_VALUE') }}
							</span>
						</v-col>
						<v-col>
							<span class="overline">
								{{ $t('app.label.NEW_VALUE') }}
							</span>
						</v-col>
					</v-row>
					<v-divider class="py-2" />

					<v-row
						v-for="[idx, locale] in computedLocalization.entries()"
						:key="locale.id"
						class="py-1"
					>
						<v-col class="d-flex flex-row align-center">
							<div class="pigeon--text">{{ locale.label }}</div>
							<div class="body-2 ml-3">
								{{ `${locale.localeName} [${locale.isoCode}]` }}
							</div>
						</v-col>
						<v-col>
							<v-form v-if="localeConfiguration" class="d-flex flex-row align-center">
								<v-autocomplete
									:value="localeConfiguration[`isoCode${idx ? idx : ''}`]"
									:items="computedAvailableLanguages"
									item-text="name"
									:item-value="getDefaultLangCode"
									filled
									rounded
									:label="$t('app.label.LANGUAGE')"
									hide-details
									return-object
									:clearable="idx > 0"
									@change="handleChangeLocale($event, locale)"
								>
									<template v-slot:item="{ item }">
										<div class="d-flex flex-column">
											<div>{{ `${item.name} (${item[getDefaultLangCode]})` }}</div>
											<div class="pigeon--text body-2">{{ item.local }}</div>
										</div>
									</template>
								</v-autocomplete>
							</v-form>
						</v-col>
					</v-row>
					<v-row justify="end">
						<v-col cols="auto" class="d-flex flex-row">
							<entity-secure-button
								action="update"
								:permission-type="enums.PERMISSIONS.LOCALE_CONFIGURATION"
								color="primary"
								:label="$t('app.label.SAVE_ACTION')"
								:disabled="localizationNotChanged"
								:disabled-message="$t('app.error.NO_CHANGES_TO_BE_SAVED')"
								content-class="mr-2"
								@click="saveLocaleConfiguration"
							/>
							<secondary-button :disabled="localizationNotChanged" @click="handleResetChanges">
								{{ $t('app.label.RESET') }}
							</secondary-button>
						</v-col>
					</v-row>
				</v-expansion-panel-content>
			</v-expansion-panel>

			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.label.UI_LOCALIZATION') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<user-interface-localization-configuration />
				</v-expansion-panel-content>
			</v-expansion-panel>
		</v-expansion-panels>

		<v-snackbar v-model="snackbar" :timeout="2000">
			{{
				$t('app.label.FILE_UPLOADED', {
					name: emptySuccess,
				})
			}}
			<v-btn color="primary" text @click="snackbar = false">
				{{ $t('app.label.CLOSE') }}
			</v-btn>
		</v-snackbar>
	</div>
</template>
<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntitySecureButton from '../commons/security/access-control/EntitySecureButton';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import UserInterfaceLocalizationConfiguration from '@/components/settings/UserInterfaceLocalizationConfiguration';
import langs from 'langs';
import cloneDeep from 'lodash-es/cloneDeep';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import startCase from 'lodash-es/startCase';

export default {
	name: 'LocalizationConfiguration',
	components: {
		SecondaryButton,
		UserInterfaceLocalizationConfiguration,
		EntitySecureButton,
	},
	mixins: [globalFetchMixin],
	data: () => ({
		panels: [0, 1],
		file: null,
		emptySuccess: null,
		snackbar: false,
		showHelp: false,
		actionProgress: false,
		localizationNotChanged: true,
		localeConfiguration: null,
	}),
	computed: {
		...mapGetters('config', {
			getLocaleConfiguration: 'getLocaleConfiguration',
			getDefaultLangStandard: 'getDefaultLangStandard',
			getDefaultLangCode: 'getDefaultLangCode',
		}),
		computedLocalization() {
			return [
				{
					id: 0,
					label: this.$t('app.label.PRIMARY_LANGUAGE'),
					isoCode: this.getLocaleConfiguration.isoCode,
					localeName: this.getLocaleConfiguration.localeName,
					nullable: false,
				},
				{
					id: 1,
					label: this.$t('app.label.LANGUAGE_2'),
					isoCode: this.getLocaleConfiguration.isoCode1,
					localeName: this.getLocaleConfiguration.localeName1,
					nullable: true,
				},
				{
					id: 2,
					label: this.$t('app.label.LANGUAGE_3'),
					isoCode: this.getLocaleConfiguration.isoCode2,
					localeName: this.getLocaleConfiguration.localeName2,
					nullable: true,
				},
			];
		},
		computedUiLocaleConfigs() {
			return ConfigurationFactory.getAllRemote('i18n');
		},
		computedAvailableLanguages() {
			return langs.all();
		},
	},
	created() {},
	mounted() {
		this.localeConfiguration = cloneDeep(this.getLocaleConfiguration);
	},
	methods: {
		saveLocaleConfiguration() {
			RepositoryFactory.get('repoLocaleConfiguration')
				.update(this.localeConfiguration)
				.then((response) => {
					this.$store.dispatch('config/loadLocaleConfiguration');
					this.localeConfiguration = response.data;
					this.localizationNotChanged = true;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {});
		},
		handleChangeLocale(event, languageNumber) {
			switch (languageNumber.id) {
				case 0: {
					this.localeConfiguration.isoCode = event[this.getDefaultLangCode];
					this.localeConfiguration.localeName = event.name;
					this.localizationNotChanged = this.computeLocalizationChanged();
					return;
				}
				case 1: {
					this.localeConfiguration.isoCode1 = event[this.getDefaultLangCode];
					this.localeConfiguration.localeName1 = event.name;
					this.localizationNotChanged = this.computeLocalizationChanged();
					return;
				}
				case 2: {
					this.localeConfiguration.isoCode2 = event[this.getDefaultLangCode];
					this.localeConfiguration.localeName2 = event.name;
					this.localizationNotChanged = this.computeLocalizationChanged();
					return;
				}
			}
		},
		computeLocalizationChanged() {
			return (
				this.localeConfiguration.isoCode === this.getLocaleConfiguration.isoCode &&
				this.localeConfiguration.localeName === this.getLocaleConfiguration.localeName &&
				this.localeConfiguration.isoCode === this.getLocaleConfiguration.isoCode1 &&
				this.localeConfiguration.localeName === this.getLocaleConfiguration.localeName1 &&
				this.localeConfiguration.isoCode === this.getLocaleConfiguration.isoCode2 &&
				this.localeConfiguration.localeName === this.getLocaleConfiguration.localeName2
			);
		},
		handleResetChanges() {
			this.localeConfiguration = cloneDeep(this.getLocaleConfiguration);
			this.localizationNotChanged = true;
		},
	},
};
</script>
