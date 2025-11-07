<template>
	<v-card>
		<div class="london_fog py-4">
			<span class="px-5 body-1">
				{{ $t('app.label.LOAD') }}
			</span>
		</div>
		<v-card-text>
			<v-file-input
				v-model="file"
				class="my-3"
				counter
				accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
				label="File input"
				placeholder="Select your file"
				prepend-icon="mdi-paperclip"
				:loading="loading"
				:show-size="1000"
			/>
			<div class="d-flex flex-row justify-end">
				<v-btn color="primary" outlined class="mr-2" :disabled="loading" @click="cancelUpload">
					{{ $t('app.label.CANCEL_ACTION') }}
				</v-btn>
				<v-btn
					color="primary"
					:disabled="
						!file ||
						loading ||
						file.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
					"
					@click="upload"
				>
					{{ $t('app.label.UPLOAD') }}
				</v-btn>
			</div>
		</v-card-text>
	</v-card>
</template>
<script>
import { saveAs } from 'file-saver';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'LoaderDialogComponent',
	props: {
		parentId: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		file: null,
		loading: false,
	}),
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
	},
	methods: {
		upload() {
			this.loading = true;
			let params = new FormData();
			params.append('file', this.file);
			params.append('sheetName', this.file.name.replace(/\.[^.]+$/, ''));
			RepositoryFactory.get('repoLoaderRepository')
				.upload(this.parentId, params, this.getSelectedChangeRequestId)
				.then((response) => {
					this.$emit('fileUpload');
				})
				.catch((error) => {
					if (error.response && error.response.status === 422 && error.response.data) {
						let blob = new Blob([error.response.data], {
							type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
						});
						saveAs(blob, this.file.name);
						EventBus.$emit(
							'global-error',
							'Error: The received file cannot be parsed correctly, refer to an error column in the attached file'
						);
					} else {
						EventBus.$emit('global-error', error);
					}
					this.$emit('error');
				})
				.finally(() => {
					this.file = null;
					this.loading = false;
				});
		},
		cancelUpload() {
			this.file = null;
			this.$emit('cancelUpload');
		},
	},
};
</script>
