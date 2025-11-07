<template>
	<div class="tmo-multiple-button">
		<entity-secure-button :permission-key="permissionKey" :icon-tooltip-text="iconTooltipText">
			<template v-slot:button="{ allowed, disabled }">
				<v-menu offset-y>
					<template v-slot:activator="{ on, attrs }">
						<v-btn
							v-bind="attrs"
							v-on="on"
							:disabled="disabled || !allowed"
							:color="color ? color : ''"
							:icon="onlyIcon && !!innerIcon"
							:text="text"
							:loading="loading"
						>
							<v-icon v-if="innerIcon" :color="color" :size="iconConfig.size">
								{{ innerIcon }}
							</v-icon>

							<template v-if="label && !onlyIcon">
								{{ label }}
							</template>
						</v-btn>
					</template>

					<v-list dense>
						<v-list-item
							v-for="(item, i) in items"
							:key="i"
							:disabled="item.disabled"
							@click="_onMenuItemClick($event, item)"
						>
							<v-list-item-title>{{ item.title }}</v-list-item-title>
						</v-list-item>
					</v-list>
				</v-menu>
			</template>
		</entity-secure-button>
	</div>
</template>

<script lang="ts">
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import { Component, Emit, Prop, Vue } from 'vue-property-decorator';
import {
	TmoMultipleButtonColorType,
	TmoMultipleButtonItemClickEventType,
	TmoMultipleButtonItemType,
} from '@/components/commons/tmo/multiple-button/multiple-button.model';

@Component({
	components: { EntitySecureButton },
})
export default class TmoMultipleButton extends Vue {
	@Prop()
	public readonly loading: boolean | undefined;

	@Prop({ default: () => ({ size: '24' }) })
	public readonly iconConfig: Record<string, unknown> | undefined;

	@Prop()
	public readonly label: string | undefined;

	@Prop()
	public readonly permissionKey: string | undefined;

	@Prop()
	public readonly color: TmoMultipleButtonColorType | undefined;

	@Prop({ default: true })
	public readonly text!: boolean;

	@Prop({ default: 'More' })
	public readonly iconTooltipText!: string;

	@Prop({ default: false })
	public readonly onlyIcon!: boolean;

	@Prop()
	public readonly items: TmoMultipleButtonItemType[] | undefined;

	@Emit()
	public itemClick(itemClickEvent: TmoMultipleButtonItemClickEventType) {
		return itemClickEvent;
	}

	get innerIcon() {
		return this.iconConfig?.icon ?? this.globalIcons.actions.moreHorizontal;
	}

	public _onMenuItemClick(event: PointerEvent, item: TmoMultipleButtonItemType): void {
		this.itemClick({ event, item });
	}
}
</script>

<style scoped></style>
