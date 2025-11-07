import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class SloPricePlanRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'plans/slo-price-plans' });
	}

	getSloPricePlan(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/slo-price-plans`);
	}

	getSloTimeline(id, validFrom, ppaId) {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}/${id}`, {
			params: { effectivedat: validFrom, ppaId },
		});
	}
	getSloNames(partnerId, limit, offset) {
		return Vue.axios.get(
			`${WIZARD_API}/partners/${partnerId}/slos?limit=${limit}&offset=${offset}&filter=(categories=in=(9164316204165528470))`
		);
	}

	getDisplayOnInvoiceAndProRate(pricingType, field) {
		return Vue.axios.get(`api/dictionaries/custom-${field}/${pricingType}?limit=10&offset=0`);
	}

	getSloPricePlanByDate(partnerId, validFrom) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/slo-price-plans`, {
			params: { effectivedat: validFrom },
		});
	}
	getPricesBySlo(partnerId, sloId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/slos/${sloId}/tlo-price-plans`);
	}
	getSloView(ratingAccountTariffNumSloId, ppaId) {
		return Vue.axios.get(`${WIZARD_API}/plans/slo-price-plans/${ratingAccountTariffNumSloId}`, {
			params: { ppaId },
		});
	}
	getGlAccountByTemplateIdAndCategory(templateId, category) {
		return Vue.axios.get(`api/dictionaries/gl-account/${templateId}?category=${category}`);
	}
}

export default new SloPricePlanRepository();
