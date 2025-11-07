import { RsqlFilter } from '@mw-experts/rsql';

const RSQL_FILTER_INSTANCE = RsqlFilter.getInstance();

export const FormConfigurationFilterParser = {
	parseAndCompute(expression, filteredCollection) {
		if (!expression) {
			return filteredCollection;
		}
		try {
			let result = RSQL_FILTER_INSTANCE.filter(expression, filteredCollection);
			return result;
		} catch (error) {
			window.$log.error('Error in transformation of rsql filter expression: ', error);
		}
	},
};
