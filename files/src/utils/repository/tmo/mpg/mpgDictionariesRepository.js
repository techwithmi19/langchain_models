import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class MpgDictionariesRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries' });
	}

	getDictionaryValues(dictionaryName) {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}/custom/${dictionaryName}`);
	}

	getInvoiceTypes(dictionaryName) {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}/${dictionaryName}`);
	}

	getAssociatedPartnersValues(billDateId, mpgId, effectiveDate, isCisco, isModify) {
		let param = { billDateId, mpgId, isCisco };
		if (isModify) {
			param = { billDateId, mpgId, effectiveDate, isCisco };
		}
		return Vue.axios.get(`${WIZARD_API}/${this.resource}/associated-partners`, {
			params: param,
		});
	}

	getQrTypesByPartnerCategoryId(partnerCategoryId, partnerId, qrType) {
		let query = `partnerCategoryId==${partnerCategoryId};qrEligibilityType==${qrType}`;
		if (partnerId) {
			query = `partnerCategoryId==${partnerCategoryId};partnerId==${partnerId};qrEligibilityType==${qrType}`;
		}
		return Vue.axios.get(`${WIZARD_API}/mpg/primary-partner-qr-types?&filter=(${query})`);
	}

	getQrTypesByAssociatedPartnerId(associatedPartnerIds) {
		return Vue.axios.get(
			`${WIZARD_API}/mpg/associated-partner-qr-types?&filter=(associatedPartnerId==${associatedPartnerIds})`
		);
	}

	getPricePlanByPartnerId(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/plans/plan-names/${partnerId}`);
	}

	getDisclaimer(effectiveDate, chargeShortFallTo, chargeToInvoice, showInvoiceProgress, isCisco) {
		return Vue.axios.get(`${WIZARD_API}/mpg/disclaimer`, {
			params: { effectiveDate, chargeShortFallTo, chargeToInvoice, showInvoiceProgress, isCisco },
		});
	}
}

export default new MpgDictionariesRepository();
