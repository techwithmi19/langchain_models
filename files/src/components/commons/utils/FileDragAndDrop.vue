<template>
	<div
		:class="dragoverClass"
		class="pa-2"
		@drop.prevent="drop"
		@dragover.prevent="dragover"
		@dragleave="dragleave"
	>
		<div class="py-3">
			<slot name="content"></slot>
		</div>
		<div class="py-3">
			<slot name="fileRenderer">
				<v-card class="elevation-0 drop-box">
					<v-card-subtitle>
						<span>{{ $t('app.files.DROP_FILES') }}</span>
						<span>
							<input ref="fileInput" type="file" hidden multiple @change="filePicked" />
							<a class="hyperlink" @click="browseFiles">{{ $t('app.files.BROWSE') }}</a>
						</span>
						<span v-if="limit !== null && limit !== undefined">
							{{
								$t('app.files.LIMIT', {
									limit: limit,
								})
							}}
						</span>
					</v-card-subtitle>
					<v-card-text>
						<v-row>
							<v-col
								v-for="[idx, file] of files.entries()"
								:key="file.name"
								style="max-width: 200px; width: 200px"
							>
								<div>
									<v-card
										outlined
										width="200"
										height="120"
										class="d-flex flex-row align-center justify-center"
									>
										<v-icon size="50">{{ getIcon(file) }}</v-icon>

										<v-btn
											icon
											style="position: absolute; top: 5px; right: 5px"
											@click="removeFile(idx)"
										>
											<v-icon>{{ globalIcons.actions.delete }}</v-icon>
										</v-btn>
									</v-card>
									<div class="overflow-hidden text-no-wrap">
										<entity-truncated-field :field-text="file.name" class="black--text" />
									</div>
									<div class="d-flex flex-row justify-space-between align-center">
										<div>
											<entity-timestamp-field :field="file.lastModifiedDate" />
										</div>
										<div>{{ `${file.size}B` }}</div>
									</div>
								</div>
							</v-col>
						</v-row>
					</v-card-text>
				</v-card>
			</slot>
		</div>
		<div class="py-3">
			<slot name="actions"></slot>
		</div>
		<div class="py-3">
			<slot name="footer"></slot>
		</div>
	</div>
</template>

<script>
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';
import EntityTimestampField from '@/components/commons/EntityTimestampField';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'FileDragAndDrop',
	components: { EntityTimestampField, EntityTruncatedField },
	props: {
		allowedFileTypes: {
			type: Array,
		},
		limit: {
			type: Number,
		},
	},
	data() {
		return {
			files: [],
			dragoverClass: '',
		};
	},
	watch: {
		files: {
			handler() {
				this.$emit('updateUploadFiles', this.files);
			},
			deep: true,
		},
	},
	mounted() {
		EventBus.$on('files-dnd-reset', () => {
			this.resetFiles();
		});
	},
	methods: {
		drop(event) {
			if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
				this.addFiles(event.dataTransfer.files);
			} else {
				console.error('No files inside drop event');
			}
		},
		addFiles(files) {
			for (let file of files) {
				if (this.limit !== null && this.limit !== undefined) {
					if (this.limit === 1) {
						this.files.pop();
					} else {
						if (this.files.length + 1 <= this.limit) {
						} else {
							EventBus.$emit('global-error', this.$t('app.files.FILE_UPLOAD_FAILED'));
							this.dragoverClass = '';
							break;
						}
					}
				}

				if (this.allowedFileTypes) {
					if (this.allowedFileTypes.includes(file.type)) {
						this.files.push(file);
					}
				} else {
					this.files.push(file);
				}

				this.dragoverClass = '';
			}
		},
		dragover(event) {
			this.dragoverClass = 'dragover-border';
		},
		dragleave() {
			this.dragoverClass = '';
		},
		getIcon(file) {
			let icon = 'mdi-file-outline';
			if (file.type) {
				if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
					icon = 'mdi-microsoft-excel';
				}
			}

			return icon;
		},
		browseFiles() {
			this.$refs.fileInput.click();
		},
		filePicked(event) {
			if (event.target.files && event.target.files.length > 0) {
				this.addFiles(event.target.files);
			}
		},
		removeFile(index) {
			this.files.splice(index, 1);
			this.$refs.fileInput.value = '';
		},
		resetFiles() {
			this.files.splice(0);
			this.$refs.fileInput.value = '';
		},
	},
};
</script>

<style scoped>
>>> .drop-box {
	outline: dashed 1px #bdbdbd !important;
}

.dragover-border {
	outline: dashed 2px #ff9800 !important;
}
</style>
