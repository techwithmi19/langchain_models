<template>
	<div v-frag>
		<div class="d-flex flex-row align-center">
			<v-btn icon class="pr-1" @click="$options.cy.fit()">
				<v-icon>
					{{ globalIcons.actions.fit }}
				</v-icon>
			</v-btn>
			<v-btn icon class="px-1" @click="fetch">
				<v-icon>
					{{ globalIcons.actions.refresh }}
				</v-icon>
			</v-btn>
		</div>
		<div id="cy" style="height: 800px"></div>

		<entity-dialog v-model="edgeDialog" @close="edgeDialog = false">
			<entity-form
				v-if="edgePayload && edgeDialog"
				details-fields-name="formBranchStatusTransition"
				:default-values="edgePayload"
				action-override="create"
				entity-repository-name="repoBranchStatusTransition"
				@entityCreated="handleBranchStatusTransitionCreated"
				@actionDiscardCreateEditEntity="actionDiscardCreateEdge"
			/>
		</entity-dialog>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import cytoscape from 'cytoscape';
import edgehandles from 'cytoscape-edgehandles';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'BranchStatusGraphComponent',
	components: { EntityForm, EntityDialog },
	cy: null,
	cyLayout: {
		name: 'circle',
		animate: true,
	},
	data() {
		return {
			nodes: [],
			edges: [],
			dataLoaded: false,
			loading: false,
			edgeDialog: false,
			edgePayload: null,
		};
	},
	created() {
		cytoscape.use(edgehandles);

		EventBus.$on('refreshBranchStatusGraph', (event) => {
			this.fetch();
		});
	},
	mounted() {
		this.initGraph();
		this.fetch();
	},
	methods: {
		fetch() {
			this.dataLoaded = false;
			this.loading = true;
			this.edges = cloneDeep([]);
			this.nodes = cloneDeep([]);

			RepositoryFactory.get('repoBranchStatus')
				.getAll()
				.then((nodesResponse) => {
					for (let node of nodesResponse.data) {
						this.nodes.push({
							group: 'nodes',
							data: {
								...node,
								id: node.name,
							},
						});
					}

					RepositoryFactory.get('repoBranchStatusTransition')
						.getAll()
						.then((edgesResponse) => {
							for (let edge of edgesResponse.data) {
								this.edges.push({
									group: 'edges',
									data: {
										...edge,
										source: edge.fromStatus,
										target: edge.toStatus,
									},
								});
							}
							this.dataLoaded = true;
							this.renderGraph();
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						})
						.finally((_) => {
							this.loading = false;
						});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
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
				style: [
					{
						selector: 'node',
						style: {
							label: (node) => {
								return node.data('id');
							},
							shape: 'round-rectangle',
							width: 260,
							height: 60,
							'text-halign': 'center',
							'text-valign': 'center',
							'background-color': '#ACDAFA',
							'font-size': 24,
						},
					},
					{
						selector: 'node:selected',
						style: {
							'background-color': '#0068FF',
							color: 'white',
						},
					},
					{
						selector: 'edge',
						style: {
							width: 1,
							'line-color': (edge) => {
								if (!edge.data('isActive')) {
									return '#FF5260';
								}
								return '#353C4E';
							},
							'curve-style': 'bezier',
							'target-arrow-shape': 'triangle',
							'target-arrow-color': (edge) => {
								if (!edge.data('isActive')) {
									return '#FF5260';
								}
								return '#353C4E';
							},
						},
					},
					{
						selector: 'edge.highlightOutgoing',
						style: {
							'line-color': '#FFB02E',
							'target-arrow-color': '#FFB02E',
							width: 5,
						},
					},
					{
						selector: 'edge.highlightIncoming',
						style: {
							'line-color': '#0068FF',
							'target-arrow-color': '#0068FF',
							width: 5,
						},
					},
					{
						selector: '.eh-handle',
						style: {
							'background-color': '#FF5260',
							width: 20,
							height: 20,
							shape: 'ellipse',
							'overlay-opacity': 0,
							'border-width': 12,
							'border-opacity': 0,
							label: '',
						},
					},
					{
						selector: '.eh-hover',
						style: {
							'background-color': '#FF5260',
						},
					},
				],
			});

			this.$options.cy.on('tapselect', 'node', (event) => {
				this.$options.cy.edges().removeClass('highlightOutgoing');
				this.$options.cy.edges().removeClass('highlightIncoming');

				event.target.outgoers().forEach((el) => {
					el.addClass('highlightOutgoing');
				});

				event.target.incomers().forEach((el) => {
					el.addClass('highlightIncoming');
				});
			});

			this.$options.cy.on('tapunselect', null, (event) => {
				this.$options.cy.edges().removeClass('highlightOutgoing');
				this.$options.cy.edges().removeClass('highlightIncoming');
			});

			this.$options.cy.edgehandles({
				preview: false,
				snap: true,
				handlePosition: function (node) {
					return 'right top';
				},
			});

			this.$options.cy.on('ehcomplete', (event, sourceNode, targetNode, addedEles) => {
				this.edgePayload = {
					fromStatus: sourceNode.data('name'),
					toStatus: targetNode.data('name'),
				};
				this.edgeDialog = true;
			});
		},
		renderGraph() {
			this.$options.cy.elements().remove(); // If we remove this line the graph will collect the data
			this.$options.cy.add([...this.nodes, ...this.edges]);
			this.$options.cy.layout(this.$options.cyLayout).run();
		},
		handleBranchStatusTransitionCreated() {
			this.edgeDialog = null;
			this.edgePayload = cloneDeep(null);
			EventBus.$emit('refreshEntityList', 'BranchStatusTransition');
		},
		actionDiscardCreateEdge() {
			this.edgeDialog = false;
			this.edgePayload = cloneDeep(null);
			this.renderGraph();
		},
	},
};
</script>

<style scoped></style>
