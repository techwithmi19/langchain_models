import gql from 'graphql-tag';

export default {
	billingProductSpecificationShort: gql`
		query billingProductSpecificationShort {
			billingSpecification(all: true, filter: "deletedTimestamp==null") {
				id
				name
				type
				changeRequestId
				deletedTimestamp
				billingProductType
				isInstallmentBillingSpecification
				billingProductSpecificationCharacteristic {
					id
					name
					type
					changeRequestId
					deletedTimestamp
				}
				relatedSpecification {
					id
					name
					type
					changeRequestId
					deletedTimestamp
				}
			}
		}
	`,
	storeBase: gql`
		query StoreBase {
			legalProductType(all: true, filter: "deletedTimestamp==null") {
				id
				name
				displayName
				changeRequestId
				deletedTimestamp
				type
			}
			currency(all: true, filter: "deletedTimestamp==null") {
				id
				name
				symbol
				displayName
				changeRequestId
				deletedTimestamp
				type
			}
			revenueCode(all: true, filter: "deletedTimestamp==null") {
				id
				name
				displayName
				changeRequestId
				deletedTimestamp
				type
				taxOnly
			}
			tangibleProductSaleType(all: true, filter: "deletedTimestamp==null") {
				id
				name
				displayName
				changeRequestId
				deletedTimestamp
				type
				productType
				isWithInstallments
			}
			prodOfferingPriceList(all: true, filter: "deletedTimestamp==null") {
				id
				name
				displayName
				changeRequestId
				deletedTimestamp
				type
			}
			prodOfferingPriceSpecification(all: true, filter: "deletedTimestamp==null") {
				id
				name
				priceType
				displayName
				changeRequestId
				deletedTimestamp
				staticConfiguration
				type
			}
			productOfferingPriceDetails(all: true, filter: "deletedTimestamp==null") {
				id
				name
				displayName
				priceDetailsType
				changeRequestId
				deletedTimestamp
				type
			}
			installmentDetails(all: true, filter: "deletedTimestamp==null") {
				id
				name
				displayName
				changeRequestId
				deletedTimestamp
				type
			}
		}
	`,
};
