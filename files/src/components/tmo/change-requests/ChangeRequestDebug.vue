<template>
	<v-container>
		<v-card class="px-5 py-5">
			<v-row align="center" justify="center">
				<v-col>
					<v-select
						v-model="selected"
						item-value="label"
						item-text="label"
						:items="options"
						:label="$t('app.files.CHOOSE_FILE')"
						hide-details
						clearable
						filled
						rounded
						return-object
					></v-select>
				</v-col>
				<v-col>
					<v-btn color="primary" content-class="mr-3" @click="download">
						{{ $t('app.files.DOWNLOAD_FILE') }}
					</v-btn>
				</v-col>
			</v-row>
		</v-card>
	</v-container>
</template>
<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { downloadFile } from '@/utils/helpers/file.helper.ts';
export default {
	name: 'ChangeRequestDebug',
	data() {
		return {
			options: [
				{ label: 'Modified IDs', category: 'plain' },
				{ label: 'POC Spreadsheet', category: 'poc' },
				{ label: 'WPS Spreadsheet', category: 'wps' },
			],
			selected: null,
		};
	},
	methods: {
		download() {
			const id = this.$route.params.id;
			if (id && this.selected?.category)
				RepositoryFactory.get('repoChangeRequestDebug')
					.downloadFiles({ id, category: this.selected.category })
					.then(({ headers, data }) => {
						const header = headers['content-disposition'];
						const startFileNameIndex = header.indexOf('"') + 1;
						const endFileNameIndex = header.lastIndexOf('"');
						const fileName = header.substring(startFileNameIndex, endFileNameIndex);
						const url = URL.createObjectURL(new Blob([data]));

						downloadFile(url, fileName);

						URL.revokeObjectURL(url);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
		},
	},
};
</script>

<style scoped></style>
