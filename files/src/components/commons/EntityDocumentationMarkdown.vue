<template>
	<v-dialog v-model="dialog" fullscreen persistent>
		<v-card id="scrollableDialogContainer" class="ma-0 pa-0" style="overflow-y: hidden">
			<v-card-title
				class="sonic white--text d-flex flex-row justify-space-between align-center pa-3"
				style="position: absolute; width: 100%; overflow: hidden"
			>
				<v-btn icon dark @click="menuState = !menuState">
					<v-icon color="white">{{ globalIcons.label.menu }}</v-icon>
				</v-btn>
				<div class="px-3">{{ $t('app.label.DOCUMENTATION') }}</div>
				<v-btn class="px-3" icon dark @click="closeDocumentation">
					<v-icon color="white">{{ globalIcons.actions.close }}</v-icon>
				</v-btn>
			</v-card-title>

			<div class="d-flex flex-row" style="position: absolute; top: 60px; overflow-y: hidden">
				<v-scroll-x-transition>
					<div v-show="menuState" style="min-width: 25vw !important" class="py-3">
						<div class="d-flex flex-row mx-4 mb-2">
							<v-text-field
								v-model="search"
								:label="$t('app.label.SEARCH')"
								single-line
								hide-details
								clearable
								:prepend-inner-icon="globalIcons.actions.magnify"
							/>
						</div>
						<vue-perfect-scrollbar class="scroll-area-tree">
							<v-treeview
								:items="docsStructureTree"
								dense
								activatable
								hoverable
								item-key="queryPath"
								item-text="name"
								item-disabled="x"
								:open.sync="openItems"
								:search="search"
								open-all
							>
								<template v-slot:label="{ item }">
									<v-list-item
										class="body-2 text-wrap"
										:to="{ name: 'guide', query: { page: item.queryPath } }"
										exact
									>
										{{ item.name }}
									</v-list-item>
								</template>
							</v-treeview>
						</vue-perfect-scrollbar>
					</div>
				</v-scroll-x-transition>
				<div class="px-2">
					<vue-perfect-scrollbar class="scroll-area">
						<div :key="refreshKey" class="document-markdown">
							<v-markdown
								v-if="docsModules[selectedDoc]"
								:source="docsModules[selectedDoc]"
								:html="true"
								:table-class="'document-markdown-table'"
							/>
						</div>
					</vue-perfect-scrollbar>
				</div>
			</div>
		</v-card>
	</v-dialog>
</template>

<script>
import VMarkdown from '../../utils/VMarkdown';
import { mapGetters } from 'vuex';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';

