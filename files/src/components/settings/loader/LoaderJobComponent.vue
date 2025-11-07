<template>
	<entity-list
		ref="list"
		entity-table-config-name="headersLoaderJobs"
		entity-repository-name="repoLoaderJobRepository"
		sorted-by="insertDate"
		:sorted-desc="false"
		hide-creation-button
		non-version-actions
		disable-search
		:card-wrapper="false"
		item-no-edit
		item-no-create
		item-no-delete
		:pre-filter-query="computedPreFilter"
	>
		<template v-slot:tableHeaderActionsPrepend>
			<tooltip-button-wrapper :message="$t('app.label.SWITCH_AUTO_REFRESH')">
				<entity-data-table-search-chip
					:icon="globalIcons.autoRefresh"
					:active="refreshToggle"
					@click="refreshToggle = !refreshToggle"
				/>
			</tooltip-button-wrapper>
		</template>
		<template v-slot:customTableCol="{ entity, customHeader }">
			<template v-if="customHeader.value === 'downloadAction'">
				<v-btn v-if="isDownloadable(entity)" small icon @click="downloadJobResult(entity)">
					<v-icon>{{ globalIcons.actions.save }}</v-icon>
				</v-btn>
			</template>
		</template>
	</entity-list>
</template>
<script>
import { RepositoryFactory } from '../../../utils/repository/RepositoryFactory';
import { EventBus } from '../../../plugins/event-bus';
import { saveAs } from 'file-saver';
import EntityList from '@/components/commons/EntityList';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';

export default {
	name: 'LoaderJobComponent',
	components: {
		EntityDataTableSearchChip,
		TooltipButtonWrapper,
		EntityList,
		//		EntityDataTable,
	},
	props: {
		excludeLoaderType: {
			type: Array,
			default: () => [],
		},
		includeLoaderType: {
			type: Array,
			default: () => [],
		},
	},
	data: () => ({
		loaderJobs: [],
		timer: 0,
		refreshToggle: true,
		loading: false,
	}),
	computed: {
		computedPreFilter() {
			if (this.excludeLoaderType && this.excludeLoaderType.length) {
				return `loaderType=out=(${[...this.excludeLoaderType]})`;
			} else if (this.includeLoaderType && this.includeLoaderType.length) {
				return `loaderType=in=(${[...this.includeLoaderType]})`;
			}
			return '';
		},
	},
	watch: {
		refreshToggle: {
			handler(newValue) {
				if (newValue) {
					this.timer = setInterval(this.fetchLoaderJobs, 5000);
				} else {
					clearInterval(this.timer);
				}
			},
			deep: true,
			immediate: false,
		},
	},
	created() {
		this.fetchLoaderJobs();
	},
	beforeDestroy() {
		clearInterval(this.timer);
	},
	deactivated() {
		clearInterval(this.timer);
	},
	activated() {
		if (this.refreshToggle) this.timer = setInterval(this.fetchLoaderJobs, 5000);
	},
	methods: {
		isDownloadable(entity) {
			if (entity.jobType === 'Import') {
				/*				if (
					entity.loaderType === 'ProductOffering' &&
					entity.status === 'Error' &&
					!entity.resultMessage
				)
					return true;
				if (entity.loaderType === 'PriceKey' && entity.status === 'Error' && !entity.resultMessage)
					return true;*/
				return (
					(entity.status === 'Error' && !entity.resultMessage) ||
					(entity.status === 'Error' && entity.resultCode === 422)
				);
			}
			if (entity.jobType === 'Export') {
				if (
					entity.status === 'Completed' ||
					(entity.status === 'Error' && entity.resultCode === 422)
				)
					return true;
				return false;
			}
			return true; // default
		},

		fetchLoaderJobs() {
			this.$refs?.list?.fetch();
		},
		downloadJobResult(entity) {
			let contentType;

			contentType =
				entity.loaderType === 'Backup' || entity.loaderType === 'ProductOfferingPromoView'
					? 'application/json'
					: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
			RepositoryFactory.get('repoLoaderJobRepository')
				.getJobResult(entity.id)
				.then((response) => {
					let blob = new Blob([response.data], {
						type: contentType,
					});
					saveAs(blob, this.generateFileName(entity));
				})
				.catch((error) => {
					if (error.response && error.response.status === 422 && error.response.data) {
						let blob = new Blob([error.response.data], {
							type: contentType,
						});
						saveAs(blob);
						EventBus.$emit(
							'global-error',
							'Error: The received file cannot be parsed correctly, refer to an error column in the attached file'
						);
					} else {
						EventBus.$emit('global-error', error);
					}
				});
		},
		generateFileName(entity) {
			let fileName;
			fileName = `download_${entity.jobType}_${entity.loaderType}_${this.$moment(new Date()).format(
				'DD_MM_YYYY'
			)}`;
			if (entity.loaderType === 'Backup' || entity.loaderType === 'ProductOfferingPromoView') {
				fileName = fileName + '.json';
			} else {
				fileName = fileName + '.xlsx';
			}
			return fileName;
		},
	},
};
</script>
