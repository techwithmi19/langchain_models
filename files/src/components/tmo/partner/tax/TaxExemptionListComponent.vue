<template>
	<entity-list
		permission-type="TaxExemption"
		hide-creation-button
		:auto-inject-actions="false"
		:parent-entity-id="parentEntityId"
		:entities="partnerTaxExemptionList"
	>
		<template v-slot:entityCreationButtonAppend>
			<entity-secure-button
				text
				color="primary"
				icon-size="16"
				:label="$t('app.buttonNames.tmo.TAX_EXEMPTION_TEMPLATE')"
				:loading="currentDownload === 'TAX_EXEMPTION_TEMPLATE'"
				:content-class="'hyperlink-btn'"
				:icon-embedded="globalIcons.actions.download"
				:icon-tooltip-text="$t('app.tooltip.taxExemption.taxExemptionTemplateFile')"
				@click="handleFileDownload('TAX_EXEMPTION_TEMPLATE')"
			/>
			<entity-secure-button
				text
				color="primary"
				icon-size="16"
				:label="$t('app.buttonNames.tmo.TAX_EXEMPTION_SAMPLE')"
				:loading="currentDownload === 'TAX_EXEMPTION_SAMPLE'"
				:content-class="'hyperlink-btn'"
				:icon-embedded="globalIcons.actions.download"
				:icon-tooltip-text="$t('app.tooltip.taxExemption.taxExemptionSampleFile')"
				@click="handleFileDownload('TAX_EXEMPTION_SAMPLE')"
			/>
		</template>
	</entity-list>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import moment from 'moment/moment';
export default {
	name: 'TaxExemptionListComponent',
	components: { EntitySecureButton, EntityList },
	props: {
		parentEntityId: {
			type: String,
		},
	},
	data() {
		return {
			currentDownload: null,
			partnerTaxExemptionList: [],
		};
	},
	created() {
		this.getTaxExemptionValues();
	},
	methods: {
		async getTaxExemptionValues() {
			RepositoryFactory.get('repoPartnerTaxExemption')
				.getTableInformation(this.parentEntityId)
				.then(({ data: tableData }) => {
					this.partnerTaxExemptionList = tableData.map((record) => {
						return {
							...record,
							taxAuthRBM: record.taxAuthRBMDesc
								? `${record.taxAuthRBM} (${record.taxAuthRBMDesc})`
								: record.taxAuthRBM,
							taxAuthVertex: record.taxAuthVertexDesc
								? `${record.taxAuthVertex} (${record.taxAuthVertexDesc})`
								: record.taxAuthVertex,
							taxType: record.taxTypeDesc
								? `${record.taxType} (${record.taxTypeDesc})`
								: record.taxType,
						};
					});
				});
		},
		handleFileDownload(name) {
			this.currentDownload = name;
			let filename = name;
			RepositoryFactory.get('repoAttachment')
				.downloadTaxTemplate(name)
				.then((response) => {
					const disposition = response.headers['content-disposition'];
					const date = moment(response.headers?.['date']).format('MM-DD-YYYY');
					if (disposition && disposition.indexOf('attachment') !== -1) {
						const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
						const matches = filenameRegex.exec(disposition);
						if (matches !== null && matches[1]) {
							filename = matches[1].replace(/['"]/g, '');
						}
					}
					filename = `${filename?.split('.')?.[0]} ${date}.${filename?.split('.')?.[1]}`;
					const url = window.URL.createObjectURL(
						new Blob([response.data], {
							type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
						})
					);
					const link = document.createElement('a');
					link.href = url;
					link.setAttribute('download', filename);
					document.body.appendChild(link);
					link.click();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.currentDownload = null;
				});
		},
	},
};
</script>

<style scoped></style>
