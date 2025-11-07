<template>
	<div class="body-2 font-weight-bold">
		<v-chip v-if="changeRequestStatus" :class="changeRequestStatus.class" small label dark>
			{{ changeRequestStatus.message }}
		</v-chip>
		<v-chip v-if="branchStatus" :class="branchStatus.class" small label dark>
			{{ branchStatus.message }}
		</v-chip>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import startCase from 'lodash-es/startCase';

export default {
	name: 'VersioningBranchChangeRequestStatus',
	props: {
		changeRequestId: {
			type: String,
		},
		branchId: {
			type: String,
		},
		branch: {
			type: Object,
		},
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
			getBranchById: 'getBranchById',
		}),
		changeRequestStatus() {
			if (!this.changeRequestId) return null;
			let cr = this.getChangeRequestById(this.changeRequestId);
			switch (cr.branch.status) {
				case 'Open':
					return {
						message: 'Open',
						class: '',
					};
				case 'Developed':
					return {
						message: 'Developed',
						class: '',
					};
				case 'Rejected':
					return {
						message: 'Rejected',
						class: '',
					};
				default:
					return {
						message: startCase(cr.status),
						class: '',
					};
			}
		},
		branchStatus() {
			if (!this.branchId && !this.branch) return null;
			let branch = this.branch ? this.branch : this.getBranchById(this.branchId);
			switch (branch.status) {
				case 'Active':
					return {
						message: 'Active',
						class: 'green darken-2',
					};
				case 'Open':
					return {
						message: 'Open',
						class: 'blue-grey darken-1',
					};
				case 'InDevelopment':
					return {
						message: 'In Development',
						class: 'blue darken-2',
					};
				case 'Rejected':
					return {
						message: 'Rejected',
						class: '',
					};
				default:
					return {
						message: startCase(branch.status),
						class: '',
					};
			}
		},
	},
};
</script>

<style scoped></style>
