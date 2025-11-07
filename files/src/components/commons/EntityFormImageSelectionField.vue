<template>
	<div>
		<div class="d-flex flex-row align-center">
			<v-card
				v-if="imageUrl"
				ref="imageDiv"
				class="asset-card inner-card-shadow flex-grow-1"
				:class="darkBackground ? 'black lighten-4' : ''"
				:ripple="false"
				@click="previewFullImage"
			>
				<v-card-text class="px-0 d-flex flex-row justify-center">
					<img
						:src="imageUrl"
						height="150"
						class="image-contain"
						style="object-fit: contain !important"
					/>
					<div style="position: absolute; bottom: 4px; right: 4px">
						<v-btn
							icon
							class="blue-grey lighten-5 mr-1"
							:disabled="disabled || actionOverride === 'view'"
							@click.stop="clickBrowseImage"
						>
							<v-icon>{{ globalIcons.actions.edit }}</v-icon>
						</v-btn>
						<v-btn
							icon
							class="blue-grey lighten-5"
							:disabled="disabled || actionOverride === 'view'"
							@click.stop="clickDeleteImage"
						>
							<v-icon>{{ globalIcons.actions.delete }}</v-icon>
						</v-btn>
					</div>
					<div
						v-if="localized"
						class="localization-label"
						style="position: absolute; top: 10px; left: 10px"
					>
						{{ selectedLocale }}
					</div>
				</v-card-text>
			</v-card>
			<v-card
				v-else
				ref="imageDiv"
				class="d-flex inner-card-shadow flex-grow-1"
				max-height="150"
				:ripple="false"
				:disabled="disabled"
				@click="clickBrowseImage"
			>
				<v-card-text class="d-flex flex-column align-center justify-center px-0">
					<v-icon size="50">{{ globalIcons.file.image.outline }}</v-icon>
					<span class="font-weight-bold">{{ $t('app.label.BROWSE') }}</span>
					<div
						v-if="localized"
						class="localization-label"
						style="position: absolute; top: 10px; left: 10px"
					>
						{{ selectedLocale }}
					</div>
				</v-card-text>
			</v-card>
		</div>

		<v-dialog
			v-model="previewFullImageDialog"
			max-width="800"
			@click:outside="previewFullImageDialog = false"
		>
			<v-card color="black">
				<v-img :src="imageFullUrl" max-width="800" max-height="600" contain />
				<v-btn
					icon
					style="position: absolute; top: 5px; right: 5px"
					class="blue-grey lighten-5"
					@click="previewFullImageDialog = false"
				>
					<v-icon>{{ globalIcons.actions.close }}</v-icon>
				</v-btn>
			</v-card>
		</v-dialog>

		<entity-dialog
			v-model="contentRepoBrowserDialog"
			title="Content Repository Browser"
			width="1280"
			content-class="py-0 px-0"
			@close="contentRepoBrowserDialog = false"
		>
			<content-repository-browser
				card-class="elevation-0"
				:edit-image-asset="value"
				selector-mode
				@selectImage="selectImageAsset($event)"
			/>
		</entity-dialog>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityDialog from '@/components/commons/EntityDialog';
import ContentRepositoryBrowser from '@/components/marketing-catalog/content/ContentRepositoryBrowser';

export default {
	name: 'EntityFormImageSelectionField',
	components: { ContentRepositoryBrowser, EntityDialog },
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		darkBackground: {
			type: Boolean,
			default: false,
		},
		errorMessages: {
			type: Array,
		},
		disabled: {
			type: Boolean,
		},
		readonly: {
			type: Boolean,
		},
		field: {
			type: Object,
		},
		imageAspectRation: {
			type: Number,
			default: 1,
		},
		actionOverride: {
			type: String,
			default: 'view',
		},
		selectedLocale: {
			type: String,
		},
		localized: {
			type: Boolean,
		},
	},
	data() {
		return {
			imageUrl: null,
			imageFullUrl: null,
			previewFullImageDialog: false,
			contentRepoBrowserDialog: false,
		};
	},
	computed: {
		...mapGetters('config', {
			getEnvironmentConfiguration: 'getEnvironmentConfiguration',
		}),
		computedConfiguration() {
			return this.getEnvironmentConfiguration.find(
				(el) => el.type === 'contentHubEnvironment' && el.isActive
			);
		},
	},
	watch: {
		value: {
			handler() {
				if (this.value) {
					let assetUrl = `${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/assets`;

					let assetFullUrl = `${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/files`;

					let assetId;

					assetId = this.value;

					this.imageUrl = `${assetUrl}/${assetId}/preview`;
					this.imageFullUrl = `${assetFullUrl}/${assetId}`;
				}
			},
			immediate: true,
		},
	},
	methods: {
		clickBrowseImage() {
			this.contentRepoBrowserDialog = true;
		},
		clickDeleteImage() {
			this.imageUrl = '';
			this.imageFullUrl = '';
			this.$emit('input', '');
		},
		selectImageAsset(asset) {
			if (asset && asset.contentItem && asset.contentItem.id) {
				this.$emit('input', asset.contentItem.id);
				this.$emit('blur');

				let assetUrl = `${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/assets`;
				let assetFullUrl = `${this.computedConfiguration['publicGateway']}${this.computedConfiguration['runtimeCatalogEndpoint']}/api/v1/files`;
				let assetId = asset.contentItem.id;
				this.imageUrl = `${assetUrl}/${assetId}/preview`;
				this.imageFullUrl = `${assetFullUrl}/${assetId}`;
			} else {
			}

			this.contentRepoBrowserDialog = false;
		},
		previewFullImage() {
			this.previewFullImageDialog = true;
		},
	},
};
</script>

<style scoped>
.asset-card {
}
.image-contain {
	width: auto;
	height: auto;
	max-width: 100%;
	max-height: 150px;
	object-fit: contain;
}
</style>
