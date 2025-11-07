<template>
	<div>
		<v-text-field
			v-model="search"
			class="mx-4 mt-0 mb-5 pa-0"
			:label="$t('app.label.SEARCH')"
			:placeholder="$t('app.label.SEARCH')"
			single-line
			hide-details
			:prepend-inner-icon="globalIcons.actions.magnify"
			clearable
			filled
			rounded
			dense
		/>
		<vue-perfect-scrollbar class="scroll-area" :settings="settings">
			<v-treeview
				v-if="!loading"
				ref="tree"
				:open-all="openAll"
				:items="tree"
				:search="search"
				return-object
				class="body-2 mx-2"
				style="height: 100%"
			>
				<template v-slot:label="{ item }">
					<div class="d-flex flex-row align-center">
						<span class="d-inline-block text-truncate" style="max-width: 300px">
							{{ item.name }}
						</span>
					</div>
				</template>
				<template v-slot:prepend="{ item }">
					<span class="d-flex flex-row justify-space-between">
						<v-checkbox v-model="selectedItems" multiple :value="item" :disabled="item.disabled" />
						<v-icon v-if="item.children" color="primary">
							{{ globalIcons.eligibility[type]['node'] }}
						</v-icon>
						<v-icon v-else color="primary">{{ globalIcons.eligibility[type]['field'] }}</v-icon>
					</span>
				</template>
				<template v-slot:append="{ item }">
					<div class="d-flex flex-row align-top justify-center">
						<v-switch
							v-if="itemsInclude && item[parentIdFieldName]"
							v-model="item.isIncluded"
							class="ma-0 pa-0"
							:label="item.isIncluded ? $t('app.label.INCLUDED') : $t('app.label.EXCLUDED')"
							:disabled="!selectedItems.includes(item)"
							hide-details
							inset
							dense
							@change="selectItemEvent"
						/>
					</div>
				</template>
			</v-treeview>
		</vue-perfect-scrollbar>
	</div>
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters, mapState } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';

export default {
	name: 'EligibilityConditionCreationTreeComponent',
	components: {
		VuePerfectScrollbar,
	},
	props: {
		type: String,
		parentIdFieldName: String,
		icons: Object,
		itemsInclude: Boolean,
		singleDeep: Boolean,
		unique: Boolean,
		openAll: Boolean,
		repository: String,
		eligibilityConditionId: String,
	},
	data: () => ({
		loading: false,
		search: null,
		tree: [],
		selectedItems: [],
		settings: {
			maxScrollbarLength: 60,
			wheelSpeed: 0.5,
			suppressScrollX: true,
		},
	}),
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('config', {
			getAdvancedMode: 'getAdvancedMode',
		}),
		computedIncludedItems() {
			return this.selectedItems.filter((item) => item.isIncluded);
		},
		computedExcludedItems() {
			return this.selectedItems.filter((item) => !item.isIncluded);
		},
	},
	watch: {
		'selectedItems.length'() {
			this.selectItemEvent();
		},
	},
	created() {
		this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.fetch();
			}
		});
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.loading = true;
			let promise = null;
			if (this.getSelectedChangeRequest) {
				promise = RepositoryFactory.get(this.repository).getMergedByCRId({
					changeRequestId: this.getSelectedChangeRequest.id,
				});
			} else {
				promise = RepositoryFactory.get(this.repository).getMaster();
			}
			promise
				.then((response) => {
					let items = Object.freeze(response.data);
					if (this.itemsInclude) {
						for (let item of items) {
							item.isIncluded = true;
						}
					}
					this.tree = this.singleDeep ? items : Object.freeze(this.createDataTree(items));
					this.loading = false;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		createDataTree(dataset) {
			const hashTable = Object.create(null);
			dataset.forEach((aData) => (hashTable[aData.id] = { ...aData, children: [] }));
			const dataTree = [];
			dataset.forEach((aData) => {
				if (aData[this.parentIdFieldName])
					hashTable[aData[this.parentIdFieldName]].children.push(hashTable[aData.id]);
				else dataTree.push(hashTable[aData.id]);
			});
			return dataTree;
		},

		selectItemEvent() {
			if (this.unique && this.selectedItems.length > 1) {
				this.selectedItems.shift();
			}
			this.$emit('selectItem', Object.assign({ type: this.type }, this.generateEvent()));
		},
		nextStep() {
			this.$emit('nextStepperStep');
		},
		generateEvent() {
			return this.itemsInclude
				? {
						includedItems: this.computedIncludedItems,
						excludedItems: this.computedExcludedItems,
				  }
				: {
						selectedItems: this.selectedItems,
				  };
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
