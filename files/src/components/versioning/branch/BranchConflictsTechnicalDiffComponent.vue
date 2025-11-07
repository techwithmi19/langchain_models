<template>
	<v-container fluid>
		<v-row v-if="conflict">
			<v-col>
				<div>{{ `Master Version: ${conflict['masterEntity']['version']}` }}</div>
				<div>{{ `Branch Version: ${conflict['branchEntity']['version']}` }}</div>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<vue-perfect-scrollbar class="py-3">
					<div id="visualDiff" ref="visualDiff" class="diff-style"></div>
				</vue-perfect-scrollbar>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import { diff, formatters } from 'jsondiffpatch';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'BranchConflictsTechnicalDiffComponent',
	components: {
		VuePerfectScrollbar,
	},
	props: {
		conflict: {
			type: Object,
		},
	},
	data() {
		return {
			masterEntityFull: null,
			branchEntityFull: null,
			diffForVisual: null,
		};
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			let type = this.conflict['masterEntity']['type'];

			if (type) {
				let repo = TypeMetaFactory.getRepoName(type);

				if (repo) {
					RepositoryFactory.get(repo)
						.getWithOpts({
							id: this.conflict['masterEntity']['id'],
							master: false,
						})
						.then((response) => {
							this.masterEntityFull = response.data.find(
								(el) =>
									el.version === this.conflict['masterEntity']['version'] &&
									el.changeRequestId === this.conflict['masterEntity']['changeRequestId']
							);
							this.branchEntityFull = response.data.find(
								(el) =>
									el.version === this.conflict['branchEntity']['version'] &&
									el.changeRequestId === this.conflict['branchEntity']['changeRequestId']
							);

							this.makeDiff(this.masterEntityFull, this.branchEntityFull);
						});
				}
			}
		},
		makeDiff(masterEntity, branchEntity) {
			this.diffForVisual = diff(masterEntity, branchEntity);
			this.$nextTick((_) => {
				this.$refs.visualDiff.innerHTML = formatters.html.format(this.diffForVisual, masterEntity);
			});
		},
	},
};
</script>

<style scoped></style>
