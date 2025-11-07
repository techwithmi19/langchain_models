<template>
	<div>
		<v-card class="elevation-1">
			<v-card-title
				class="london_fog py-2 d-flex flex-row align-center justify-space-between elevation-1"
			>
				<div class="d-flex flex-row align-center">
					<div v-if="enableEditing" class="mr-1">
						<v-btn icon @click="handleEnableEditing">
							<v-icon>{{ globalIcons.actions.editSquare }}</v-icon>
						</v-btn>
					</div>
					<div class="mr-1">
						<v-btn icon @click="$options.cy.fit()">
							<v-icon size="23">{{ globalIcons.actions.fit }}</v-icon>
						</v-btn>
					</div>
					<div class="mr-1">
						<v-btn
							icon
							@click="
								() => {
									$options.cy.zoom($options.cy.zoom() + 0.1);
								}
							"
						>
							<v-icon>{{ globalIcons.actions.zoomIn }}</v-icon>
						</v-btn>
					</div>
					<div class="mr-1">
						<v-btn
							icon
							@click="
								() => {
									$options.cy.zoom($options.cy.zoom() - 0.1);
								}
							"
						>
							<v-icon>{{ globalIcons.actions.zoomOut }}</v-icon>
						</v-btn>
					</div>
					<div v-if="!applyFetchMode" class="mr-1">
						<v-tooltip bottom>
							<template v-slot:activator="{ on }">
								<div v-on="on">
									<v-btn icon @click="applyFetchMode = true">
										<v-icon>{{ globalIcons.versioning.master }}</v-icon>
									</v-btn>
								</div>
							</template>
							<div>{{ $t('app.hint.SWITCH_FETCH_MODE') }}</div>
						</v-tooltip>
					</div>
					<div v-else class="mr-2">
						<v-tooltip bottom>
							<template v-slot:activator="{ on }">
								<div v-on="on">
									<v-btn icon @click="applyFetchMode = false">
										<v-icon>{{ globalIcons.versioning.baseline }}</v-icon>
									</v-btn>
								</div>
							</template>
							<div>{{ $t('app.hint.SWITCH_FETCH_MODE') }}</div>
						</v-tooltip>
					</div>
				</div>
				<div class="d-flex flex-row align-center mr-3">
					<v-select
						v-model="depthUp"
						:items="depthUpList"
						dense
						flat
						solo
						single-line
						hide-details
						class="body-1 grey--text text--darken-2"
					>
						<template v-slot:prepend>
							<span>{{ $t('app.label.DEPTH_UP') }}</span>
						</template>
					</v-select>
					<v-switch
						v-if="graphTypeFetchStrategy === 'productOfferingTechnicalCategory'"
						v-model="techCategoryIncludeOfferings"
						class="ml-3"
						:label="$t('app.label.INCLUDE_EXCLUDE_OFFERING')"
					/>
					<v-btn class="ml-3" icon @click="saveGraph">
						<v-icon>{{ globalIcons.actions.save }}</v-icon>
					</v-btn>
				</div>
			</v-card-title>
			<div v-show="showGraph" style="height: 7px">
				<v-progress-linear v-if="computedLoading" indeterminate></v-progress-linear>
			</div>
			<v-row v-show="showGraph">
				<v-col :cols="editingEnabled && editingItemsEnabled ? '9' : '12'">
					<div id="cy" :style="`height: ${graphHeight}; z-index: 1`" class="pa-2"></div>
				</v-col>
				<v-col v-if="editingEnabled && editingItemsEnabled" cols="3">
					<div class="layer-left-border">
						<div class="d-flex flex-row justify-end px-2">
							<v-btn icon>
								<v-icon>{{ globalIcons.actions.close }}</v-icon>
							</v-btn>
						</div>
						<div>
							<slot name="editingItems"></slot>
						</div>
					</div>
				</v-col>
			</v-row>

			<slot v-if="!showGraph" name="graphBottomPlaceholder"></slot>
			<slot name="graphBottom"></slot>
		</v-card>

		<user-interface-debug hide-props>
			<div>
				{{
					`Selection fetch mode: ${selectionFetchMode}, selection fetch id: ${selectionFetchModeId}`
				}}
			</div>
		</user-interface-debug>
	</div>
</template>

<script>
import { EventBus } from '../../plugins/event-bus';
import { mapGetters } from 'vuex';
import cytoscape from 'cytoscape';
import dagre from 'cytoscape-dagre';
import cydblclick from 'cytoscape-dblclick';
import edgehandles from 'cytoscape-edgehandles';
import startCase from 'lodash-es/startCase';
import cloneDeep from 'lodash-es/cloneDeep';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';
import { saveAs } from 'file-saver';

