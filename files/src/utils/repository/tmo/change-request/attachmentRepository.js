import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class AttachmentRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'change-requests/attachment' });
	}
	addAttachment(changeRequestId, payload, type, crType, accNum = null) {
		let param = `validation=${type}`;
		if (crType) {
			param = `${param}&crType=${crType}`;
		}
		if (accNum) {
			param = `${param}&bAcctNum=${accNum}`;
		}
		const encodedURL = `${WIZARD_API}/change-requests/${changeRequestId}/attachment?${param}`;
		return Vue.axios.post(encodedURL, payload, {
			timeout: 0,
			headers: { 'Content-Type': 'multipart/form-data' },
			transformRequest: [],
		});
	}
	getTableInformation(fileId) {
		const encodedURL = `${WIZARD_API}/change-requests/attachment/${fileId}/tax-exemptions`;
		return Vue.axios.get(encodedURL);
	}
	downloadAttachment(attachmentId) {
		const encodedURL = `${WIZARD_API}/change-requests/attachment/${attachmentId}/download`;
		return Vue.axios.get(encodedURL, {
			responseType: 'blob',
		});
	}
	deleteAttachment(changeRequestId, attachmentId) {
		const encodedURL = `${WIZARD_API}/change-requests/${changeRequestId}/attachment/${attachmentId}`;
		return Vue.axios.delete(encodedURL);
	}
	downloadTemplate(url) {
		const encodedURL = `${WIZARD_API}/${url}`;
		return Vue.axios.get(encodedURL, {
			responseType: 'blob',
		});
	}
	downloadIrgTemplate(url, payload, name) {
		const payloadData = {
			irg: payload,
		};
		const encodedURL = `${WIZARD_API}/${url}`;
		if (name === 'UPLOAD')
			return Vue.axios.get(encodedURL, {
				responseType: 'blob',
			});
		else
			return Vue.axios.post(encodedURL, payloadData, {
				responseType: 'blob',
			});
	}
	downloadTaxTemplate(name) {
		const encodedURL = `${WIZARD_API}/change-requests/downloadTemplate?name=${name}`;
		return Vue.axios.get(encodedURL, {
			responseType: 'blob',
		});
	}
}

export default new AttachmentRepository();
