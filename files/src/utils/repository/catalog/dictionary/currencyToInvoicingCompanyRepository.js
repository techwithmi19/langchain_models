import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class CurrencyToInvoicingCompanyRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'dictionary/currency',
			subResource: 'invoicingCompanyToCurrency',
		});
	}
}

export default new CurrencyToInvoicingCompanyRepository();
