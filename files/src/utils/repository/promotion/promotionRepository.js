import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

class PromotionRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom' });
	}
	listPromotions(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/promotions`);
	}
	getPromotionById(partnerId, id) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/promotion/${id}`);
	}
	getMatchTypes() {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom/promotion-match-type`);
	}

	getEligibilityAttributes() {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom/promotion-eligibility-rule-attribute`);
	}

	getChargeTypes() {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom/promotion-charge-type`);
	}

	getChargeTypeAttributes() {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom/promotion-attribute-all`);
	}

	getAttributesByChargeType(id) {
		return Vue.axios.get(
			`${WIZARD_API}/dictionaries/custom-entities/promotion-attribute-by-charge-type/${id}`
		);
	}

	getCostBand() {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom/promotion-cost-band`);
	}

	getCostBandList(eventTypeId) {
		return Vue.axios.get(
			`${WIZARD_API}/dictionaries/custom-entities/promotion-cost-band-by-event-typeid/${eventTypeId}`
		);
	}

	getEventClass() {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom/promotion-event-class`);
	}

	getEventClassList(eventTypeId) {
		return Vue.axios.get(
			`${WIZARD_API}/dictionaries/custom-entities/promotion-event-class-by-event-typeid/${eventTypeId}`
		);
	}

	getOverage() {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom/promotion-overage-subtype`);
	}

	getProduct(raTarrifId) {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom-entities/promotion-ppa/${raTarrifId}`);
	}
}

export default new PromotionRepository();
