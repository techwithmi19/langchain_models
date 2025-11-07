<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.EXPORT_IMPORT') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<loaders-form-component @fileExported="fetchLoaderJobs" @fileUpload="fetchLoaderJobs" />
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.JOBS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<loader-job-component ref="loaderJobComponent" :exclude-loader-type="excludeLoaderType" />
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.CONFIGURATION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<loader-configuration-list-component />
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>
<script>
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';

import LoaderJobComponent from '../settings/loader/LoaderJobComponent';
import LoadersFormComponent from '../settings/loader/LoadersFormComponent';
import LoaderConfigurationListComponent from '../settings/loader/LoaderConfigurationListComponent';

export default {
	name: 'LoaderConfiguration',
	components: {
		LoaderJobComponent,
		LoadersFormComponent,
		LoaderConfigurationListComponent,
	},
	mixins: [globalFetchMixin],
	data: () => ({
		panels: [0, 1],
		excludeLoaderType: ['Backup'],
	}),
	methods: {
		fetchLoaderJobs() {
			this.$refs.loaderJobComponent.fetchLoaderJobs();
		},
	},
};
</script>
