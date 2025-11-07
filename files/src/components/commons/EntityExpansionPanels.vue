<template>
	<v-expansion-panels v-model="openedPanel" class="tmo-expansion-panel__panels" multiple accordion>
		<v-expansion-panel
			v-for="(panel, index) in expansionPanelsConfig"
			:key="index"
			:disabled="panel?.hideAction || panel.disabled()"
		>
			<div v-if="!panel.hide()">
				<slot :name="`header_${panel.name}`" :title="panel.title">
					<v-expansion-panel-header class="tmo-expansion-panel__header panelHeader">{{
						panel.title
					}}</v-expansion-panel-header>
				</slot>
				<template v-if="(panel.configuration || panel.nonConfiguration) && !panel.disabled()">
					<v-expansion-panel-content>
						<slot :name="panel.name" :panel="panel" :index="index" />
					</v-expansion-panel-content>
				</template>
			</div>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
export default {
	name: 'EntityExpansionPanels',
	props: {
		panels: {
			type: Array,
		},
		expansionPanelsConfig: {
			type: Array,
		},
	},
	data() {
		return {
			openedPanel: [],
		};
	},
	watch: {
		panels: {
			immediate: true,
			handler(panels, oldPanels) {
				if (panels) {
					this.openedPanel = panels;
				}
			},
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-expansion-panel {
	&__panels {
		box-shadow: 0 1px 5px rgb(4 11 23 / 4%), 0 5px 25px rgb(0 0 0 / 6%), 0 0 2px rgb(0 0 0 / 9%);
		border-radius: 10px;
	}

	&__header {
		font-weight: 600;
		font-size: 15px;
		line-height: 22px;
	}
}
::v-deep(.panelHeader) {
	font-weight: 600 !important;
	font-size: 15px !important;
	line-height: 22px !important;
}
</style>
