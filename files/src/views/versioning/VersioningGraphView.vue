<template>
	<v-card elevation="1" class="pa-3">
		<div id="graph"></div>
	</v-card>
</template>

<script>
import { createGitgraph, templateExtend, TemplateName } from '@gitgraph/js';
import { mapGetters } from 'vuex';
import filter from 'lodash-es/filter';
import { createG } from '@gitgraph/js/lib/svg-elements';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'VersioningGraphView',
	data() {
		return {
			graph: null,
			master: null,
			masterRevisions: [],
		};
	},
	computed: {
		...mapGetters('versioning', {
			getBranchById: 'getBranchById',
			getBranches: 'getBranches',
			getChangeRequestsByBranchId: 'getChangeRequestsByBranchId',
		}),
		getMasterRevisions() {
			return this.masterRevisions;
		},
	},
	mounted() {
		const template = templateExtend(TemplateName.Metro, {
			arrow: {
				size: 0,
				offset: 0,
			},
			branch: {
				lineWidth: 4,
			},
			colors: [
				'#009688',
				'#4CAF50',
				'#03A9F4',
				'#9C27B0',
				'#607D8B',
				'#E91E63',
				'#00BCD4',
				'#3F51B5',
				'#2196F3',
				'#795548',
				'#673AB7',
			],
			commit: {
				message: {
					displayAuthor: false,
					displayHash: false,
				},
			},
		});
		const graphContainer = document.getElementById('graph');
		this.graph = createGitgraph(graphContainer, {
			template: template,
		});

		this.fetch();
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoMasterRevision')
				.list({})
				.then((response) => {
					if (response.data?.length > 0) {
						this.masterRevisions = response.data;
					}

					this.fillInMasterRevisions();
				});
		},
		async fillInMasterRevisions() {
			this.master = this.graph.branch('master');
			let renderMessageChangeRequest = function (commit) {
				let svg = document.createElementNS('http://www.w3.org/2000/svg', 'g');

				let link = document.createElementNS('http://www.w3.org/2000/svg', 'a');
				link.setAttribute('href', `#/versioning/change-request/${commit.hash}`);

				let prefixText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				prefixText.setAttribute('class', 'body-1');
				prefixText.textContent = 'Change Request:';

				let text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				text.setAttribute('fill', 'blue');
				text.setAttribute('class', 'body-1 text-decoration-underline');
				text.setAttribute('x', '130');
				text.textContent = `${commit.subject}`;

				link.appendChild(text);
				svg.appendChild(prefixText);
				svg.appendChild(link);

				return createG({
					translate: { x: 0, y: 20 },
					children: [svg],
				});
			};

			let renderMessageMaster = function (commit) {
				let svg = document.createElementNS('http://www.w3.org/2000/svg', 'g');

				let link = document.createElementNS('http://www.w3.org/2000/svg', 'a');
				link.setAttribute('href', `#/versioning/branch/${commit.body}`);

				let prefixText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				prefixText.setAttribute('class', 'body-1');
				prefixText.textContent = 'Generate by Branch:';

				let text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				text.setAttribute('fill', 'blue');
				text.setAttribute('class', 'body-1 text-decoration-underline');
				text.setAttribute('x', '154');
				text.textContent = `${commit.subject}`;

				link.appendChild(text);
				svg.appendChild(prefixText);
				svg.appendChild(link);

				return createG({
					translate: { x: 0, y: 20 },
					children: [svg],
				});
			};

			let renderBranchLabel = function (branch) {
				let branchParsed = JSON.parse(branch.name);
				let svg = document.createElementNS('http://www.w3.org/2000/svg', 'g');

				let prefixText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				prefixText.setAttribute('fill', branch.computedColor);
				prefixText.setAttribute('class', 'branch-label-text');
				prefixText.textContent = `Branch: `;

				let link = document.createElementNS('http://www.w3.org/2000/svg', 'a');
				link.setAttribute('href', `#/versioning/branch/${branchParsed.id}`);

				let text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
				text.setAttribute('fill', branch.computedColor);
				text.setAttribute('class', 'branch-label-text-link');
				text.setAttribute('x', '65');
				text.textContent = `${branchParsed.name}`;

				if (branchParsed.hasConflicts) {
					text.setAttribute('y', '-15');
					prefixText.setAttribute('y', '-15');

					let conflictsText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
					conflictsText.setAttribute('fill', 'red');
					conflictsText.setAttribute('class', 'branch-label-text');
					conflictsText.setAttribute('y', '10');
					conflictsText.textContent = `Conflicts`;
					svg.appendChild(conflictsText);
				}

				link.appendChild(text);
				svg.appendChild(prefixText);
				svg.appendChild(link);

				return createG({
					translate: { x: 0, y: 20 },
					children: [svg],
				});
			};

			let firstIdx = this.getMasterRevisions.findIndex((el) => {
				let bchs = filter(this.getBranches, ['masterRevision', el.revision]);
				return !!bchs.find((el) => !el.isActive && el.status !== 'Rejected');
			});

			for (let masterRevision of this.getMasterRevisions.slice(firstIdx)) {
				if (masterRevision.revision === 0) {
					this.master.commit({
						subject: 'Initial',
					});
				} else {
					if (masterRevision['changedByBranchId']) {
						await new Promise((resolve, reject) => {
							RepositoryFactory.get('repoBranch')
								.get(masterRevision['changedByBranchId'])
								.then((response) => {
									this.master.commit({
										subject: `${response.data[0].name}`,
										renderMessage: renderMessageMaster,
										representedObject: masterRevision,
										hash: masterRevision.id,
										body: `${masterRevision['changedByBranchId']}`,
									});

									resolve();
								})
								.catch((error) => {
									reject(error);
								});
						});
					} else {
						this.master.commit('--');
					}
				}

				this.master.tag(`${masterRevision.revision}`);

				let branches = filter(this.getBranches, ['masterRevision', masterRevision.revision]);

				if (branches && branches.length) {
					for (let branch of branches) {
						if (!branch.isActive) {
							let branchElement;
							await new Promise((resolve, reject) => {
								RepositoryFactory.get('repoRebase')
									.checkConflicts({ branchId: branch.id })
									.then((response) => {
										branchElement = this.graph.branch({
											name: JSON.stringify({
												...branch,
												hasConflicts: response.data?.hasConflicts,
											}),
											from: this.master,
											renderLabel: renderBranchLabel,
										});

										resolve();
									})
									.catch((error) => {
										reject(error);
									});
							});

							let crs = this.getChangeRequestsByBranchId(branch.id);

							if (crs) {
								if (crs.length > 0) {
									for (let cr of crs) {
										branchElement.commit({
											subject: `${cr.name}`,
											renderMessage: renderMessageChangeRequest,
											representedObject: cr,
											hash: cr.id,
										});
									}
								}
							}
						}
					}
				}
			}
		},
	},
};
</script>

<style scoped>
>>> .branch-label {
	background-color: red !important;
}

>>> .branch-label-text {
	font-size: 15px !important;
	font-weight: bold !important;
}

>>> .branch-label-text-link {
	font-size: 15px !important;
	font-weight: bold !important;
	text-decoration: underline !important;
}
</style>