export default {
	name: 'EntityDocumentationMarkdown',
	components: {
		VMarkdown,
		VuePerfectScrollbar,
	},
	props: {
		page: {
			type: String,
		},
		originalRoute: {
			type: Object,
		},
	},
	data() {
		return {
			search: null,
			dialog: true,
			docsModules: {},
			docsTitles: {},
			refreshKey: 0,
			selectedDoc: 'home',
			docsStructureTree: [],
			active: null,
			openItems: [],
			menuState: true,
			showOrder: false,
		};
	},
	computed: {
		computedDocumentSource() {
			return this.getDocumentContent();
		},
		...mapGetters('applicationState', {
			getGuideOriginalRoute: 'getGuideOriginalRoute',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
	},
	watch: {
		'$route.query.page': {
			handler(value) {
				this.selectedDoc = value;
			},
			immediate: true,
		},
		originalRoute: {
			handler(value) {
				if (value) {
					this.$store.dispatch('applicationState/setGuideOriginalRoute', {
						path: value.fullPath,
					});
				}
			},
			deep: true,
			immediate: true,
		},
	},
	created() {
		//TODO: implement once we need it
		// const docs = require.context('@/documentation/docs', true);
		//
		// let promises = [];
		//
		// let allPaths = [];
		//
		// let contextPaths = require
		// 	.context('@/documentation/docs', true)
		// 	.keys()
		// 	.map((path) => {
		// 		let result = {
		// 			fullPath: path,
		// 		};
		// 		let parsedPaths = path
		// 			.toString()
		// 			.substr(1)
		// 			.split('/')
		// 			.filter((el) => !!el);
		// 		let parsedPathsResult = [];
		// 		let subModuleComp = parsedPaths[0]?.split('__');
		// 		if (subModuleComp.length === 3)
		// 			result['subModule'] = subModuleComp[subModuleComp.length - 1];
		//
		// 		/*	for (let el of parsedPaths) {
		// 			if (el.includes('__')) {
		// 				let pathEl = el.split('__');
		// 				if (pathEl.length === 3) {
		// 					if (
		// 						this.getSubModule(pathEl[pathEl.length - 1]) &&
		// 						pathEl[pathEl.length - 1] !== 'rating'
		// 					) {
		// 						parsedPathsResult.push(el);
		// 					} else {
		// 						break;
		// 					}
		// 				} else {
		// 					parsedPathsResult.push(el);
		// 				}
		// 			} else {
		// 				parsedPathsResult.push(el);
		// 			}
		// 		}*/
		// 		result.parsedPaths = parsedPaths;
		// 		return result;
		// 	})
		// 	.sort((a, b) => {
		// 		let aNumber = parseInt(a.parsedPaths?.[0]?.split('__')[0]);
		// 		let bNumber = parseInt(b.parsedPaths?.[0]?.split('__')[0]);
		// 		return aNumber - bNumber;
		// 	});
		//
		// for (const pathStructure of contextPaths) {
		// 	let pathArray = pathStructure.parsedPaths;
		// 	let newPathArray = [];
		// 	let tempFile = pathArray[pathArray.length - 1];
		//
		// 	for (const [idx, el] of pathArray.entries()) {
		// 		if (idx !== pathArray.length - 1) {
		// 			let parsedPathEl = el.split('__');
		// 			let name = null;
		// 			let sortPriority = null;
		// 			if (parsedPathEl.length > 1) {
		// 				name = parsedPathEl[1];
		// 				sortPriority = parseInt(parsedPathEl[0]);
		// 			} else {
		// 				name = parsedPathEl[0];
		// 			}
		//
		// 			if (idx === pathArray.length - 2) {
		// 				newPathArray.push({
		// 					name: name,
		// 					file: tempFile,
		// 					fullPath: pathStructure.fullPath,
		// 					subModule: pathStructure['subModule'],
		// 					sortPriority: sortPriority,
		// 				});
		// 			} else {
		// 				newPathArray.push({ name: name });
		// 			}
		// 		}
		// 	}
		// 	newPathArray.length > 0 && allPaths.push(newPathArray);
		// }
		//
		// allPaths = allPaths.sort((a, b) => a.length - b.length);
		//
		// let result = [];
		// let level = { result };
		//
		// for (const transformedPath of allPaths) {
		// 	transformedPath.reduce((r, name, i, a) => {
		// 		if (!r[name['name']]) {
		// 			r[name['name']] = { result: [] };
		// 			if (name['name'] !== 'img') {
		// 				let el = {
		// 					name: `${this.showOrder && name['order'] ? name['order'] + '. ' : ''}${name[
		// 						'name'
		// 					].replaceAll('_', ' ')}`,
		// 					file: name['file'],
		// 					disabled: !name['file'],
		// 					subModule: name['subModule'],
		// 					fullPath: name['fullPath'],
		// 					queryPath: name['fullPath']?.toString().substring(2).replace('.md', ''),
		// 				};
		// 				let children = r[name['name']].result;
		// 				children.sort((a, b) => {
		// 					return a.sortPriority - b.sortPriority;
		// 				});
		// 				el.children = children;
		// 				r.result.push(el);
		// 			}
		// 		}
		// 		return r[name['name']];
		// 	}, level);
		// }
		// if (this.showOrder) {
		// 	this.docsStructureTree = result.map((el, index) => {
		// 		el.order = index;
		// 		el.name = `${el.order}. ${el.name}`;
		// 		return el;
		// 	});
		// } else {
		// 	this.docsStructureTree = result;
		// }
		// this.docsStructureTree = this.docsStructureTree.filter((el) => {
		// 	return (
		// 		el['subModule'] === null ||
		// 		el['subModule'] === undefined ||
		// 		(el['subModule'] !== 'rating' && this.getSubModule(el['subModule']))
		// 	);
		// });
		//
		// for (const el of docs.keys()) {
		// 	let promise = import(`@/documentation/docs${el.toString().substring(1)}`);
		// 	promises.push(promise);
		// }
		//
		// Promise.all(promises).then((result) => {
		// 	for (const [index, el] of result.entries()) {
		// 		let key = docs.keys()[index].toString().substring(2).replace('.md', '');
		// 		this.docsModules[key] = result[index]['default'];
		// 		let firstLine = result[index].default.toString().split('\n')[0];
		// 		if (firstLine.includes('PAGE_NAME:')) {
		// 			this.docsTitles[key] = firstLine.substring(
		// 				firstLine.indexOf(':') + 1,
		// 				firstLine.lastIndexOf('<')
		// 			);
		// 		} else {
		// 			this.docsTitles[key] = key;
		// 		}
		// 	}
		// 	this.refreshKey = Math.random();
		// });
	},
	activated() {
		this.dialog = true;
	},
	methods: {
		closeDocumentation() {
			this.$emit('closeDocumentation');
			if (this.getGuideOriginalRoute && this.getGuideOriginalRoute.path) {
				this.$router.push({ path: this.getGuideOriginalRoute.path });
			} else {
				this.$router.push({ name: 'home' });
			}
		},
		switchDoc(docName) {
			this.$router.push({
				name: 'guide',
				query: { page: docName },
			});
		},
		selectItem(event) {
			if (event.length > 0 && event[0] !== undefined) {
				this.$router.push({
					name: 'guide',
					query: { page: event[0].toString().substr(2).replace('.md', '') },
				});
			}
		},
	},
};
</script>

<style scoped>
>>> .document-markdown {
	padding: 20px !important;
}

>>> .document-markdown hr {
	margin: 0px 0 10px 0 !important;
}

>>> .document-markdown h1 {
	margin: 0px 0 0px 0 !important;
}

>>> .document-markdown h2 {
	margin: 10px 0 0 0 !important;
}

>>> .document-markdown h3 {
	margin: 10px 0 0 0 !important;
}

>>> .document-markdown table {
	margin: 10px 0 10px 0;
	border-collapse: collapse;
}

>>> .document-markdown table th {
	background: #f4f5f7 center right no-repeat;
	min-width: 8px;
	border: 1px solid #c1c7d0;
	padding: 7px 10px;
	vertical-align: top;
	text-align: left;
}

>>> .document-markdown table td {
	border: 1px solid #c1c7d0;
	padding: 7px 10px;
	vertical-align: top;
	text-align: left;
	display: table-cell;
	border-collapse: collapse;
	border-spacing: 2px;
}

>>> img {
	max-width: 800px;
	padding: 20px !important;
}

>>> .scroll-area {
	height: 90vh;
}

>>> .scroll-area-tree {
	height: 85vh;
}
</style>

<style></style>
