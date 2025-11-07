import Vue from 'vue';
import { PIM_SECURITY_API } from '../../../plugins/axios';

const resource = 'configurationPermissions';

export default {
	getAll() {
		//TODO : remove hard code
		return new Promise((resolve, reject) => {
			const workDone = JSON.parse(
				'[{"id":"5f8bb06d-52f5-4639-b395-189345f9f103","role":"ROLE_PIM-ADMIN","action":"manage","subject":"all","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"bb9899f6-1c22-4448-95b6-aab9c449c4df","role":"ROLE_PIM-USER","action":"read","subject":"all","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"cc71354f-9bf2-4132-9966-134401b1bb69","role":"ROLE_PIM-USER","action":"read","subject":"BillingSpecification","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"eeb25784-49b0-4de6-a06f-8904374031fa","role":"ROLE_PIM-USER","action":"read","subject":"Branch","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"47c9a90d-8a1e-48e8-9900-37cc7e1ea9bf","role":"ROLE_PIM-USER","action":"manage","subject":"BusinessPolicyRule","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"c92341a1-7685-462d-92e3-95c0c60395fc","role":"ROLE_PIM-USER","action":"manage","subject":"ChangeRequest","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"901ad4c2-f3dd-40c6-a10e-2b62223156cb","role":"ROLE_PIM-USER","action":"read","subject":"DefaultConfiguration","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"f088f4ae-3195-428f-82b4-5bce3fde09d8","role":"ROLE_PIM-USER","action":"read","subject":"Dictionary","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"c279cb5a-574c-4047-8486-6452313917f8","role":"ROLE_PIM-USER","action":"manage","subject":"EligibilityCondition","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"65a3dfde-0c13-4ba7-a852-9602ee8706fa","role":"ROLE_PIM-USER","action":"read","subject":"EligibilityCriterion","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"d62c6c1a-f8b3-46f0-9598-8c069706767f","role":"ROLE_PIM-USER","action":"read","subject":"Environment","type":"ConfigurationPermissions","inverted":true,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"d40b6e07-cc10-4615-aa86-9d387e7191cf","role":"ROLE_PIM-USER","action":"read","subject":"ExternalRatingPlan","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"ff9d7dc4-993f-400f-93f9-ef6db417cd92","role":"ROLE_PIM-USER","action":"read","subject":"LegalProductType","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"062e54ec-4027-49b5-86a7-b43e4b4b415e","role":"ROLE_PIM-USER","action":"read","subject":"LoaderConfiguration","type":"ConfigurationPermissions","inverted":true,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"f6d52b6b-26c5-4f6d-aea7-6ebe4ebc129d","role":"ROLE_PIM-USER","action":"read","subject":"LocalizationConfiguration","type":"ConfigurationPermissions","inverted":true,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"9c163c2f-1a25-4718-b9f9-aba9d861b4f9","role":"ROLE_PIM-USER","action":"read","subject":"PriceDictionary","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"d37e5102-6627-42a6-8180-2c52ea86438a","role":"ROLE_PIM-USER","action":"manage","subject":"ProductCatalog","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"b4069b7f-31a1-4258-a212-69052752aca3","role":"ROLE_PIM-USER","action":"manage","subject":"ProductOffering","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"caf66c23-c85c-4bb6-9037-97d5e64542c9","role":"ROLE_PIM-USER","action":"read","subject":"ProductOfferingTemplate","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"e082f365-bcea-4cb9-a600-a1ebeff926da","role":"ROLE_PIM-USER","action":"read","subject":"ProductSpecification","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"83d42460-3cc2-4967-9003-bf6e25a6865f","role":"ROLE_PIM-USER","action":"manage","subject":"Tag","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"c2b771c1-e56b-4562-b61d-98b8587a8c2e","role":"ROLE_PIM-USER","action":"read","subject":"UIConfiguration","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:08:56.969064Z"},{"id":"e7aa5511-87e7-4ebc-9210-5cb36e6f13d4","role":"ROLE_PIM-VIEW","action":"read","subject":"all","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:09:01.523174Z"},{"id":"72f775f3-e9e6-4932-8d3a-b13902d63c3d","role":"ROLE_PIM-USER","action":"show","subject":"all","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:09:12.386669Z"},{"id":"a3ea0754-684e-4835-9f0d-ceaaf1544ebe","role":"ROLE_PIM-VIEW","action":"show","subject":"all","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:09:12.386669Z"},{"id":"4a24054f-d6f6-44f7-8b3d-bc39bb10559d","role":"ROLE_PIM-ADMIN","action":"manage","subject":"BranchCrOwnerBypass","type":"ConfigurationPermissions","inverted":false,"createdTimestamp":"2021-12-02T15:10:34.677306Z"}]'
			);
			const response = { data: workDone };
			resolve(response);
		});
	},
	getMaster() {
		return this.getAll();
	},
	getByChangeRequestId() {
		return this.getAll();
	},
	getByBranchId() {
		return this.getAll();
	},
	getMergedByBranchId() {
		return this.getAll();
	},
	getMergedByCRId() {
		return this.getAll();
	},
	getReferenceList() {
		return this.getAll();
	},
	getEntireReferenceList() {
		return this.getAll();
	},
	create(payload) {
		let promise = Vue.axios.post(`${PIM_SECURITY_API}/${resource}`, payload);
		return promise;
	},
	update(id, payload) {
		if (payload['createdTimestamp'] != null) delete payload['createdTimestamp'];
		if (payload['uniqueId'] != null) delete payload['uniqueId'];
		let promise = Vue.axios.patch(`${PIM_SECURITY_API}/${resource}/${id}`, payload);
		return promise;
	},
	delete(id) {
		let promise = Vue.axios.delete(`${PIM_SECURITY_API}/${resource}/${id}`);
		return promise;
	},
};
