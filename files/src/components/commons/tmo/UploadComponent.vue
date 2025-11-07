<template>
	<div>
		<input
			ref="fileInput"
			hidden
			type="file"
			:accept="accept"
			@change="$emit('filesChange', $event)"
		/>

		<entity-secure-button
			text
			color="primary"
			:icon-size="iconConfig.size"
			:label="text"
			:icon-embedded="innerIcon"
			:loading="loading"
			:permission-key="permissionKey"
			@click="browseFiles"
		>
		</entity-secure-button>
	</div>
</template>

<script lang="ts">
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import { Component, Prop, Vue } from 'vue-property-decorator';
import { FILE_TYPES } from '@/utils/mixins/enums/tmo/common-constants';

@Component({
	components: { EntitySecureButton },
})
export default class TmoUploadComponent extends Vue {
	@Prop({ default: FILE_TYPES.JSON })
	public readonly accept!: string;

	@Prop()
	public readonly type: boolean | undefined;

	@Prop()
	public readonly loading: boolean | undefined;

	@Prop({ default: () => ({ size: '16' }) })
	public readonly iconConfig: Record<string, unknown> | undefined;

	@Prop()
	public readonly text: string | undefined;

	@Prop()
	public readonly permissionKey: string | undefined;

	public browseFiles(): void {
		(this.$refs.fileInput as HTMLInputElement)!.click();
	}

	get innerIcon() {
		return this.iconConfig?.icon ?? this.globalIcons.actions.download;
	}
}
</script>

<style scoped></style>
