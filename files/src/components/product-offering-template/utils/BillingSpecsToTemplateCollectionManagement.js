import store from '@/store/store';
import enums from '@/utils/mixins/enums/enums-configuration';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';

const ONE_TIME_CHARGE_TYPE = enums.data().enums.PRODUCT_TYPE.ONE_TIME_CHARGE;
const SUBSCRIPTION = enums.data().enums.BILLING_SPECIFICATION_PRODUCT_TYPE.SUBSCRIPTION;

export const BillingSpecsToTemplateCollectionManagement = {
	getBillingSpecs(billingSpecLink, isSaleTypeTemplate, isOneTimeCharge, isTLO) {
		let billingSpecs = StoreReferenceList.methods.getStoreReferenceList(
			'billingProductSpecifications',
			store.getters['versioning/getSelectedChangeRequest']
		);
		if (isSaleTypeTemplate && !billingSpecLink?.tangibleProductSaleTypeId) {
			return [];
		} else if (!isSaleTypeTemplate) {
			if (isOneTimeCharge) {
				billingSpecs = billingSpecs.filter((el) => el.billingProductType === ONE_TIME_CHARGE_TYPE);
			}
			if (!isTLO) {
				billingSpecs = billingSpecs.filter((el) => el.billingProductType !== SUBSCRIPTION);
			}
			billingSpecs = billingSpecs.filter((el) => !el.isInstallmentBillingSpecification);
			return billingSpecs;
		}
		let result = billingSpecs;
		let saleTypeProduct = store.getters['catalog/getStoreReferenceValue'](
			'TangibleProductSaleType',
			billingSpecLink.tangibleProductSaleTypeId
		)?.productType;
		return result.filter(
			(spec) =>
				spec.billingProductType === saleTypeProduct && !spec.isInstallmentBillingSpecification
		);
	},
	isSaleTypeTemplate(template) {
		return !!template?.isProductWithSaleType;
	},
	isOneTimeCharge(template) {
		return !!template?.isOneTimeOffering;
	},
};
