<template>
	<div v-if="itemsTree && itemsTree.length">
		<div class="pa-0 subtitle-2">{{ `${$t('app.label.CONFIGURATION')}:` }}</div>
		<vue-perfect-scrollbar class="scroll-area" :settings="settings">
			<v-treeview ref="tree" open-all :items="itemsTree" class="body-2" style="height: 100%">
				<template v-slot:label="{ item }">
					<div class="d-flex flex-row align-center">
						<v-icon class="mx-4" :color="item.header ? 'primary' : 'orange'">
							{{ item.icon }}
						</v-icon>
						<span color="primary">{{ item.name }}</span>
					</div>
				</template>
				<template v-if="getAdvancedMode" v-slot:append="{ item }">
					<v-row class="align-center fill-height justify-start">
						<v-col cols="auto" class="mx-3" style="min-width: 5vw">
							<div class="d-flex flex-row align-center">
								<v-chip
									v-if="item.isIncluded === false"
									small
									class="deep-purple"
									text-color="white"
								>
									{{ $t('app.label.EXCLUDED') }}
								</v-chip>
							</div>
						</v-col>
					</v-row>
					<v-spacer />
				</template>
			</v-treeview>
		</vue-perfect-scrollbar>
	</div>
</template>
<script>
import { mapGetters } from 'vuex';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';

export default {
	name: 'EligibilityConditionCreationResultTreeComponent',
	components: {
		VuePerfectScrollbar,
	},
	props: {
		tree: Object,
	},
	data: () => ({
		settings: {
			maxScrollbarLength: 60,
			wheelSpeed: 0.5,
			suppressScrollX: true,
		},
	}),
	computed: {
		...mapGetters('config', {
			getAdvancedMode: 'getAdvancedMode',
		}),
		itemsTree: function () {
			let result = [];
			for (let type in this.tree) {
				let values = this.tree[type].values;
				if (values && values.length) {
					let icon = this.tree[type].icon;
					result.push({
						id: type,
						name: this.tree[type].name,
						children: values,
						header: true,
						icon: icon,
					});
				}
			}
			return result;
		},
	},
	watch: {
		tree: {
			deep: true,
			handler(value) {
				if (this.$refs.tree) {
					this.$refs.tree.updateAll(true);
				}
			},
		},
	},
};
</script>
<style scoped>
.scroll-area {
	position: relative;
	margin: auto;
	width: 100%;
	height: 30vh;
}
</style>