export default {
	name: 'EntityStructureViewGraph',
	components: { UserInterfaceDebug },
	cy: null,
	cyLayout: {
		name: 'dagre',
		rankDir: 'LR',
		minLen: function (edge) {
			return 2;
		},
		rankSep: 150,
		animate: true,
	},
	props: {
		graphTypeFetchStrategy: {
			type: String,
		},
		entityId: {
			type: String,
		},
		selectionFetchMode: {
			type: String,
		},
		selectionFetchModeId: {
			type: String,
		},
		enableMenu: {
			type: Boolean,
		},
		menuConfig: {
			type: Object,
		},
		additionalEdges: {
			type: Array,
		},
		inputGraphData: {
			type: Object,
		},
		fetchRequest: {
			type: Object,
		},
		allowNodeCreation: {
			type: Boolean,
		},
		allowEdgeCreation: {
			type: Boolean,
		},
		edgeCreationValidationFunction: {
			type: Object,
		},
		nodeCreationValidationFunction: {
			type: Object,
		},
		loading: {
			type: Boolean,
		},
		showGraph: {
			type: Boolean,
			default: true,
		},
		enableEditing: {
			type: Boolean,
		},
		editingItemsEnabled: {
			type: Boolean,
		},
	},
	data() {
		return {
			graphData: {},
			collapseAndExpandNodes: null,
			layout: null,
			graphBuilder: null,
			zoomNodeDetailsThreshold: 1.3,
			applyFetchMode: false,
			depthUp: 1,
			depthUpList: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 999],
			editingMode: true,
			subscription: null,
			id: '__GRAPH__',
			localLoading: false,
			editingEnabled: false,
			techCategoryIncludeOfferings: true,
			hCategoryOverrideDetails: [],
		};
	},
	computed: {
		computedLoading() {
			return this.localLoading || this.loading;
		},
		graphHeight() {
			switch (this.$vuetify.breakpoint.name) {
				case 'xs':
					return '400px';
				case 'sm':
					return '400px';
				case 'md':
					return '400px';
				case 'lg':
					return '600px';
				case 'xl':
					return '600px';
				default:
					return '400px';
			}
		},
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedHCategoryOverrideDetails() {
			return this.graphData?.additional?.filter((el) => {
				return el.type === 'ProductOfferingHierarchicalCategoryOverride';
			});
		},
	},
	watch: {
		entityId(value) {
			this.refreshGraph();
		},
		techCategoryIncludeOfferings() {
			this.refreshGraph();
		},
		applyFetchMode() {
			if (this.graphTypeFetchStrategy) {
				this.refreshGraph();
			} else {
				this.$emit('refreshGraphDelegateOnFetchModeChange', {
					applyFetchMode: this.applyFetchMode,
				});
			}
		},
		loading(newValue) {
			this.localLoading = newValue;
		},
		depthUp() {
			this.refreshGraph();
			this.$emit('depthUpChange', this.depthUp);
		},
		inputGraphData: {
			deep: true,
			handler(newValue, oldValue) {
				if (newValue) {
					this.refreshGraph();
				}
			},
		},
	},
	mounted() {
		this.initGraph();
		this.refreshGraph();
	},
	created() {
		cytoscape.use(dagre);
		cytoscape.use(cydblclick);
		cytoscape.use(edgehandles);

		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode' && this.applyFetchMode) {
				if (mutation.payload.id) {
					this.refreshGraph();
				}
			}
		});
	},
	beforeDestroy() {},
	methods: {
		fetch() {
			this.refreshGraph();
		},
		refreshGraph() {
			if (!this.inputGraphData) {
				this.fetchGraphData()
					.then((result) => {
						this.initAndProcessGraphData(result);
						this.renderGraphData();
					})
					.catch((error) => {})
					.finally((_) => {
						this.localLoading = false;
					});
			} else {
				this.initAndProcessGraphData(this.inputGraphData);
				this.renderGraphData();
			}
		},
		fetchGraphData() {
			let promise;
			this.localLoading = true;
			if (this.applyFetchMode) {
				promise = RepositoryFactory.get('repoGraph').getGraph({
					id: this.entityId,
					fetchMode: this.getFetchMode,
					fetchId: this.getFetchModeId,
					depthUp: this.depthUp,
					strategy: this.graphTypeFetchStrategy,
					excludeOfferings: !this.techCategoryIncludeOfferings,
				});
			} else {
				promise = RepositoryFactory.get('repoGraph').getGraph({
					id: this.entityId,
					fetchMode: this.selectionFetchMode,
					fetchId: this.selectionFetchModeId,
					depthUp: this.depthUp,
					strategy: this.graphTypeFetchStrategy,
					excludeOfferings: !this.techCategoryIncludeOfferings,
				});
			}

			return new Promise((resolve, reject) => {
				promise
					.then((response) => {
						resolve(response.data);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
						reject(error);
					});
			});
		},
		initAndProcessGraphData(data) {
			let graphDataTemp = cloneDeep(data);

			graphDataTemp['nodes'] = graphDataTemp['nodes'].map((el) => {
				el['collapsed'] = false;
				el['hasChildren'] = this.checkGraphDataItemHasChildren(el.id, graphDataTemp['edges']);
				return el;
			});
			graphDataTemp['nodes'] = graphDataTemp['nodes'];

			if (this.additionalEdges && this.additionalEdges.length > 0) {
				graphDataTemp['edges'].push(...this.additionalEdges);
			}
			if (graphDataTemp.edges && graphDataTemp.edges.length > 0) {
				graphDataTemp.edges = this.deduplicateEdges(graphDataTemp.edges);
			}
			//localize
			graphDataTemp.nodes.forEach((el) => {
				el.localizedType = this.$t(`app.dynamic.types.short.${el.type}`) ?? el.type;
			});

			this.graphData = Object.assign({}, graphDataTemp);
		},
		initGraph() {
			if (this.$options.cy) {
				this.$options.cy.destroy();
			}
			this.$options.cy = null;
			this.$options.cy = cytoscape({
				container: document.getElementById('cy'), // container to render in
				elements: {
					nodes: [],
					edges: [],
				},
				data: {
					source: 'from',
				},
				style: [
					{
						selector: 'node',
						style: {
							shape: 'round-rectangle',
							'background-image': (node) => {
								return this.renderNode(node).svg;
							},
							'background-opacity': 0,
							width: 260,
							height: 60,
						},
					},
					{
						selector: 'edge',
						style: {
							label: (edge) => {
								if (['O2O', 'O2C'].includes(edge.data('type'))) {
									return `${edge.data('type')}\r\n${edge.data('min')}/${edge.data(
										'max'
									)}/${edge.data('default')}`;
								} else if (['C2O'].includes(edge.data('type'))) {
									return `${edge.data('type')}\r\n`;
								} else if (edge.data('type') === 'ProdOfferingRelationOverride') {
									return `Relation Override\r\n${edge.data('min')}/${edge.data('max')}/${edge.data(
										'default'
									)}`;
								} else {
									return '';
								}
							},
							'text-margin-x': 0,
							'text-background-color': '#FFFFFF',
							'text-background-opacity': 1,
							'text-wrap': 'wrap',
							'font-size': '14',
							'font-weight': '400',
							'source-text-offset': 150,
							width: 1,
							'line-color': (edge) => {
								if (edge.data('type') === 'ProdOfferingRelationOverride') {
									return '#ff0000';
								}
								return '#000000';
							},

							'curve-style': 'segments',
							'segment-weights': '0.5',
							'segment-distances': '0',
							'target-arrow-shape': 'vee',
							'target-arrow-color': '#000000',
							'source-endpoint': '130 0', //'90deg',
							'target-endpoint': '-130 0',
							'edge-distances': 'node-position',
							'min-zoomed-font-size': '8',
						},
					},
					{
						selector: '.eh-handle',
						style: {
							'background-color': 'red',
							width: 20,
							height: 20,
							shape: 'ellipse',
							'overlay-opacity': 0,
							'border-width': 12, // makes the handle easier to hit
							'border-opacity': 0,
						},
					},
					{
						selector: '.eh-hover',
						style: {
							'background-color': 'red',
						},
					},
				],
			});

			if (this.allowEdgeCreation) {
				let eh = this.$options.cy.edgehandles({
					preview: false,
					snap: true,
					handlePosition: function (node) {
						return 'right top'; // sets the position of the handle in the format of "X-AXIS Y-AXIS" such as "left top", "middle top"
					},
				});

				this.$options.cy.on('ehcomplete', (event, sourceNode, targetNode, addedEles) => {
					this.$emit('edgeCreationDelegate', {
						source: sourceNode.data(),
						target: targetNode.data(),
					});
					// ...
				});
			}
		},
		renderGraphData() {
			let nodes;
			if (this.graphData.nodes) {
				nodes = this.graphData?.nodes.map((el) => {
					return {
						group: 'nodes',
						data: {
							...el,
						},
						draggable: false,
					};
				});
			} else {
				nodes = [{ group: 'nodes', data: {} }];
			}
			let edges;
			if (this.graphData.edges) {
				edges = this.graphData?.edges.map((el) => {
					return {
						group: 'edges',
						data: { ...el, source: el.from, target: el.to, id: `${el.from}_${el.to}` },
					};
				});
			} else {
				edges = [{ group: 'edges', data: {} }];
			}

			this.$options.cy.elements().remove(); // If we remove this line the graph will collect the data
			this.$options.cy.add([...nodes, ...edges]);
			this.$options.cy.layout(this.$options.cyLayout).run();

			this.postRenderGraphData();
		},
		postRenderGraphData() {
			this.$options.cy.dblclick();

			this.$options.cy.nodes().on('dblclick', null, (event) => {
				let data = event.target.data();
				this.$emit('graphItemSelected', {
					type: 'node',
					data: data,
				});
			});

			this.$options.cy.startBatch();
			for (let edge of Object.values(this.$options.cy.edges())) {
				if (edge.data) {
					// get nodes positions for source and target
					let src = edge.source().position();
					let tgt = edge.target().position();
					// get endpoints positions for source and target
					let srcEp = edge.sourceEndpoint();
					let tgtEp = edge.targetEndpoint();

					if (src.x === tgt.x) {
						// do nothing, nodes are aligned vertically
					} else {
						// compute weight and distance for the point that will be added to the edge
						// the point will be added aligned horizontally with "source endpoint", and vertically 25px above target endpoint
						let point = this.getDistWeight(src.x, src.y, tgt.x, tgt.y, srcEp.x + 20, srcEp.y);
						let point2 = this.getDistWeight(src.x, src.y, tgt.x, tgt.y, tgtEp.x - 30, tgtEp.y);
						// set the values
						edge.style('segment-distances', `${point.ResultDistance} ${point2.ResultDistance}`);
						edge.style('segment-weights', `${point.ResultWeight} ${point2.ResultWeight}`);
					}
				}
			}
			this.$options.cy.endBatch();
		},
		deduplicateEdges(edges) {
			if (edges && edges.length) {
				let temp = new Map();
				edges.forEach((el) => {
					temp.set(`${el.from}_${el.to}_${el.id}`, el);
				});
				let result = [...temp.values()];
				return result;
			}
			return null;
		},
		generateNodeName(tag) {
			if (tag.type === 'ProductOfferingHierarchicalCategory') {
				const hCategoryOverride = this.computedHCategoryOverrideDetails?.find((el) => {
					return el.hierarchicalCategoryId === tag.id;
				});
				if (hCategoryOverride) {
					return `Overridden\r\nNew: ${hCategoryOverride['offeringsMinNew']} - ${hCategoryOverride['offeringsMaxNew']}\r\nRetain: ${hCategoryOverride['offeringsMinRetain']} - ${hCategoryOverride['offeringsMaxRetain']}`;
				}
				return `New: ${tag['offeringsMinNew']} - ${tag['offeringsMaxNew']}\r\nRetain: ${tag['offeringsMinRetain']} - ${tag['offeringsMaxRetain']}`;
			}
			return '';
		},
		isNodeOverridden(tag) {
			if (tag.type === 'ProductOfferingHierarchicalCategory') {
				const hCategoryOverride = this.computedHCategoryOverrideDetails?.find((el) => {
					return el.hierarchicalCategoryId === tag.id;
				});
				if (hCategoryOverride) {
					return this.$t('app.label.OVERRIDDEN');
				}
			}
			return '';
		},
		generateEdgeName(tag) {
			if (tag.type === 'O2O' || tag.type === 'O2C') {
				return `${tag.type}\r\n${tag['min']}/${tag['max']}/${tag['default']}`;
			}
			if (tag.type === 'ProdOfferingRelationOverride') {
				return `Relation Override\r\n${tag['min']}/${tag['max']}/${tag['default']}`;
			}
			return tag.type;
		},
		findGraphDataItemByCid(cid) {
			return this.graphData.nodes.find((el) => {
				return el.cid === cid;
			});
		},
		checkGraphDataItemHasChildren(id, edges) {
			let result = false;
			if (edges && edges.length > 0) {
				edges.forEach((el) => {
					if (el.from === id) {
						result = true;
					}
				});
			}
			return result;
		},
		setGraphDataItemCollapsed(cid, collapsed) {
			this.graphData.nodes.forEach((el) => {
				if (el.cid === cid) {
					el.collapsed = collapsed;
				}
			});
		},
		dispatchMenuItemCommand(menuItem, graphComponent) {},
		encodeXml(s) {
			if (s)
				return s
					.replace(/&/g, '&amp;')
					.replace(/"/g, '&quot;')
					.replace(/'/g, '&apos;')
					.replace(/</g, '&lt;')
					.replace(/>/g, '&gt;')
					.replace(/\t/g, '&#x9;')
					.replace(/\n/g, '&#xA;')
					.replace(/\r/g, '&#xD;');
			else return s;
		},
		renderNode(node) {
			const width = 260;

			const label = this.encodeXml(node.data('name'));
			const labelType = startCase(node.data('localizedType'));
			const overriddenLabel = this.isNodeOverridden(node.data());
			const labelAppend = this.encodeXml(this.generateNodeName(node.data()));
			const backgroundColor = this.makeBackgroundColor(node.data());
			const height = overriddenLabel ? 75 : 60;

			const svgRaw = `
<rect fill="${backgroundColor}" x="0" y="0" width="${width}" height="${height}"></rect>
<g>
	<text transform="translate(10 20)" font-family="Noto Sans, sans-serif" font-weight="200" style="font-size: 0.9rem; fill:#000;">${label}</text>
	<text transform="translate(10 35)" font-family="Noto Sans, sans-serif" font-weight="100" style="font-size: 0.75rem; fill:#000;">${labelType}</text>
	<text transform="translate(10 50)" font-family="Noto Sans, sans-serif" font-weight="100" style="font-size: 0.75rem; fill:#000;">${labelAppend}</text>
	<text transform="translate(10 65)" font-family="Noto Sans, sans-serif" font-weight="100" style="font-size: 0.75rem; fill:red;">${overriddenLabel}</text>
</g>

`;
			const svg = this.makeSvg(svgRaw, width, height);
			const svgEncoded = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.outerHTML);
			return {
				svg: svgEncoded,
				width,
				height,
			};
		},
		makeSvg(svgStr, width = 100, height = 100) {
			const parser = new DOMParser();
			let svgText = `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE svg><svg xmlns='http://www.w3.org/2000/svg' version='1.1' width='${width}' height='${height}'>${svgStr}</svg>`;
			return parser.parseFromString(svgText, 'text/xml').documentElement;
		},
		makeBackgroundColor(data) {
			switch (data.type) {
				case 'ProductOffering':
					if (data.id === this.entityId) return '#64B5F6';
					return '#90CAF9';
				case 'ProductCatalog':
					return '#80CBC4';
				case 'ProductOfferingTemplate':
					if (data.id === this.entityId) return '#9FA8DA';
					return '#C5CAE9';
				default:
					return '#FFB74D';
			}
		},
		getDistWeight(sX, sY, tX, tY, PointX, PointY) {
			let W, D;

			D =
				(PointY - sY + ((sX - PointX) * (sY - tY)) / (sX - tX)) /
				Math.sqrt(1 + Math.pow((sY - tY) / (sX - tX), 2));
			W = Math.sqrt(Math.pow(PointY - sY, 2) + Math.pow(PointX - sX, 2) - Math.pow(D, 2));

			let distAB = Math.sqrt(Math.pow(tX - sX, 2) + Math.pow(tY - sY, 2));
			W = W / distAB;

			//check whether the point (PointX, PointY) is on right or left of the line src to tgt. for instance : a point C(X, Y) and line (AB).  d=(xB-xA)(yC-yA)-(yB-yA)(xC-xA). if d>0, then C is on left of the line. if d<0, it is on right. if d=0, it is on the line.
			let delta1 = (tX - sX) * (PointY - sY) - (tY - sY) * (PointX - sX);
			switch (true) {
				case delta1 >= 0:
					delta1 = 1;
					break;
				case delta1 < 0:
					delta1 = -1;
					break;
			}
			//check whether the point (PointX, PointY) is "behind" the line src to tgt
			let delta2 = (tX - sX) * (PointX - sX) + (tY - sY) * (PointY - sY);
			switch (true) {
				case delta2 >= 0:
					delta2 = 1;
					break;
				case delta2 < 0:
					delta2 = -1;
					break;
			}

			D = Math.abs(D) * delta1; //ensure that sign of D is same as sign of delta1. Hence we need to take absolute value of D and multiply by delta1
			W = W * delta2;

			return {
				ResultDistance: D,
				ResultWeight: W,
			};
		},
		saveGraph() {
			saveAs(this.$options.cy.png({ full: true }), 'graph.png');
		},
		handleEnableEditing() {
			this.editingEnabled = true;
			this.$emit('edit');
		},
	},
};
</script>

<style scoped>
>>> .collapsed-child {
	opacity: 1 !important;
}
</style>
